import { useEffect, useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import ProfileCompletion from "@/components/ProfileCompletion";
import { PageHeader } from "@/components/PageParts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User } from "lucide-react";
import { useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useSaveProfile } from "@/hooks/use-save-profile";
import type { Profile } from "@/types/database";

const toForm = (profile: Profile | null) => ({
  first_name: profile?.first_name ?? "",
  last_name: profile?.last_name ?? "",
  birth_date: profile?.birth_date ?? "",
  high_school: profile?.high_school ?? "",
  soft_skills: (profile?.soft_skills ?? []).join(", "),
});

const StudentProfile = () => {
  const { profile } = useAuth();
  const { saveProfile, saving } = useSaveProfile();
  const location = useLocation();
  const role = location.pathname.startsWith("/professor") ? "professor" : "student";
  const [form, setForm] = useState(() => toForm(profile));

  useEffect(() => setForm(toForm(profile)), [profile]);

  const field = (name: keyof typeof form) => ({
    id: name,
    value: form[name],
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((prev) => ({ ...prev, [name]: event.target.value })),
  });

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    saveProfile({
      first_name: form.first_name.trim(),
      last_name: form.last_name.trim(),
      birth_date: form.birth_date || null,
      high_school: form.high_school.trim() || null,
      soft_skills: form.soft_skills.split(",").map((skill) => skill.trim()).filter(Boolean),
    });
  };

  return (
    <DashboardLayout role={role}>
      <div className="mx-auto w-full max-w-4xl space-y-8">
        <PageHeader title="Mi perfil" description="Mantén al día tu información personal" />

        <ProfileCompletion
          fields={[
            profile?.first_name,
            profile?.last_name,
            profile?.email,
            profile?.birth_date,
            profile?.high_school,
            profile?.soft_skills,
          ]}
        />

        <Card className="sube [--espera:0.1s]">
          <CardHeader>
            <CardTitle>Información personal</CardTitle>
            <CardDescription>Estos datos forman tu perfil de estudiante</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="flex items-center gap-4">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={profile?.avatar_url || ''} alt="" />
                  <AvatarFallback>
                    {`${profile?.first_name?.[0] ?? ""}${profile?.last_name?.[0] ?? ""}`.toUpperCase() || (
                      <User className="h-8 w-8" aria-hidden="true" />
                    )}
                  </AvatarFallback>
                </Avatar>
                {/* TODO: requiere un bucket de Supabase Storage para las fotos */}
                <p className="text-sm text-muted-foreground">Subir foto: próximamente</p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="first_name">Nombres</Label>
                  <Input {...field("first_name")} placeholder="Juan Carlos" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="last_name">Apellidos</Label>
                  <Input {...field("last_name")} placeholder="Pérez García" required />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={profile?.email || ''} disabled />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="birth_date">Fecha de nacimiento</Label>
                  <Input {...field("birth_date")} type="date" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="high_school">Universidad/Institución</Label>
                  <Input {...field("high_school")} placeholder="Universidad Nacional" />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="soft_skills">Habilidades blandas</Label>
                <Textarea
                  {...field("soft_skills")}
                  placeholder="Trabajo en equipo, liderazgo, comunicación efectiva..."
                  className="min-h-[100px]"
                />
                <p className="text-sm text-muted-foreground">Separa cada habilidad con una coma</p>
              </div>

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <Button type="button" size="lg" variant="outline" disabled={saving} onClick={() => setForm(toForm(profile))}>
                  Cancelar
                </Button>
                <Button type="submit" size="lg" disabled={saving}>
                  {saving ? "Guardando..." : "Guardar cambios"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default StudentProfile;
