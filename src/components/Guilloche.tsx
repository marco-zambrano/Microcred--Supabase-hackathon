import { cn } from "@/lib/utils";

// Guilloche: las curvas entrelazadas que se imprimen en diplomas y billetes para dificultar la copia.
// Es el motivo visual de la app, y se calcula en vez de cargarse como imagen.

const STEPS = 480;

const rosettePath = (index: number, curves: number, petals: number) => {
  const phase = (index / curves) * Math.PI * 2;
  const points = Array.from({ length: STEPS }, (_, step) => {
    const angle = (step / STEPS) * Math.PI * 2;
    const radius = 72 + 24 * Math.sin(petals * angle + phase);
    return `${(100 + radius * Math.cos(angle)).toFixed(1)} ${(100 + radius * Math.sin(angle)).toFixed(1)}`;
  });
  return `M${points.join("L")}Z`;
};

const ROSETTE = Array.from({ length: 10 }, (_, index) => rosettePath(index, 10, 12));

const bandPath = (index: number) => {
  const phase = (index / 5) * Math.PI * 2;
  const points = Array.from({ length: 301 }, (_, step) => {
    const x = step * 4;
    return `${x} ${(10 + 8 * Math.sin(x / 22 + phase) * Math.cos(x / 140)).toFixed(1)}`;
  });
  return `M${points.join("L")}`;
};

const BAND = Array.from({ length: 5 }, (_, index) => bandPath(index));

interface GuillocheProps {
  className?: string;
}

export const Rosette = ({ className }: GuillocheProps) => (
  <svg viewBox="0 0 200 200" fill="none" aria-hidden="true" className={cn("trazo", className)}>
    {ROSETTE.map((d, index) => (
      <path
        key={index}
        d={d}
        pathLength={1}
        stroke="currentColor"
        strokeWidth="0.5"
        style={{ animationDelay: `${index * 70}ms` }}
      />
    ))}
  </svg>
);

export const GuillocheBand = ({ className }: GuillocheProps) => (
  <svg
    viewBox="0 0 1200 20"
    preserveAspectRatio="xMidYMid slice"
    fill="none"
    aria-hidden="true"
    className={cn("trazo h-5 w-full", className)}
  >
    {BAND.map((d, index) => (
      <path
        key={index}
        d={d}
        pathLength={1}
        stroke="currentColor"
        strokeWidth="0.8"
        style={{ animationDelay: `${index * 60}ms` }}
      />
    ))}
  </svg>
);
