import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Mail, Lock, AlertCircle, User } from "lucide-react";
import AuthShell from "@/components/AuthShell";
import { supabase } from "@/backend/supabase-client";

const Register = () => {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess(false);

    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden");
      return;
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      setError(error.message);
    } else {
      console.log("Usuario registrado:", data);
      setSuccess(true);
      // Redirigir al login después de 2 segundos
      setTimeout(() => {
        navigate("/login");
      }, 1000);
    }
  };

  const fields = [
    { id: "fullName", label: "Nombre completo", type: "text", icon: User, placeholder: "Juan Pérez", autoComplete: "name", value: fullName, set: setFullName },
    { id: "email", label: "Correo electrónico", type: "email", icon: Mail, placeholder: "ejemplo@universidad.edu", autoComplete: "email", value: email, set: setEmail },
    { id: "password", label: "Contraseña", type: "password", icon: Lock, placeholder: "••••••••", autoComplete: "new-password", value: password, set: setPassword },
    { id: "confirmPassword", label: "Confirmar contraseña", type: "password", icon: Lock, placeholder: "••••••••", autoComplete: "new-password", value: confirmPassword, set: setConfirmPassword },
  ];

  return (
    <AuthShell title="Crear cuenta" description="Regístrate para comenzar a obtener certificados">
      <form onSubmit={handleSubmit} className="space-y-5">
        {fields.map(({ id, label, icon: Icon, set, ...field }) => (
          <div key={id} className="space-y-2">
            <Label htmlFor={id}>{label}</Label>
            <div className="relative">
              <Icon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input id={id} {...field} onChange={(e) => set(e.target.value)} className="h-12 pl-10" required />
            </div>
          </div>
        ))}

        {error && (
          <Alert variant="destructive" className="sube">
            <AlertCircle className="h-4 w-4" aria-hidden="true" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert className="sube border-success/40 bg-success/10 text-success">
            <AlertDescription>¡Registro exitoso! Redirigiendo al login...</AlertDescription>
          </Alert>
        )}

        <Button type="submit" className="w-full" size="lg">
          Registrarse
        </Button>
      </form>

      <p className="mt-8 text-center text-sm">
        ¿Ya tienes cuenta?{" "}
        <Link to="/login" className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4">
          Inicia sesión
        </Link>
      </p>
    </AuthShell>
  );
};

export default Register;
