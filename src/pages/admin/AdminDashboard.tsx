import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import CountUp from "@/components/CountUp";
import Seal from "@/components/Seal";
import { Rosette } from "@/components/Guilloche";
import { LoadingState, PageHeader } from "@/components/PageParts";
import { supabase } from "@/backend/supabase-client";

interface Stats {
  totalStudents: number;
  totalProfessors: number;
  activeCourses: number;
  totalCertificates: number;
}

interface RecentActivity {
  id: string;
  action: string;
  details: string;
  time: string;
}

const AdminDashboard = () => {
  const [stats, setStats] = useState<Stats>({
    totalStudents: 0,
    totalProfessors: 0,
    activeCourses: 0,
    totalCertificates: 0,
  });
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);

        // Fetch counts in parallel
        const [studentsRes, professorsRes, coursesRes, certificatesRes] = await Promise.all([
          supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'STUDENT'),
          supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'PROFESSOR'),
          supabase.from('courses').select('id', { count: 'exact', head: true }).eq('status', 'ACTIVE'),
          supabase.from('certificates').select('id', { count: 'exact', head: true }),
        ]);

        setStats({
          totalStudents: studentsRes.count || 0,
          totalProfessors: professorsRes.count || 0,
          activeCourses: coursesRes.count || 0,
          totalCertificates: certificatesRes.count || 0,
        });

        // Fetch recent certificates
        const { data: recentCerts } = await supabase
          .from('certificates')
          .select(`
            id,
            created_at,
            courses (title),
            profiles:student_id (name, last_name)
          `)
          .order('created_at', { ascending: false })
          .limit(3);

        // Fetch recent courses
        const { data: recentCourses } = await supabase
          .from('courses')
          .select(`
            id,
            title,
            created_at,
            profiles:professor_id (name, last_name)
          `)
          .order('created_at', { ascending: false })
          .limit(2);

        // Combine and format activity
        const activities: RecentActivity[] = [];

        if (recentCerts) {
          recentCerts.forEach((cert: any) => {
            const student = cert.profiles;
            const course = cert.courses;
            activities.push({
              id: cert.id,
              action: 'Nuevo certificado emitido',
              details: `${course?.title || 'Curso'} - ${student?.name || ''} ${student?.last_name || ''}`,
              time: getRelativeTime(cert.created_at),
            });
          });
        }

        if (recentCourses) {
          recentCourses.forEach((course: any) => {
            const professor = course.profiles;
            activities.push({
              id: course.id,
              action: 'Curso creado',
              details: `${course.title} - ${professor?.name || ''} ${professor?.last_name || ''}`,
              time: getRelativeTime(course.created_at),
            });
          });
        }

        // Sort by most recent
        activities.sort((a, b) => {
          const timeA = parseRelativeTime(a.time);
          const timeB = parseRelativeTime(b.time);
          return timeA - timeB;
        });

        setRecentActivity(activities.slice(0, 5));
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const getRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 60) return `Hace ${diffMins} minutos`;
    if (diffHours < 24) return `Hace ${diffHours} horas`;
    return `Hace ${diffDays} días`;
  };

  const parseRelativeTime = (timeStr: string): number => {
    const match = timeStr.match(/\d+/);
    if (!match) return 0;
    const num = parseInt(match[0]);
    if (timeStr.includes('minutos')) return num;
    if (timeStr.includes('horas')) return num * 60;
    if (timeStr.includes('días')) return num * 60 * 24;
    return 0;
  };

  const statsData = [
    { title: "Total estudiantes", value: stats.totalStudents },
    { title: "Total profesores", value: stats.totalProfessors },
    { title: "Cursos activos", value: stats.activeCourses },
  ];

  if (loading) {
    return (
      <DashboardLayout role="admin">
        <LoadingState label="Cargando dashboard..." />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="admin">
      <div className="space-y-8">
        <PageHeader title="Dashboard administrativo" description="Vista general del sistema de credenciales" />

        {/* Los certificados son el producto: su cifra manda y las demás acompañan */}
        <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          <section className="sube relative flex min-h-72 items-end justify-between overflow-hidden rounded-lg bg-sidebar p-8 text-sidebar-foreground">
            <Rosette className="absolute -right-24 -top-24 h-[30rem] text-seal-bright/25" />
            <div className="relative">
              <p className="font-display text-8xl font-semibold leading-none text-seal-bright">
                <CountUp value={stats.totalCertificates} />
              </p>
              <h2 className="mt-3 text-lg font-semibold">Certificados emitidos</h2>
            </div>
            <Seal className="estampa hidden h-32 w-32 [--espera:0.4s] sm:block" />
          </section>

          <dl className="escalonado flex flex-col divide-y rounded-lg border bg-card px-7">
            {statsData.map((stat) => (
              <div key={stat.title} className="flex flex-1 items-center justify-between gap-4 py-5">
                <dt className="text-muted-foreground">{stat.title}</dt>
                <dd className="font-display text-5xl font-semibold text-primary">
                  <CountUp value={stat.value} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
