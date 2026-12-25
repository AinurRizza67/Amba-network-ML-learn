import type { ReactNode } from 'react';

const shapes: Readonly<Record<string, ReactNode>> = {
  python: (
    <>
      <path className="fill" d="M21 6h25a10 10 0 0 1 0 20H23a4 4 0 0 0 0 8h19a12 12 0 0 1 0 24H18L4 53l14-5h22a3 3 0 0 0 0-6H21a18 18 0 0 1 0-36Z" />
      <circle className="ink" cx="45" cy="15" r="3.5" />
      <path className="line" d="M56 16h4l3-3M60 16l3 3" />
    </>
  ),
  data: (
    <>
      <path className="fill" d="M24 4h16v52H24z" />
      <path className="line" d="M6 14h52v36H6zM6 26h52M6 38h52M24 14v36M40 14v36" />
      <path className="ink" d="M28 30h8v4h-8zM28 42h8v4h-8zM28 18h8v4h-8z" />
    </>
  ),
  math: (
    <>
      <path className="fill" d="M10 54 22 22l34-10-12 32Z" />
      <path className="line" d="M10 54 22 22M10 54l34-10M10 54 56 12" />
      <path className="ink" d="m24 13 5 12-12-3ZM54 41l-12-3 3 11ZM60 8 46 11l10 10Z" />
      <circle className="ink" cx="10" cy="54" r="5" />
    </>
  ),
  foundations: (
    <>
      <path className="fill" d="M8 8h48L8 56Z" />
      <path className="line" d="M4 60 60 4" />
      <circle className="ink" cx="18" cy="18" r="4.5" />
      <circle className="ink" cx="33" cy="15" r="4.5" />
      <circle className="ink" cx="16" cy="34" r="4.5" />
      <path className="ink" d="M44 30h9v9h-9zM30 45h9v9h-9zM48 48h9v9h-9z" />
    </>
  ),
  classic: (
    <>
      <path className="line" d="M32 14v10M32 24 16 34v8M32 24l16 10v6M16 42 8 52M16 42l8 10" />
      <path className="ink" d="M32 3 43 14 32 25 21 14Z" />
      <path className="fill" d="m16 28 9 9-9 9-9-9Z" />
      <circle className="fill" cx="48" cy="45" r="9" />
      <circle className="ink" cx="7" cy="56" r="5" />
      <circle className="ink" cx="25" cy="56" r="5" />
    </>
  ),
  neural: (
    <>
      <path className="line" d="M10 12 32 22M10 12l22 32M10 32l22-10M10 32l22 12M10 52l22-30M10 52l22-8M32 22l22 10M32 44l22-12" />
      <circle className="ink" cx="10" cy="12" r="6" />
      <circle className="ink" cx="10" cy="32" r="6" />
      <circle className="ink" cx="10" cy="52" r="6" />
      <circle className="fill" cx="32" cy="22" r="8" />
      <circle className="fill" cx="32" cy="44" r="8" />
      <circle className="ink" cx="54" cy="32" r="7" />
    </>
  ),
  language: (
    <>
      <path className="line" d="M11 40C11 2 53 2 53 40M25 40c0-18 28-18 28 0M39 40c0-9 14-9 14 0" />
      <path className="ink" d="M5 42h11v14H5zM20 42h11v14H20zM34 42h11v14H34z" />
      <path className="fill" d="M47 39h13v20H47z" />
    </>
  ),
  rag: (
    <>
      <path className="line" d="M20 6h26v8M13 14h26" />
      <path className="ink" d="M6 16h24l8 8v34H6Z" />
      <path className="cut" d="M12 28h16M12 36h12M12 44h9" />
      <circle className="fill" cx="42" cy="40" r="13" />
      <path className="line" d="m51 50 9 9M36 40l4.5 4.5 8-8.5" />
    </>
  ),
};

export function TrackIcon({ id }: { readonly id: string }) {
  return (
    <svg className="track-icon" viewBox="0 0 64 64" aria-hidden="true">
      {shapes[id]}
    </svg>
  );
}
