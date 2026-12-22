import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/backend/supabase-client";

interface ProfileChanges {
  first_name: string;
  last_name: string;
  birth_date?: string | null;
  high_school?: string | null;
  soft_skills?: string[];
}

export const useSaveProfile = () => {
  const { profile, refreshProfile } = useAuth();
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);

  const saveProfile = async (changes: ProfileChanges) => {
    if (!profile?.id) return;

    try {
      setSaving(true);
      // El select detecta el caso en que los permisos de la tabla descartan el cambio sin dar error
      const { data, error } = await supabase.from("profiles").update(changes).eq("id", profile.id).select("id");
      if (error) throw error;
      if (!data?.length) throw new Error("No se actualizó ningún perfil");

      await refreshProfile();
      toast({ title: "Cambios guardados", description: "Tu perfil se actualizó correctamente." });
    } catch (error) {
      console.error("Error saving profile:", error);
      toast({
        title: "Error",
        description: "No se pudo guardar el perfil. Inténtalo de nuevo.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  return { saveProfile, saving };
};
