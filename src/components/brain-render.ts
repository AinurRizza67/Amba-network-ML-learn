import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { themes, type Palette } from '../theme/palettes';
import { palette } from '../theme/theme';
import type { Network, Shell } from './brain-geometry';

const TINTS: readonly (keyof Palette)[] = ['white', 'sky', 'neon', 'main', 'neon', 'main', 'second', 'signal'];

const vertexShader = `
attribute float phase;
attribute float size;
attribute vec3 tint;
uniform float time;
uniform float scale;
uniform float focus;
uniform float blur;
varying vec3 shade;
varying float strength;
varying float softness;
void main() {
  vec4 view = modelViewMatrix * vec4(position, 1.0);
  float wave = pow(max(0.0, sin(time * 0.8 + phase * 6.283)), 8.0);
  float spread = abs(-view.z - focus) * blur;
  float base = size * (1.0 + wave * 0.9);
  shade = mix(tint, vec3(1.0), wave * 0.5);
  softness = clamp(spread / (base + spread), 0.0, 1.0);
  strength = mix(1.0, 0.2, softness) * (0.62 + wave * 0.38) * smoothstep(0.1, 2.0, -view.z);
  gl_PointSize = scale * (base + spread) / -view.z;
  gl_Position = projectionMatrix * view;
}`;

const fragmentShader = `
varying vec3 shade;
varying float strength;
varying float softness;
void main() {
  float radius = length(gl_PointCoord - 0.5) * 2.0;
  if (radius > 1.0) discard;
  float glow = exp(-radius * radius * 7.0) + smoothstep(0.42, 0.22, radius);
  float disc = smoothstep(1.0, 0.72, radius);
  gl_FragColor = vec4(shade, mix(glow, disc, softness) * strength);
}`;

export interface Part {
  readonly object: THREE.Object3D;
  readonly dispose: () => void;
}

export interface NetworkPart extends Part {
  readonly uniforms: Record<'time' | 'scale' | 'focus' | 'blur', { value: number }>;
  readonly movePulses: (elapsed: number) => void;
  readonly paint: () => void;
}

interface NetworkStyle {
  readonly size: number;
  readonly blur: number;
  readonly opacity: number;
  readonly pulses: number;
}

