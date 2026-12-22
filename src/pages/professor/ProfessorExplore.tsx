import DashboardLayout from "@/components/DashboardLayout";
import CourseCard, { matchesCourse, shortDate, type CourseWithProfessor } from "@/components/CourseCard";
import SearchField from "@/components/SearchField";
import { EmptyState, PageHeader } from "@/components/PageParts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, Search } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "@/backend/supabase-client";

const ProfessorExplore = () => {
  const location = useLocation();
  // const role = location.pathname.startsWith("/professor") ? "professor" : "student";
  const [availableCourses, setAvailableCourses] = useState<CourseWithProfessor[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selected, setSelected] = useState<CourseWithProfessor | null>(null);

  useEffect(() => {
    const fetchCourses = async () => {
      const { data, error } = await supabase
        .from("courses")
        .select(`
          *,
          professor:profiles (
            id,
            first_name,
            last_name,
            email,
            role,
            avatar_url
          )
        `);

      if (error) {
        console.error("Error fetching courses", error);
        return;
      }

      setAvailableCourses((data ?? []) as CourseWithProfessor[]);
      console.log(data);
    };

    fetchCourses();
  }, []);

  const visibleCourses = availableCourses.filter((course) => matchesCourse(course, searchTerm));
  const nameOf = (course: CourseWithProfessor) =>
    course.professor
      ? `${course.professor.first_name ?? ""} ${course.professor.last_name ?? ""}`.trim()
      : "Profesor no asignado";

  return (
    <DashboardLayout role="professor">
      <div className="space-y-8">
        <PageHeader
          title="Explorar cursos"
          description="Descubre y crea nuevos cursos"
          action={
            <Button asChild size="lg">
              <Link to="/professor/courses?crear=1">
                <Plus aria-hidden="true" />
                Crear curso
              </Link>
            </Button>
          }
        />

        <SearchField
          placeholder="Buscar cursos..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        {searchTerm && visibleCourses.length === 0 && (
          <EmptyState icon={Search} title="No se encontraron cursos" message="Intenta con otro término de búsqueda" />
        )}

        <div className="escalonado grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {visibleCourses.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              professorName={nameOf(course)}
              status={course.status === "ACTIVE" ? "Activo" : "Pendiente"}
              seats={course.max_students ?? "--"}
              action={
                <Button variant="outline" className="w-full" onClick={() => setSelected(course)}>
                  Ver detalles
                </Button>
              }
            />
          ))}
        </div>

        <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
          {selected && (
            <DialogContent>
              <DialogHeader className="pr-10 text-left">
                <DialogTitle>{selected.title}</DialogTitle>
                <DialogDescription>{nameOf(selected)}</DialogDescription>
              </DialogHeader>
              <p className="leading-relaxed">{selected.description || "Sin descripción disponible"}</p>
              {(selected.skills?.length ?? 0) > 0 && (
                <ul className="flex flex-wrap gap-2" aria-label="Habilidades">
                  {selected.skills?.map((skill) => (
                    <li key={skill}>
                      <Badge variant="outline" className="font-normal">{skill}</Badge>
                    </li>
                  ))}
                </ul>
              )}
              <dl className="grid grid-cols-2 gap-4 border-t pt-4 text-sm">
                {[
                  ["Inicio", shortDate(selected.start_date)],
                  ["Fin", shortDate(selected.end_date)],
                  ["Límite de estudiantes", selected.max_students ?? "Sin límite"],
                  ["Estado", selected.status === "ACTIVE" ? "Activo" : "Pendiente"],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-muted-foreground">{label}</dt>
                    <dd className="font-semibold">{value}</dd>
                  </div>
                ))}
              </dl>
            </DialogContent>
          )}
        </Dialog>
      </div>
    </DashboardLayout>
  );
};

export default ProfessorExplore;
