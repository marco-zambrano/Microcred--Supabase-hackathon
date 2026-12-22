import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { EmptyState, ErrorState, LoadingState, PageHeader } from "@/components/PageParts";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Check, X, UserCheck } from "lucide-react";
import { supabase } from "@/backend/supabase-client";
import { useAuth } from "@/contexts/AuthContext";
import type { Enrollment, Course, Profile } from "@/types/database";

interface EnrollmentRequest extends Enrollment {
  course: Course & {
    professor?: Profile | null;
  };
  student: Profile | null;
}

const ProfessorRequests = () => {
  const { profile } = useAuth();
  const [requests, setRequests] = useState<EnrollmentRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    if (!profile?.id) return;

    const fetchRequests = async () => {
      try {
        setLoading(true);
        setError(null);

        const { data, error } = await supabase
          .from("enrollments")
          .select(`
            *,
            course:courses!inner (
              *,
              professor:profiles!courses_professor_id_fkey (
                id,
                first_name,
                last_name,
                email,
                avatar_url
              )
            ),
            student:profiles!enrollments_student_id_fkey (
              id,
              first_name,
              last_name,
              email,
              avatar_url
            )
          `)
          .eq("course.professor_id", profile.id)
          .eq("status", "PENDING")
          .order("created_at", { ascending: false });

        if (error) throw error;

        setRequests((data ?? []) as EnrollmentRequest[]);
      } catch (err) {
        console.error("Error fetching enrollment requests", err);
        setError("No se pudieron cargar las solicitudes");
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
  }, [profile?.id]);

  const handleDecision = async (requestId: string, nextStatus: "APPROVED" | "REJECTED") => {
    try {
      setProcessingId(requestId);
      const { error } = await supabase
        .from("enrollments")
        .update({ status: nextStatus })
        .eq("id", requestId);

      if (error) throw error;

      setRequests((prev) => prev.filter((req) => req.id !== requestId));
    } catch (err) {
      console.error(`Error updating enrollment ${requestId}`, err);
      setError("No se pudo actualizar la solicitud. Intenta de nuevo.");
    } finally {
      setProcessingId(null);
    }
  };

  const renderContent = () => {
    if (loading) return <LoadingState label="Cargando solicitudes..." />;

    if (error) return <ErrorState title="Ocurrió un error" message={error} />;

    if (requests.length === 0) {
      return (
        <EmptyState
          icon={UserCheck}
          title="No hay solicitudes pendientes"
          message="Las nuevas solicitudes de inscripción aparecerán aquí"
        />
      );
    }

    return (
      <ul className="escalonado divide-y rounded-lg border bg-card">
        {requests.map((request) => {
          const studentName = request.student
            ? `${request.student.first_name} ${request.student.last_name}`
            : "Estudiante";
          const studentEmail = request.student?.email ?? "Sin correo";
          const courseTitle = request.course?.title ?? "Curso";
          const requestedAt = request.created_at
            ? new Date(request.created_at).toLocaleDateString("es-ES", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })
            : "--";

          return (
            <li key={request.id} className="grid gap-5 p-6 lg:grid-cols-[1fr_1fr_auto] lg:items-center">
              <div className="flex min-w-0 items-center gap-4">
                <Avatar className="h-12 w-12">
                  <AvatarFallback>
                    {`${request.student?.first_name?.[0] ?? ""}${request.student?.last_name?.[0] ?? ""}`.toUpperCase() || "E"}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <h2 className="font-semibold">{studentName}</h2>
                  <p className="truncate text-sm text-muted-foreground">{studentEmail}</p>
                </div>
              </div>

              <div>
                <p className="font-display text-xl font-semibold leading-tight">{courseTitle}</p>
                <p className="mt-0.5 text-sm text-muted-foreground">Solicitado: {requestedAt}</p>
              </div>

              <div className="flex gap-2">
                <Button
                  className="flex-1"
                  disabled={processingId === request.id}
                  onClick={() => handleDecision(request.id, "APPROVED")}
                >
                  <Check aria-hidden="true" />
                  {processingId === request.id ? "Aprobando..." : "Aprobar"}
                </Button>
                <Button
                  className="flex-1"
                  variant="outline"
                  disabled={processingId === request.id}
                  onClick={() => handleDecision(request.id, "REJECTED")}
                >
                  <X aria-hidden="true" />
                  {processingId === request.id ? "Procesando..." : "Rechazar"}
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <DashboardLayout role="professor">
      <div className="space-y-8">
        <PageHeader
          title="Solicitudes de inscripción"
          description="Revisa y aprueba solicitudes de estudiantes a tus cursos"
        />
        {renderContent()}
      </div>
    </DashboardLayout>
  );
};

export default ProfessorRequests;
