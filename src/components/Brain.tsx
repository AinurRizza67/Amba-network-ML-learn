import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useText, type MessageKey } from '../i18n/ui';
import { stage } from '../motion/stage';
import { themes } from '../theme/palettes';
import { currentTheme, palette, themeState } from '../theme/theme';
import { createCore, createField, createShell } from './brain-geometry';
import { createNetwork, createReflections, createShellGeometry, createShellMesh } from './brain-render';

const IDLE_SPEED = 0.1;
const MAX_TILT = 0.9;
const FIELD_SHARE = 0.12;

const FRONT = -1.32;
const ORBIT = 1.42;
const ARM_WIDTH = 0.3;
const ARM_TRAVEL = 0.5;

const portals: readonly { readonly route: string; readonly key: MessageKey; readonly angle: number }[] = [
  { route: 'tracks', key: 'tracks', angle: 0.4 * Math.PI },
  { route: 'challenge', key: 'challenge', angle: 0.8 * Math.PI },
  { route: 'history', key: 'history', angle: 1.2 * Math.PI },
  { route: 'donate', key: 'donate', angle: 1.6 * Math.PI },
];

const SLOW_FRAME = 0.021;
const SAMPLE = 45;
const HIDDEN = 18;
const PATIENCE = 2500;

const pause = (delay = 0) => new Promise<void>((resolve) => { setTimeout(resolve, delay); });

const firstPaint = () => Promise.race([
  new Promise<void>((resolve) => { requestAnimationFrame(() => setTimeout(resolve, 0)); }),
  pause(500),
]);

async function buildModel() {
  const shell = createShellGeometry(createShell());
  await pause();
  const core = createCore();
  await pause();
  return { shell, core, field: createField() };
}

type Model = Awaited<ReturnType<typeof buildModel>>;

let model: Promise<Model> | undefined;

const loadModel = (): Promise<Model> => (model ??= firstPaint().then(buildModel));

function createOrbit() {
  const points = Array.from({ length: 129 }, (_, index) => {
    const angle = (index / 128) * Math.PI * 2;
    return new THREE.Vector3(Math.sin(angle) * ORBIT, 0, Math.cos(angle) * ORBIT);
  });
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const material = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.5, depthWrite: false });
  const object = new THREE.Group();
  object.add(new THREE.Line(geometry, material));
  const anchors = portals.map(({ angle }) => {
    const anchor = new THREE.Object3D();
    anchor.position.set(Math.sin(angle) * ORBIT, 0, Math.cos(angle) * ORBIT);
    object.add(anchor);
    return anchor;
  });
  const dispose = () => [geometry, material].forEach((item) => item.dispose());
  return { object, anchors, material, dispose };
}

function createEngine(parts: Model) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  const generator = new THREE.PMREMGenerator(renderer);
  const scene = new THREE.Scene();
  const brain = new THREE.Group();
  const orbit = createOrbit();
  const shell = createShellMesh(parts.shell);
  const core = createNetwork(parts.core, { size: 0.02, blur: 0.04, opacity: 0.3, pulses: 90 });
  const field = createNetwork(parts.field, { size: 0.026, blur: 0.011, opacity: 0.3, pulses: 110 });
  const reflections = new Map<number, THREE.WebGLRenderTarget>();
  renderer.debug.checkShaderErrors = import.meta.env.DEV;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  brain.add(core.object, shell.object);
  scene.add(field.object, brain, orbit.object);
  renderer.domElement.addEventListener('webglcontextlost', () => { engine = undefined; }, { once: true });
  const ratio = Math.min(2, window.devicePixelRatio);
  return { renderer, generator, scene, brain, orbit, core, field, reflections, ratio, ready: false };
}

let engine: ReturnType<typeof createEngine> | undefined;

