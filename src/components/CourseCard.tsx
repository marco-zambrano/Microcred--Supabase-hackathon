import type { ReactNode } from "react";
import { Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Course, Profile } from "@/types/database";

export type CourseWithProfessor = Course & {
  professor?: Profile | null;
};

interface CourseCardProps {
  course: CourseWithProfessor;
  professorName: string;
  status: ReactNode;
  seats: ReactNode;
  action: ReactNode;
}

export const shortDate = (value?: string) =>
  value
    ? new Date(value).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' })
    : 'Por definir';

/** Busca en título, profesor y habilidades, sin distinguir mayúsculas ni tildes. */
export const matchesCourse = (course: CourseWithProfessor, term: string) => {
  const normalize = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  const { title, professor, skills } = course;
  const text = [title, professor?.first_name, professor?.last_name, ...(skills ?? [])].filter(Boolean).join(" ");
  return normalize(text).includes(normalize(term.trim()));
};

/** Ficha de curso del catálogo, para estudiantes y profesores. */
const CourseCard = ({ course, professorName, status, seats, action }: CourseCardProps) => (
  <article className="levanta flex min-w-0 flex-col rounded-lg border bg-card p-6">
    <div className="flex items-center justify-between gap-3">
      <Badge variant={course.status === 'ACTIVE' ? 'success' : 'secondary'}>{status}</Badge>
      <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <Users className="h-4 w-4" aria-hidden="true" />
        <span className="sr-only">Cupos:</span>
        {seats}
      </span>
    </div>

    <h2 className="mt-4 line-clamp-2 font-display text-2xl font-semibold leading-tight">{course.title}</h2>
    <p className="mt-1 text-sm text-muted-foreground">{professorName}</p>
    <p className="mt-3 line-clamp-3 text-sm leading-relaxed">{course.description || 'Sin descripción disponible'}</p>

    {(course.skills?.length ?? 0) > 0 && (
      <ul className="mt-4 flex flex-wrap gap-2" aria-label="Habilidades">
        {(course.skills ?? []).map((skill) => (
          <li key={skill}>
            <Badge variant="outline" className="font-normal">{skill}</Badge>
          </li>
        ))}
      </ul>
    )}

    <dl className="mb-5 mt-auto grid grid-cols-2 gap-3 pt-6 text-sm">
      <div className="border-t pt-3">
        <dt className="text-muted-foreground">Inicio</dt>
        <dd className="font-semibold">{shortDate(course.start_date)}</dd>
      </div>
      <div className="border-t pt-3">
        <dt className="text-muted-foreground">Fin</dt>
        <dd className="font-semibold">{shortDate(course.end_date)}</dd>
      </div>
    </dl>
    {action}
  </article>
);

export default CourseCard;
