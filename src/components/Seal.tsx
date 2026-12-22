import { useId } from "react";
import { Check, GraduationCap, X } from "lucide-react";
import { cn } from "@/lib/utils";

const TEETH = 36;
const EDGE = Array.from({ length: TEETH * 2 }, (_, index) => {
  const angle = (index / (TEETH * 2)) * Math.PI * 2;
  const radius = index % 2 ? 56 : 59.5;
  return `${(60 + radius * Math.cos(angle)).toFixed(1)} ${(60 + radius * Math.sin(angle)).toFixed(1)}`;
}).join("L");

const STATES = {
  issued: { text: "MICROCRED · CREDENCIAL VERIFICABLE · ", icon: GraduationCap, color: "text-seal" },
  valid: { text: "CERTIFICADO VÁLIDO · MICROCRED · ", icon: Check, color: "text-success" },
  invalid: { text: "CERTIFICADO INVÁLIDO · MICROCRED · ", icon: X, color: "text-destructive" },
};

interface SealProps {
  state?: keyof typeof STATES;
  className?: string;
}

/** Sello estampado. Es decorativo: el estado siempre se escribe también como texto al lado. */
const Seal = ({ state = "issued", className }: SealProps) => {
  const id = useId();
  const { text, icon: Icon, color } = STATES[state];

  return (
    <div className={cn("relative h-28 w-28 shrink-0", color, className)} aria-hidden="true">
      <svg viewBox="0 0 120 120" className="h-full w-full" fill="none">
        <path d={`M${EDGE}Z`} fill="currentColor" />
        <circle cx="60" cy="60" r="52" stroke="white" strokeWidth="0.8" />
        <circle cx="60" cy="60" r="34" stroke="white" strokeWidth="0.8" />
        <path id={id} d="M60 60m-40 0a40 40 0 1 1 80 0a40 40 0 1 1 -80 0" />
        <text fill="white" fontSize="8.4" fontWeight="600">
          <textPath href={`#${id}`} textLength="248">
            {text}
          </textPath>
        </text>
      </svg>
      <Icon className="absolute inset-0 m-auto h-[32%] w-[32%] text-white" strokeWidth={1.8} />
    </div>
  );
};

export default Seal;
