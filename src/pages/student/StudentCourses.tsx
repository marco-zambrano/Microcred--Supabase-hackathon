import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { EmptyState, ErrorState, LoadingState, PageHeader } from "@/components/PageParts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { BookOpen } from "lucide-react";
import { useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/backend/supabase-client";
import { Enrollment, Course, Profile } from "@/types/database";

interface EnrollmentWithCourse extends Enrollment {
  courses: Course & {
    professor?: Profile | null;
  };
}

const StudentCourses = () => {
  const location = useLocation();
  const role = location.pathname.startsWith("/professor") ? "professor" : "student";
  const { profile } = useAuth();
  
  const [enrolledCourses, setEnrolledCourses] = useState<EnrollmentWithCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchEnrollments = async () => {
      if (!profile?.id) return;

      try {
        setLoading(true);
        const { data, error } = await supabase
          .from("enrollments")
          .select(`
            *,
            courses (
              *,
              professor:profiles!courses_professor_id_fkey (
                id,
                first_name,
                last_name,
                email,
                avatar_url
              )
            )
          `)
          .eq('student_id', profile.id)
          .order('created_at', { ascending: false });

        if (error) throw error;

        setEnrolledCourses((data ?? []) as EnrollmentWithCourse[]);
        console.log(data);

      } catch (err) {
        console.error('Error fetching enrollments:', err);
        setError('Error al cargar los cursos');
      } finally {
        setLoading(false);
      }
    };

    fetchEnrollments();
  }, [profile?.id]);

  const header = (
    <PageHeader title="Mis cursos" description="Cursos en los que estás inscrito y has completado" />
  );

  if (loading) {
    return (
      <DashboardLayout role={role}>
        <LoadingState label="Cargando cursos..." />
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout role={role}>
        <div className="space-y-8">
          {header}
          <ErrorState message={error} />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role={role}>
      <div className="space-y-8">
        {header}

        {enrolledCourses.length > 0 ? (
          <div className="escalonado space-y-4">
            {enrolledCourses.map((enrollment) => {
              const course = enrollment.courses;
              const professor = course.professor;
              const professorName = professor 
                ? `${professor.first_name} ${professor.last_name}` 
                : 'Profesor no asignado';
              const completed = enrollment.status === 'COMPLETED';
              const progress = completed ? 100 : 50;
              const startDate = enrollment.created_at 
                ? new Date(enrollment.created_at).toLocaleDateString('es-ES', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric'
                  })
                : 'Sin fecha';

              return (
                <article
                  key={enrollment.id}
                  className="levanta grid gap-6 rounded-lg border bg-card p-6 md:grid-cols-[1fr_15rem] md:gap-10"
                >
                  <div>
                    <Badge variant={completed ? "success" : "secondary"}>
                      {completed ? "Completado" : "En progreso"}
                    </Badge>
                    <h2 className="mt-3 font-display text-2xl font-semibold leading-tight">{course.title}</h2>
                    <p className="mt-1 text-muted-foreground">{professorName}</p>
                    {course.description && (
                      <p className="mt-3 max-w-prose text-sm leading-relaxed text-muted-foreground">
                        {course.description}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col justify-between gap-5 md:border-l md:pl-8">
                    <div>
                      <div className="mb-2 flex items-baseline justify-between text-sm">
                        <span className="text-muted-foreground">Progreso</span>
                        <span className="font-display text-2xl font-semibold">{progress}%</span>
                      </div>
                      <Progress value={progress} className="h-2" aria-label={`Progreso de ${course.title}`} />
                    </div>
                    <dl className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <dt className="text-muted-foreground">Inscrito</dt>
                        <dd className="font-semibold">{startDate}</dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Curso</dt>
                        <dd className="font-semibold">{course.status === "ACTIVE" ? "Activo" : "Pendiente"}</dd>
                      </div>
                    </dl>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={BookOpen}
            title="No hay cursos inscritos"
            message="Explora cursos disponibles para comenzar tu aprendizaje"
            action={
              <Button asChild>
                <a href="/student/explore">Explorar cursos</a>
              </Button>
            }
          />
        )}
      </div>
    </DashboardLayout>
  );
};

export default StudentCourses;
