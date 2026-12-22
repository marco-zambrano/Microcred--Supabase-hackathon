import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import CertificateCard, { type CertificateWithDetails } from "@/components/CertificateCard";
import { EmptyState, LoadingState, PageHeader } from "@/components/PageParts";
import { Award } from "lucide-react";
import { useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/backend/supabase-client";

const StudentCertificates = () => {
  const location = useLocation();
  const role = location.pathname.startsWith("/professor") ? "professor" : "student";
  const { profile } = useAuth();
  const [certificates, setCertificates] = useState<CertificateWithDetails[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCertificates = async () => {
      if (!profile?.id) return;

      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('certificates')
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

        setCertificates((data ?? []) as CertificateWithDetails[]);
        console.log(data);
        

      } catch (error) {
        console.error('Error fetching certificates:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCertificates();
  }, [profile?.id]);

  if (loading) {
    return (
      <DashboardLayout role={role}>
        <LoadingState label="Cargando certificados..." />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role={role}>
      <div className="space-y-8">
        <PageHeader title="Mis certificados" description="Certificados obtenidos y verificables mediante QR" />

        {certificates.length > 0 ? (
          <div className="escalonado grid gap-6 lg:grid-cols-2">
            {certificates.map((cert) => (
              <CertificateCard key={cert.id} cert={cert} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Award}
            title="No hay certificados"
            message="Completa cursos para obtener tus primeros certificados"
          />
        )}
      </div>
    </DashboardLayout>
  );
};

export default StudentCertificates;
