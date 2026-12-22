import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import ProfileCompletion from "@/components/ProfileCompletion";
import { PageHeader } from "@/components/PageParts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/contexts/AuthContext";
import { useSaveProfile } from "@/hooks/use-save-profile";
import type { Profile } from "@/types/database";

const toForm = (profile: Profile | null) => ({
  first_name: profile?.first_name ?? "",
  last_name: profile?.last_name ?? "",
  high_school: profile?.high_school ?? "",
});

// TODO: la tabla profiles no tiene columnas para estos datos; al crearlas se pueden habilitar
const PENDING_FIELDS = [
  ["phone", "Teléfono"],
  ["location", "Ubicación"],
  ["title", "Título profesional"],
  ["specialization", "Especialización"],
  ["experience", "Años de experiencia"],
  ["skills", "Áreas de conocimiento"],
];

const ProfessorProfile = () => {
  const { profile } = useAuth();
  const { saveProfile, saving } = useSaveProfile();
  const [form, setForm] = useState(() => toForm(profile));

  useEffect(() => setForm(toForm(profile)), [profile]);

  const field = (name: keyof typeof form) => ({
    id: name,
    value: form[name],
    onChange: (event: React.ChangeEvent<HTMLInputElement>) =>
      setForm((prev) => ({ ...prev, [name]: event.target.value })),
  });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    saveProfile({
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim(),
      high_school: form.high_school.trim() || null,
    });
  };

  return (
    <DashboardLayout role="professor">
      <div className="space-y-8">
        <PageHeader title="Mi perfil" description="Gestiona tu información personal y académica" />

        <ProfileCompletion
          fields={[profile?.first_name, profile?.last_name, profile?.email, profile?.high_school]}
        />

        <div className="escalonado grid items-start gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Información personal</CardTitle>
              <CardDescription>Tus estudiantes ven este nombre en los cursos</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="first_name">Nombres</Label>
                  <Input {...field("first_name")} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="last_name">Apellidos</Label>
                  <Input {...field("last_name")} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Correo electrónico</Label>
                  <Input id="email" type="email" value={profile?.email || ""} disabled />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="high_school">Institución</Label>
                  <Input {...field("high_school")} placeholder="Universidad o institución" />
                </div>
                <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                  <Button type="button" variant="outline" size="lg" disabled={saving} onClick={() => setForm(toForm(profile))}>
                    Cancelar
                  </Button>
                  <Button type="submit" size="lg" disabled={saving}>
                    {saving ? "Guardando..." : "Guardar cambios"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Información académica</CardTitle>
              <CardDescription>Próximamente: estos datos todavía no se pueden guardar</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-5 sm:grid-cols-2">
              {PENDING_FIELDS.map(([id, label]) => (
                <div key={id} className="space-y-2">
                  <Label htmlFor={id}>{label}</Label>
                  <Input id={id} disabled />
                </div>
              ))}
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="bio">Biografía profesional</Label>
                <Textarea id="bio" rows={3} disabled />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ProfessorProfile;
