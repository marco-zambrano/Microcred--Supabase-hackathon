import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import DashboardLayout from "@/components/DashboardLayout";
import CourseCard, { matchesCourse, type CourseWithProfessor } from "@/components/CourseCard";
import SearchField from "@/components/SearchField";
import { EmptyState, PageHeader } from "@/components/PageParts";
import { Button } from "@/components/ui/button";
import { Check, Loader2, Search } from "lucide-react";
import { useLocation } from "react-router-dom";
import { supabase } from "@/backend/supabase-client";

const StudentExplore = () => {
  const location = useLocation();
  const role = location.pathname.startsWith("/professor") ? "professor" : "student";
  const [availableCourses, setAvailableCourses] = useState<CourseWithProfessor[]>([]);
  const [loading, setLoading] = useState<Record<string, boolean>>({});
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();

  const handleEnrollRequest = async (courseId: string) => {
    try {
      setLoading(prev => ({ ...prev, [courseId]: true }));
      
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error('No se pudo obtener la información del usuario');
      }

      const { error } = await supabase
        .from('enrollments')
        .insert([
          { 
            student_id: user.id, 
            course_id: courseId,
            status: 'PENDING'
          }
        ]);

      if (error) throw error;

      toast({
        title: 'Solicitud enviada',
        description: 'Tu solicitud de inscripción ha sido enviada correctamente.',
        variant: 'default',
      });

      // Update the course to show it's pending
      setAvailableCourses(prev => 
        prev.map(course => 
          course.id === courseId 
            ? { ...course, status: 'PENDING' } 
            : course
        )
      );
      
    } catch (error) {
      console.error('Error al solicitar inscripción:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'No se pudo enviar la solicitud',
        variant: 'destructive',
      });
    } finally {
      setLoading(prev => ({ ...prev, [courseId]: false }));
    }
  };

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        // Get current user
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        // Get courses where the student is already enrolled
        const { data: enrollments } = await supabase
          .from('enrollments')
          .select('course_id')
          .eq('student_id', user.id);

        const enrolledCourseIds = enrollments?.map(e => e.course_id) || [];

        // Get all courses that the student is not enrolled in
        let query = supabase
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

        if (enrolledCourseIds.length > 0) {
          query = query.not('id', 'in', `(${enrolledCourseIds.join(',')})`);
        }

        const { data, error } = await query;

        if (error) {
          console.error("Error fetching courses", error);
          return;
        }

        setAvailableCourses((data ?? []) as CourseWithProfessor[]);
      } catch (error) {
        console.error("Error in fetchCourses:", error);
      }
    };

    fetchCourses();
  }, []);


  const visibleCourses = availableCourses.filter((course) => matchesCourse(course, searchTerm));

  return (
    <DashboardLayout role={role}>
      <div className="space-y-8">
        <PageHeader title="Explorar cursos" description="Descubre y aplica a nuevos cursos disponibles" />

        <SearchField
          placeholder="Buscar cursos por nombre, profesor o habilidades..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        {searchTerm && visibleCourses.length === 0 && (
          <EmptyState icon={Search} title="No se encontraron cursos" message="Intenta con otro término de búsqueda" />
        )}

        <div className="escalonado grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {visibleCourses.map((course) => {
            const professorName = course.professor
              ? `${course.professor.first_name ?? ""} ${course.professor.last_name ?? ""}`.trim()
              : "Profesor asignado";
            const enrolledLabel = "--";

            return (
              <CourseCard
                key={course.id}
                course={course}
                professorName={professorName}
                status={course.status === 'ACTIVE' ? 'Disponible' : 'Pendiente'}
                seats={`${enrolledLabel}/${course.max_students ?? "--"}`}
                action={
                  <Button
                    className="w-full"
                    onClick={() => handleEnrollRequest(course.id)}
                    disabled={course.status === 'PENDING' || loading[course.id]}
                  >
                    {loading[course.id] ? (
                      <>
                        <Loader2 className="animate-spin" aria-hidden="true" />
                        Procesando
                      </>
                    ) : course.status === 'PENDING' ? (
                      <>
                        <Check aria-hidden="true" />
                        Solicitud enviada
                      </>
                    ) : (
                      "Solicitar inscripción"
                    )}
                  </Button>
                }
              />
            );
          })}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default StudentExplore;