function mountBrain(host: HTMLElement, signs: HTMLElement, parts: Model, onArm: (index: number) => void): () => void {
  const machine = (engine ??= createEngine(parts));
  const { renderer, generator, scene, brain, orbit, core, field, reflections } = machine;
  const camera = new THREE.PerspectiveCamera(34, 1, 0.03, 30);
  const labels = [...signs.children] as HTMLElement[];
  const spot = new THREE.Vector3();
  const home = host.closest<HTMLElement>('.home');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const speed = { x: 0, y: 0 };
  let turn = FRONT;
  let tilt = 0.06;
  let drag: { id: number; x: number; y: number } | null = null;
  let steering = false;
  let travelled = 0;
  let armed = -1;
  let painted = -1;
  let distance = 4;
  let frame = 0;
  let previous = performance.now();
  let [width, height] = [0, 0];
  let center = '';
  let closed = false;
  let warming = 0;
  let sampled = 0;
  let spent = 0;
  let slow = 0;
  const halves = labels.map(() => 0);

  renderer.setPixelRatio(machine.ratio);
  const resize = () => {
    labels.forEach((label, index) => { halves[index] = label.offsetWidth / 2 + 8; });
    if (host.clientWidth === 0 || host.clientHeight === 0) return;
    [width, height] = [host.clientWidth, host.clientHeight];
    const wide = width / height > 1.15;
    distance = wide ? 3.9 * Math.max(1, 1.5 / (width / height)) : 4.9 / Math.min(1, (width / height) * 1.3);
    renderer.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };

  const reflect = (theme: number) => {
    const light = reflections.get(theme) ?? createReflections(generator, theme);
    reflections.set(theme, light);
    return light;
  };

  const warm = () => {
    const missing = themes.findIndex((_, index) => !reflections.has(index));
    if (missing < 0) return;
    if (!stage.moving) reflect(missing);
    warming = window.setTimeout(warm, 250);
  };

  const adapt = (elapsed: number) => {
    if (stage.moving || document.hidden || reduced.matches) return;
    sampled += 1;
    spent += elapsed;
    if (sampled < SAMPLE) return;
    slow = spent / sampled > SLOW_FRAME ? slow + 1 : 0;
    if (slow >= 3 && machine.ratio > 0.8) {
      slow = 0;
      machine.ratio = Math.max(0.8, machine.ratio * 0.85);
      renderer.setPixelRatio(machine.ratio);
    }
    [sampled, spent] = [0, 0];
  };

  const paint = () => {
    if (painted === themeState.version) return;
    painted = themeState.version;
    scene.environment = reflect(currentTheme()).texture;
    scene.environmentIntensity = 0.12 + 0.88 * Math.abs(1 - themeState.blend * 2);
    orbit.material.color.set(palette.neon);
    [core, field].forEach((network) => network.paint());
  };

  const frameCamera = () => {
    const wide = width / height > 1.15;
    const [near, far] = [Math.min(1, stage.scroll), Math.max(0, stage.scroll - 1)];
    const side = wide ? -0.14 - near * 0.07 + far * 0.42 : 0;
    const lift = wide ? 0.03 : 0.14;
    camera.position.z = distance / stage.homeZoom;
    [core, field].forEach(({ uniforms }) => {
      uniforms.scale.value = height * renderer.getPixelRatio() * 1.6 * stage.homeZoom ** -0.7;
      uniforms.focus.value = Math.max(0.1, camera.position.z - 0.35);
    });
    camera.setViewOffset(width, height, side * width, lift * height, width, height);
    stage.homeX = 0.5 - side;
    stage.homeY = 0.5 - lift;
    const next = `${((0.5 - side) * 100).toFixed(2)}%`;
    if (next === center) return;
    center = next;
    home?.style.setProperty('--center', center);
  };

  const setArmed = (index: number) => {
    if (armed === index) return;
    armed = index;
    onArm(index);
  };

  const placeSigns = () => {
    let front = -1;
    orbit.object.updateWorldMatrix(true, true);
    orbit.anchors.forEach((anchor, index) => {
      anchor.getWorldPosition(spot);
      const depth = spot.z / ORBIT;
      const facing = Math.atan2(spot.x, spot.z);
      if (Math.abs(facing) < ARM_WIDTH) front = index;
      spot.project(camera);
      const label = labels[index];
      const half = halves[index];
      const x = THREE.MathUtils.clamp((spot.x * 0.5 + 0.5) * width, half, Math.max(half, width - half));
      const y = (0.5 - spot.y * 0.5) * height;
      const strength = THREE.MathUtils.smoothstep(depth, -0.75, 0.5) * THREE.MathUtils.clamp(2 - stage.homeZoom, 0, 1);
      label.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${0.82 + 0.18 * depth})`;
      label.style.opacity = strength.toFixed(3);
      label.style.pointerEvents = strength > 0.45 ? 'auto' : 'none';
    });
    setArmed(steering && travelled > ARM_TRAVEL ? front : -1);
  };

  const enter = () => {
    const route = portals[armed]?.route;
    steering = false;
    if (route) window.location.hash = `#/${route}`;
  };

  const render = (now: number) => {
    const elapsed = Math.max(0, Math.min(0.05, (now - previous) / 1000));
    previous = now;
    adapt(elapsed);
    if (!drag) {
      const friction = Math.exp(-elapsed * 2.2);
      speed.x *= friction;
      speed.y *= friction;
      const idle = reduced.matches || steering || signs.matches(':hover') ? 0 : IDLE_SPEED;
      turn += (speed.y + idle) * elapsed;
      if (steering) travelled += Math.abs(speed.y) * elapsed;
      tilt = THREE.MathUtils.clamp(tilt + speed.x * elapsed, -MAX_TILT, MAX_TILT);
    }
    brain.rotation.set(tilt, turn, 0);
    field.object.rotation.set(tilt * FIELD_SHARE, Math.sin(turn + 1.32) * FIELD_SHARE, 0);
    if (!reduced.matches) {
      [core, field].forEach((network) => {
        network.uniforms.time.value += elapsed;
        network.movePulses(elapsed);
      });
    }
    orbit.object.rotation.set(0.16 + tilt * 0.5, turn - FRONT, 0);
    paint();
    frameCamera();
    placeSigns();
    if (stage.homeZoom < HIDDEN) renderer.render(scene, camera);
    frame = requestAnimationFrame(render);
  };

  const press = (event: PointerEvent) => {
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
    steering = true;
    travelled = 0;
    host.setPointerCapture(event.pointerId);
  };

  const move = (event: PointerEvent) => {
    if (!drag || drag.id !== event.pointerId) return;
    const [dx, dy] = [event.clientX - drag.x, event.clientY - drag.y];
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
    turn += dx * 0.006;
    travelled += Math.abs(dx * 0.006);
    tilt = THREE.MathUtils.clamp(tilt + dy * 0.005, -MAX_TILT, MAX_TILT);
    speed.y = THREE.MathUtils.clamp(dx * 0.32, -7, 7);
    speed.x = THREE.MathUtils.clamp(dy * 0.22, -4, 4);
  };

  const release = () => {
    drag = null;
    enter();
  };

  const abandon = () => {
    drag = null;
    steering = false;
  };

  const steer = (event: KeyboardEvent) => {
    if (event.key === 'Enter') enter();
    const steps: Record<string, [number, number]> = {
      ArrowLeft: [0, -1.6],
      ArrowRight: [0, 1.6],
      ArrowUp: [-1.2, 0],
      ArrowDown: [1.2, 0],
    };
    const step = steps[event.key];
    if (!step) return;
    event.preventDefault();
    if (!steering) travelled = ARM_TRAVEL;
    steering = true;
    [speed.x, speed.y] = step;
  };

  const observer = new ResizeObserver(resize);
  [host, ...labels].forEach((item) => observer.observe(item));
  host.addEventListener('pointerdown', press);
  host.addEventListener('pointermove', move);
  host.addEventListener('pointerup', release);
  host.addEventListener('pointercancel', abandon);
  host.addEventListener('keydown', steer);
  host.addEventListener('blur', abandon);
  resize();
  core.movePulses(0);
  field.movePulses(0);
  const prepare = async () => {
    await pause();
    if (closed) return;
    paint();
    frameCamera();
    await pause();
    if (!closed) await Promise.race([renderer.compileAsync(scene, camera), pause(PATIENCE)]);
  };
  const start = () => {
    if (closed) return;
    machine.ready = true;
    host.append(renderer.domElement);
    previous = performance.now();
    render(previous);
    warming = window.setTimeout(warm, 600);
  };
  if (machine.ready) start();
  else prepare().then(start, start);

  return () => {
    closed = true;
    clearTimeout(warming);
    cancelAnimationFrame(frame);
    observer.disconnect();
    host.removeEventListener('pointerdown', press);
    host.removeEventListener('pointermove', move);
    host.removeEventListener('pointerup', release);
    host.removeEventListener('pointercancel', abandon);
    host.removeEventListener('keydown', steer);
    host.removeEventListener('blur', abandon);
    renderer.domElement.remove();
  };
}

export default function Brain({ label }: { readonly label: string }) {
  const { ui } = useText();
  const host = useRef<HTMLDivElement>(null);
  const signs = useRef<HTMLDivElement>(null);
  const [armed, setArmed] = useState(-1);
  const portal = portals[armed];

  useEffect(() => {
    if (!host.current || !signs.current) return undefined;
    const [box, names] = [host.current, signs.current];
    let left = false;
    let unmount: (() => void) | undefined;
    loadModel()
      .then((parts) => {
        if (!left) unmount = mountBrain(box, names, parts, setArmed);
      })
      .catch(() => undefined);
    return () => {
      left = true;
      unmount?.();
    };
  }, []);

  return (
    <div className="stage-3d">
      <div ref={host} className="brain" role="img" aria-label={label} tabIndex={0} />
      <div ref={signs} className="portals" aria-hidden="true">
        {portals.map(({ route, key }, index) => (
          <a key={route} href={`#/${route}`} tabIndex={-1} data-armed={armed === index || undefined}>
            {ui(key)}
          </a>
        ))}
      </div>
      <p className="brain-hint" data-armed={portal ? true : undefined}>
        {portal ? ui('brainRelease', { page: ui(portal.key) }) : ui('brainHint')}
      </p>
    </div>
  );
}
