import { FileUser } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Rosette } from "@/components/Guilloche";

/** Avance real del perfil: porcentaje de campos con contenido. */
const ProfileCompletion = ({ fields }: { fields: unknown[] }) => {
  const filled = fields.filter((field) => (Array.isArray(field) ? field.length > 0 : Boolean(field))).length;
  const percent = Math.round((filled / fields.length) * 100);

  return (
    <section className="sube relative overflow-hidden rounded-lg bg-sidebar p-6 text-sidebar-foreground sm:p-8">
      <Rosette className="absolute -right-20 -top-24 h-80 text-seal-bright/25" />
      <div className="relative grid gap-6 md:grid-cols-[auto_1fr_auto] md:items-center md:gap-10">
        <p className="font-display text-6xl font-semibold text-seal-bright">{percent}%</p>
        <div>
          <h2 className="font-display text-2xl font-semibold">Completitud del perfil</h2>
          <p className="mt-1 text-sm text-sidebar-foreground/80">
            {percent === 100 ? "Tu perfil está completo" : "Completa y guarda los campos que faltan"}
          </p>
          <Progress
            value={percent}
            aria-label="Completitud del perfil"
            className="mt-4 h-2 bg-sidebar-accent [&>div]:bg-seal-bright"
          />
        </div>
        {/* TODO: conectar la generación de CV; todavía no existe el servicio */}
        <Button size="lg" disabled className="bg-seal-bright text-sidebar disabled:opacity-80">
          <FileUser aria-hidden="true" />
          CV con IA: próximamente
        </Button>
      </div>
    </section>
  );
};

export default ProfileCompletion;