export function createNetwork({ positions, edges }: Network, style: NetworkStyle): NetworkPart {
  const count = positions.length / 3;
  const uniforms = {
    time: { value: 0 },
    scale: { value: 1 },
    focus: { value: 4 },
    blur: { value: style.blur },
  };
  const pick = (index: number) => (index * 0.61803) % 1;
  const nodes = new THREE.BufferGeometry();
  const all = count + style.pulses;
  const places = new Float32Array(all * 3);
  const tints = new Float32Array(all * 3);
  const sizes = new Float32Array(all);
  const phases = new Float32Array(all);
  places.set(positions);
  for (let i = 0; i < all; i += 1) {
    sizes[i] = i < count ? style.size * (0.5 + pick(i * 3) ** 4 * 2.4) : style.size * 0.55;
    phases[i] = pick(i);
  }
  nodes.setAttribute('position', new THREE.BufferAttribute(places, 3));
  nodes.setAttribute('tint', new THREE.BufferAttribute(tints, 3));
  nodes.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
  nodes.setAttribute('phase', new THREE.BufferAttribute(phases, 1));
  const nodeMaterial = new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const links = new THREE.BufferGeometry();
  const vertices = new Float32Array(edges.length * 6);
  edges.forEach(([from, to], index) => {
    vertices.set(positions.subarray(from * 3, from * 3 + 3), index * 6);
    vertices.set(positions.subarray(to * 3, to * 3 + 3), index * 6 + 3);
  });
  links.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
  const linkMaterial = new THREE.LineBasicMaterial({
    transparent: true,
    opacity: style.opacity,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const paths = Array.from({ length: style.pulses }, (_, i) => ({ edge: (i * 97) % edges.length, at: pick(i) }));
  const movePulses = (elapsed: number) => {
    paths.forEach((path, i) => {
      path.at += elapsed * 0.7;
      if (path.at >= 1) {
        path.at = 0;
        path.edge = (path.edge + 131) % edges.length;
      }
      const [from, to] = edges[path.edge];
      for (let axis = 0; axis < 3; axis += 1) {
        const start = positions[from * 3 + axis];
        places[(count + i) * 3 + axis] = start + (positions[to * 3 + axis] - start) * path.at;
      }
    });
    nodes.getAttribute('position').needsUpdate = true;
  };

  const paint = () => {
    const shades = TINTS.map((name) => new THREE.Color(palette[name]));
    for (let i = 0; i < all; i += 1) {
      shades[i < count ? Math.floor(pick(i * 7) * TINTS.length) : 0].toArray(tints, i * 3);
    }
    nodes.getAttribute('tint').needsUpdate = true;
    linkMaterial.color.set(palette.main).lerp(new THREE.Color(palette.neon), 0.35);
  };

  const object = new THREE.Group();
  const points = new THREE.Points(nodes, nodeMaterial);
  points.frustumCulled = false;
  object.add(new THREE.LineSegments(links, linkMaterial), points);
  const dispose = () => [nodes, nodeMaterial, links, linkMaterial].forEach((item) => item.dispose());
  return { object, uniforms, movePulses, paint, dispose };
}

export interface ShellGeometry {
  readonly frame: THREE.BufferGeometry;
  readonly glass: THREE.BufferGeometry;
}

export function createShellGeometry({ frame, glass }: Shell): ShellGeometry {
  const build = (vertices: Float32Array) => {
    const loose = new THREE.BufferGeometry();
    loose.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
    const geometry = mergeVertices(loose, 1e-4);
    loose.dispose();
    geometry.computeVertexNormals();
    return geometry;
  };
  return { frame: build(frame), glass: build(glass) };
}

export function createShellMesh({ frame, glass }: ShellGeometry): Part {
  const frameMaterial = new THREE.MeshPhysicalMaterial({
    color: '#0b0e16',
    roughness: 0.3,
    metalness: 0.55,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
    side: THREE.DoubleSide,
  });
  const glassMaterial = new THREE.MeshPhysicalMaterial({
    color: '#000000',
    roughness: 0.06,
    ior: 1.9,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
  const object = new THREE.Group();
  const panes = new THREE.Mesh(glass, glassMaterial);
  panes.renderOrder = 2;
  object.add(new THREE.Mesh(frame, frameMaterial), panes);
  const dispose = () =>
    [frame, glass, frameMaterial, glassMaterial].forEach((item) => item.dispose());
  return { object, dispose };
}

type Lamp = readonly [string, number, THREE.Vector3Tuple, THREE.Vector3Tuple];

const LAMP_COLORS: Readonly<Record<(typeof themes)[number]['name'], readonly string[]>> = {
  ocean: ['#fff1c4', '#ffb52e', '#2f6bff', '#bfe4ff', '#ffffff', '#1740ff'],
  sunset: ['#fff1c4', '#ff3d6e', '#ff7a00', '#ffd99a', '#ffffff', '#ff4a0a'],
  toxin: ['#f0ffd0', '#a33dff', '#22e04a', '#c8ffb2', '#ffffff', '#00a838'],
};

function lampsFor(theme: number): readonly Lamp[] {
  const [key, side, top, strip, edge, floor] = LAMP_COLORS[themes[theme].name];
  return [
    [key, 9, [-6, 3.5, 1.5], [0.2, 3, 4]],
    [side, 5, [-5, -2.5, 3], [0.2, 1.4, 3]],
    [top, 7, [1, 7, 0], [7, 0.2, 4]],
    [strip, 8, [3, 5.5, 4], [3, 0.4, 0.4]],
    [edge, 9, [6.5, 1, -2], [0.2, 5, 0.7]],
    [floor, 4, [4, -5, 3], [5, 0.2, 2]],
  ];
}

export function createReflections(generator: THREE.PMREMGenerator, theme: number): THREE.WebGLRenderTarget {
  const studio = new THREE.Scene();
  studio.background = new THREE.Color('#000104');
  const box = new THREE.BoxGeometry();
  const materials = lampsFor(theme).map(([color, power, position, size]) => {
    const material = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power) });
    const lamp = new THREE.Mesh(box, material);
    lamp.position.set(...position);
    lamp.scale.set(...size);
    studio.add(lamp);
    return material;
  });
  const target = generator.fromScene(studio, 0.02);
  box.dispose();
  materials.forEach((material) => material.dispose());
  return target;
}
