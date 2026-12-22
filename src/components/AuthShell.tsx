import type { ReactNode } from "react";
import Brand from "@/components/Brand";
import Seal from "@/components/Seal";
import { Rosette } from "@/components/Guilloche";

interface AuthShellProps {
  title: string;
  description: string;
  children: ReactNode;
}

/** Marco común de inicio de sesión y registro: panel de tinta a un lado, formulario al otro. */
const AuthShell = ({ title, description, children }: AuthShellProps) => (
  <div className="grid min-h-screen lg:grid-cols-[1fr_1.15fr]">
    <aside className="relative hidden overflow-hidden bg-sidebar text-sidebar-foreground lg:flex lg:flex-col lg:justify-between lg:p-12">
      <Rosette className="absolute left-1/2 top-1/2 h-[100%] -translate-x-1/2 -translate-y-1/2 text-seal-bright/25" />
      <Brand className="relative" />
      <Seal className="estampa relative mx-auto h-52 w-52" />
      <p className="relative max-w-md font-display text-3xl font-medium leading-snug">
        Certificados que cualquier persona puede verificar.
      </p>
    </aside>

    <main className="flex flex-col items-center justify-center px-5 py-10">
      <div className="w-full max-w-md">
        <Brand className="mb-10 text-primary lg:hidden" />
        <div className="sube">
          <h1 className="font-display text-4xl font-semibold sm:text-5xl">{title}</h1>
          <p className="mt-2 text-muted-foreground">{description}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </main>
  </div>
);

export default AuthShell;
