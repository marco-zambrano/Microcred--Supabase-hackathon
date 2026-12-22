import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import SearchField from "@/components/SearchField";
import { EmptyState, LoadingState, PageHeader } from "@/components/PageParts";
import { Badge } from "@/components/ui/badge";
import { FileText } from "lucide-react";
import { supabase } from "@/backend/supabase-client";

interface Course {
  id: number;
  title: string;
  description: string;
  status: string;
  max_students: number;
  start_date: string;
  end_date: string;
  created_at: string;
  professor_id: {
    first_name: string;
    last_name: string;
  };
  students_count?: number;
  certificates_count?: number;
}

const AdminCourses = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      
      // Inscripciones aceptadas y certificados vigentes, para contarlos por curso
      const [{ data: enrollmentsData }, { data: certificatesData }] = await Promise.all([
        supabase.from('enrollments').select('course_id').in('status', ['APPROVED', 'COMPLETED']),
        supabase.from('certificates').select('course_id').eq('revoked', false),
      ]);

      // Now get all courses with professor information
      const { data: coursesData, error } = await supabase
        .from('courses')
        .select(`
          *,
          professor_id (first_name, last_name)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Combine the data
      const coursesWithCounts = coursesData?.map(course => {
        const studentCount = enrollmentsData?.filter(e => e.course_id === course.id).length ?? 0;
        const certificateCount = certificatesData?.filter(c => c.course_id === course.id).length ?? 0;

        return {
          ...course,
          students_count: studentCount,
          certificates_count: certificateCount
        };
      }) || [];

      setCourses(coursesWithCounts);
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredCourses = courses.filter(course => 
    course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.professor_id.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.professor_id.last_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <DashboardLayout role="admin">
      <div className="space-y-8">
        <PageHeader title="Gestión de cursos" description="Administra y visualiza todos los cursos del sistema" />
        <SearchField
          placeholder="Buscar por título o profesor..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        {loading ? (
          <LoadingState label="Cargando cursos..." />
        ) : filteredCourses.length > 0 ? (
          <ul className="escalonado divide-y rounded-lg border bg-card">
            {filteredCourses.map((course) => (
              <li key={course.id} className="grid gap-5 p-6 lg:grid-cols-[1fr_25rem] lg:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <h2 className="font-display text-2xl font-semibold leading-tight">{course.title}</h2>
                    <Badge variant={course.status === "ACTIVE" ? "success" : "secondary"}>
                      {course.status === "ACTIVE" ? "Activo" : "Pendiente"}
                    </Badge>
                  </div>
                  <p className="mt-1 text-muted-foreground">
                    Profesor: {course.professor_id.first_name} {course.professor_id.last_name}
                  </p>
                </div>
                <dl className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <dt className="text-muted-foreground">Estudiantes</dt>
                    <dd className="mt-0.5 font-semibold">{course.students_count} / {course.max_students ?? "sin límite"}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Inicio</dt>
                    <dd className="mt-0.5 font-semibold">
                      {course.start_date
                        ? new Date(course.start_date + 'T00:00:00').toLocaleDateString('es-ES', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric'
                          })
                        : 'Por definir'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Certificados</dt>
                    <dd className="mt-0.5 font-semibold">{course.certificates_count} emitidos</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            icon={FileText}
            title="No se encontraron cursos"
            message={searchTerm ? 'Intenta con otro término de búsqueda' : 'No hay cursos disponibles en este momento'}
          />
        )}
      </div>
    </DashboardLayout>
  );
};

export default AdminCourses;
