import { useEffect, useMemo, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import SearchField from "@/components/SearchField";
import { EmptyState, ErrorState, LoadingState, PageHeader } from "@/components/PageParts";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { User, UserCheck } from "lucide-react";
import { supabase } from "@/backend/supabase-client";
import type { Profile, Course, Enrollment, Certificate } from "@/types/database";

const ROLE_LABEL = { STUDENT: "Estudiante", PROFESSOR: "Profesor", ADMIN: "Administrador" };

type ProfileWithRelations = Profile & {
  taught_courses?: Pick<Course, "id">[];
  student_enrollments?: Pick<Enrollment, "id">[];
  student_certificates?: Pick<Certificate, "id">[];
  issued_certificates?: Pick<Certificate, "id">[];
};

const AdminUsers = () => {
  const [users, setUsers] = useState<ProfileWithRelations[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [promotingId, setPromotingId] = useState<string | null>(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        setError(null);

        const { data, error } = await supabase
          .from("profiles")
          .select('*')
          .order("created_at", { ascending: true });

        if (error) throw error;

        const [courses, enrollments, certificates] = await Promise.all([
          supabase.from("courses").select("id, professor_id"),
          supabase.from("enrollments").select("id, student_id"),
          supabase.from("certificates").select("id, student_id, course_id"),
        ]);

        setUsers(
          ((data ?? []) as Profile[]).map((user) => {
            const taught = courses.data?.filter((course) => course.professor_id === user.id) ?? [];
            return {
              ...user,
              taught_courses: taught,
              student_enrollments: enrollments.data?.filter((row) => row.student_id === user.id),
              student_certificates: certificates.data?.filter((row) => row.student_id === user.id),
              issued_certificates: certificates.data?.filter((row) =>
                taught.some((course) => course.id === row.course_id)
              ),
            };
          })
        );
      } catch (err) {
        console.error("Error fetching users", err);
        setError("No se pudieron cargar los usuarios");
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    if (!searchTerm) return users;
    const term = searchTerm.toLowerCase();

    return users.filter((user) => {
      const fullName = `${user.first_name ?? ""} ${user.last_name ?? ""}`.toLowerCase();
      const email = user.email?.toLowerCase() ?? "";
      return fullName.includes(term) || email.includes(term);
    });
  }, [searchTerm, users]);

  const handlePromote = async (userId: string) => {
    try {
      setPromotingId(userId);
      const { error } = await supabase
        .from("profiles")
        .update({ role: "PROFESSOR" })
        .eq("id", userId);

      if (error) throw error;

      setUsers((prev) =>
        prev.map((user) =>
          user.id === userId
            ? {
                ...user,
                role: "PROFESSOR",
              }
            : user
        )
      );
    } catch (err) {
      console.error(`Error promoting user ${userId}`, err);
      setError("No se pudo actualizar el rol del usuario");
    } finally {
      setPromotingId(null);
    }
  };

  const renderUsers = () => {
    if (loading) return <LoadingState label="Cargando usuarios..." />;

    if (error) return <ErrorState message={error} />;

    if (filteredUsers.length === 0) {
      return (
        <EmptyState
          icon={User}
          title="No se encontraron usuarios"
          message="Ajusta tu búsqueda o verifica que existan perfiles registrados."
        />
      );
    }

    return (
      <ul className="escalonado divide-y rounded-lg border bg-card">
        {filteredUsers.map((user) => {
          const fullName = `${user.first_name ?? ""} ${user.last_name ?? ""}`.trim() || "Sin nombre";
          const email = user.email ?? "Sin correo";
          const isProfessor = user.role === "PROFESSOR";
          const coursesCount = isProfessor
            ? user.taught_courses?.length ?? 0
            : user.student_enrollments?.length ?? 0;
          const certificatesCount = isProfessor
            ? user.issued_certificates?.length ?? 0
            : user.student_certificates?.length ?? 0;

          return (
            <li key={user.id} className="flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-4">
                <Avatar className="h-12 w-12">
                  <AvatarFallback>
                    {`${user.first_name?.[0] ?? ""}${user.last_name?.[0] ?? ""}`.toUpperCase() || (
                      <User className="h-5 w-5" aria-hidden="true" />
                    )}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <h2 className="text-lg font-semibold">{fullName}</h2>
                    <Badge variant={isProfessor ? "default" : "secondary"}>{ROLE_LABEL[user.role] ?? user.role}</Badge>
                  </div>
                  <p className="truncate text-sm text-muted-foreground">{email}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {coursesCount} cursos, {certificatesCount} certificados
                  </p>
                </div>
              </div>

              {!isProfessor && (
                <Button
                  size="sm"
                  variant="outline"
                  disabled={promotingId === user.id}
                  onClick={() => handlePromote(user.id)}
                >
                  <UserCheck aria-hidden="true" />
                  {promotingId === user.id ? "Promoviendo..." : "Promover a profesor"}
                </Button>
              )}
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <DashboardLayout role="admin">
      <div className="space-y-8">
        <PageHeader title="Gestión de usuarios" description="Administra estudiantes y asigna roles de profesor" />
        <SearchField
          placeholder="Buscar usuarios por nombre o email..."
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
        />
        {renderUsers()}
      </div>
    </DashboardLayout>
  );
};

export default AdminUsers;
