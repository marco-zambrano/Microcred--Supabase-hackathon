import { Download, QrCode, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import Seal from "@/components/Seal";
import { GuillocheBand } from "@/components/Guilloche";
import type { Certificate, Course, Profile } from "@/types/database";

export interface CertificateWithDetails extends Certificate {
  courses: Course & {
    professor?: Profile | null;
  };
}

/** Formulario de LinkedIn para añadir el certificado al perfil, con el enlace público de verificación. */
const linkedInUrl = (cert: CertificateWithDetails) =>
  `https://www.linkedin.com/profile/add?${new URLSearchParams({
    startTask: "CERTIFICATION_NAME",
    name: cert.courses.title,
    certId: cert.readable_code,
    certUrl: `${window.location.origin}/verify?id=${cert.id}`,
  })}`;

/** Certificado con aspecto de diploma. Lo comparten estudiantes y profesores. */
const CertificateCard = ({ cert }: { cert: CertificateWithDetails }) => {
  const course = cert.courses;
  const professor = course.professor;
  const professorName = professor
    ? `${professor.first_name} ${professor.last_name}`
    : 'Profesor';

  return (
    <article className="levanta flex flex-col rounded-lg border border-primary/25 bg-card p-2.5">
      <div className="flex flex-1 flex-col rounded-sm border border-primary/35 p-5 sm:p-6">
        <GuillocheBand className="text-primary/50" />
        <div className="mt-5 flex items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold leading-tight">{course.title}</h2>
            <p className="mt-1 text-muted-foreground">{professorName}</p>
          </div>
          <Seal className="estampa h-20 w-20 [--espera:0.5s]" />
        </div>

        <p className="mt-4 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{course.description}</p>

        <dl className="mb-6 mt-5 grid grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="flex items-center gap-1.5 text-muted-foreground">
              <QrCode className="h-4 w-4" aria-hidden="true" />
              Código
            </dt>
            <dd className="mt-0.5 break-all font-mono font-semibold">{cert.readable_code}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Emitido</dt>
            <dd className="mt-0.5 font-semibold">
              {new Date(cert.created_at || '').toLocaleDateString('es-ES', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
              })}
            </dd>
          </div>
        </dl>

        <div className="mt-auto flex gap-2">
          {cert.pdf_url ? (
            <Button asChild variant="outline" size="sm" className="flex-1">
              <a href={cert.pdf_url} target="_blank" rel="noopener noreferrer">
                <Download aria-hidden="true" />
                PDF
              </a>
            </Button>
          ) : (
            <Button variant="outline" size="sm" className="flex-1" disabled>
              PDF no disponible
            </Button>
          )}
          <Button asChild variant="outline" size="sm" className="flex-1">
            <a href={linkedInUrl(cert)} target="_blank" rel="noopener noreferrer">
              <Share2 aria-hidden="true" />
              LinkedIn
            </a>
          </Button>
        </div>
      </div>
    </article>
  );
};

export default CertificateCard;
