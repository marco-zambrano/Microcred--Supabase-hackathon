import { useRef } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Award, Check, FileUser, X, Ban } from "lucide-react";
import Brand from "@/components/Brand";
import Seal from "@/components/Seal";
import { GuillocheBand, Rosette } from "@/components/Guilloche";

const results = [
  { icon: Check, name: "Válido", detail: "El certificado existe y su firma coincide.", color: "text-success" },
  { icon: Ban, name: "Revocado", detail: "Se emitió, pero la institución lo anuló.", color: "text-seal" },
  { icon: X, name: "No existe", detail: "Ningún certificado tiene ese código.", color: "text-destructive" },
];

const roles = [
  { name: "Estudiante", detail: "Explora cursos, solicita su inscripción y reúne sus certificados en un solo lugar." },
  { name: "Profesor", detail: "Crea cursos, aprueba solicitudes y emite el certificado al terminar." },
  { name: "Administrador", detail: "Ve las métricas generales y gestiona usuarios, cursos y certificados." },
];

/** Muestra de un certificado. Se inclina siguiendo al cursor, como un papel en la mano. */
const Specimen = () => {
  const sheet = useRef<HTMLDivElement>(null);

  const tilt = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || !sheet.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    sheet.current.style.transform = `rotateX(${-y * 7}deg) rotateY(${x * 9}deg)`;
  };

  const settle = () => {
    if (sheet.current) sheet.current.style.transform = "";
  };

  return (
    <div className="sube [perspective:1100px]" style={{ "--espera": "0.15s" } as React.CSSProperties} onPointerMove={tilt} onPointerLeave={settle}>
      <div
        ref={sheet}
        className="relative overflow-hidden rounded-lg border border-primary/25 bg-card p-3 shadow-[0_30px_60px_-34px_hsl(var(--primary)/0.6)] transition-transform duration-300 ease-out"
      >
        <div className="relative rounded-sm border border-primary/40 px-6 pb-7 pt-5 sm:px-9">
          <Rosette className="absolute left-1/2 top-1/2 h-[115%] -translate-x-1/2 -translate-y-1/2 text-primary/15" />
          <div className="relative">
            <GuillocheBand className="text-primary/60" />
            <p className="mt-6 text-sm text-muted-foreground">Se certifica que</p>
            <p className="mt-1 font-display text-3xl font-medium sm:text-4xl">Nombre del estudiante</p>
            <p className="mt-5 text-sm text-muted-foreground">completó satisfactoriamente</p>
            <p className="mt-1 font-display text-xl font-medium sm:text-2xl">Nombre del curso o taller</p>
            <div className="mt-8 flex items-end justify-between gap-4">
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-muted-foreground">Código legible</dt>
                  <dd className="font-mono font-semibold">MUESTRA</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Firma digital</dt>
                  <dd className="font-mono font-semibold">sin valor oficial</dd>
                </div>
              </dl>
              <Seal className="estampa h-28 w-28 sm:h-32 sm:w-32" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Landing = () => {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-4">
        <Brand className="text-primary" />
        <nav aria-label="Principal" className="flex items-center gap-1">
          <Button asChild variant="ghost" className="hidden sm:inline-flex">
            <Link to="/verify">Verificar</Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/login">Iniciar sesión</Link>
          </Button>
        </nav>
      </header>

      <main className="flex-1">
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-8 md:pt-14 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:pb-28">
          <div className="sube">
            <h1 className="font-display text-[2.75rem] font-semibold leading-[1.05] sm:text-6xl">
              Credenciales digitales <span className="text-primary">verificables y seguras</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
              Plataforma de emisión, validación y gestión de microcredenciales académicas. Certificados con firma
              digital para cursos, talleres y certificaciones.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link to="/register">Registrarse</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/verify">Verificar certificado</Link>
              </Button>
            </div>
          </div>
          <Specimen />
        </section>

        <section className="relative overflow-hidden bg-sidebar text-sidebar-foreground">
          <Rosette className="absolute -right-40 -top-40 h-[38rem] text-seal-bright/20" />
          <div className="relative mx-auto grid max-w-6xl gap-12 px-5 py-20 lg:grid-cols-[1fr_1.1fr] lg:gap-20 lg:py-24">
            <div>
              <h2 className="font-display text-4xl font-semibold leading-tight sm:text-5xl">
                Cualquiera puede comprobarlo, sin crear una cuenta
              </h2>
              <p className="mt-5 max-w-md leading-relaxed text-sidebar-foreground/80">
                Con el código del certificado o su QR, la página de verificación responde una de estas tres cosas.
              </p>
              <Button asChild size="lg" className="mt-8 bg-seal-bright text-sidebar hover:bg-seal-bright/85">
                <Link to="/verify">Comprobar un código</Link>
              </Button>
            </div>
            <ul className="space-y-3 text-foreground">
              {results.map(({ icon: Icon, name, detail, color }) => (
                <li key={name} className="flex items-center gap-5 rounded-lg bg-card px-6 py-5">
                  <Icon className={`h-8 w-8 shrink-0 ${color}`} strokeWidth={2} aria-hidden="true" />
                  <div>
                    <h3 className={`font-display text-2xl font-semibold ${color}`}>{name}</h3>
                    <p className="text-muted-foreground">{detail}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-20 lg:py-24">
          <h2 className="font-display text-4xl font-semibold sm:text-5xl">Un panel para cada rol</h2>
          <dl className="mt-10 border-t border-primary/40">
            {roles.map(({ name, detail }) => (
              <div key={name} className="grid gap-1 border-b py-6 sm:grid-cols-[16rem_1fr] sm:gap-8">
                <dt className="font-display text-2xl font-semibold text-primary">{name}</dt>
                <dd className="max-w-xl leading-relaxed text-muted-foreground sm:pt-1">{detail}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-14 grid gap-10 sm:grid-cols-2">
            <div>
              <Award className="h-8 w-8 text-seal" strokeWidth={1.5} aria-hidden="true" />
              <h3 className="mt-4 font-display text-2xl font-semibold">Certificados digitales</h3>
              <p className="mt-2 max-w-md leading-relaxed text-muted-foreground">
                Emite y gestiona microcredenciales para cursos, talleres y certificaciones profesionales.
              </p>
            </div>
            <div>
              <FileUser className="h-8 w-8 text-seal" strokeWidth={1.5} aria-hidden="true" />
              <h3 className="mt-4 font-display text-2xl font-semibold">CV con IA (próximamente)</h3>
              <p className="mt-2 max-w-md leading-relaxed text-muted-foreground">
                Generará un CV a partir de tus credenciales y tu perfil profesional.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-6 sm:flex-row sm:items-center sm:justify-between">
          <Brand className="text-primary" />
          <nav aria-label="Pie de página" className="flex flex-wrap gap-x-6 text-sm">
            {[
              ["/verify", "Verificar certificado"],
              ["/login", "Iniciar sesión"],
              ["/register", "Registrarse"],
            ].map(([to, label]) => (
              <Link key={to} to={to} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
