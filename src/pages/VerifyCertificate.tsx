import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Loader2, FileText } from "lucide-react";
import Brand from "@/components/Brand";
import Seal from "@/components/Seal";
import { GuillocheBand, Rosette } from "@/components/Guilloche";
import { supabase } from "@/backend/supabase-client";

interface CertificateData {
  id?: string;
  readable_code?: string;
  student_id?: string;
  course_id?: string;
  student_name?: string;
  course_name?: string;
  issued_date?: string;
  expiration_date?: string | null;
  revoked?: boolean;
  revoked_at?: string | null;
  revocation_reason?: string | null;
  pdf_url?: string | null;
  created_at?: string;
}

interface VerificationResult {
  valid: boolean;
  message?: string;
  certificate?: CertificateData;
}

const longDate = (value: string) =>
  new Date(value).toLocaleDateString("es-ES", { year: "numeric", month: "long", day: "numeric" });

const Field = ({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) => (
  <div>
    <dt className="text-sm text-muted-foreground">{label}</dt>
    <dd className={`mt-0.5 font-semibold ${className}`}>{children}</dd>
  </div>
);

/** El resultado se presenta como el propio documento, con el sello estampado encima. */
const ResultSheet = ({ result }: { result: VerificationResult }) => {
  const certificate = result.valid ? result.certificate : undefined;

  return (
    <div
      role="status"
      className={`sube relative mb-8 overflow-hidden rounded-lg border bg-card p-6 sm:p-9 ${
        result.valid ? "border-success/50" : "border-destructive/50"
      }`}
    >
      <Rosette
        className={`absolute -right-24 -top-24 h-96 ${result.valid ? "text-success/15" : "text-destructive/15"}`}
      />
      <div className="relative flex flex-col-reverse gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className={`font-display text-3xl font-semibold sm:text-4xl ${result.valid ? "text-success" : "text-destructive"}`}>
            {result.valid ? "Certificado válido" : "Certificado inválido"}
          </h2>
          {result.message && <p className="mt-2 max-w-md text-muted-foreground">{result.message}</p>}
        </div>
        <Seal
          state={result.valid ? "valid" : "invalid"}
          className="estampa h-28 w-28 [--espera:0.35s]"
        />
      </div>

      {certificate && (
        <div className="relative mt-7 border-t pt-7">
          <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
            {certificate.student_name && (
              <Field label="Estudiante" className="font-display text-2xl">{certificate.student_name}</Field>
            )}
            {certificate.course_name && (
              <Field label="Curso" className="font-display text-2xl">{certificate.course_name}</Field>
            )}
            {certificate.readable_code && (
              <Field label="Código de certificado" className="font-mono">{certificate.readable_code}</Field>
            )}
            {certificate.issued_date && <Field label="Fecha de emisión">{longDate(certificate.issued_date)}</Field>}
            {certificate.expiration_date && (
              <Field label="Fecha de expiración">{longDate(certificate.expiration_date)}</Field>
            )}
            {certificate.revoked !== undefined && (
              <Field label="Estado" className={certificate.revoked ? "text-destructive" : "text-success"}>
                {certificate.revoked ? "Revocado" : "Válido"}
              </Field>
            )}
            {certificate.revoked_at && (
              <Field label="Fecha de revocación" className="text-destructive">{longDate(certificate.revoked_at)}</Field>
            )}
          </dl>
          {certificate.revocation_reason && (
            <div className="mt-6 rounded-md bg-destructive/5 p-4 text-destructive">
              <p className="text-sm">Razón de revocación</p>
              <p className="font-semibold">{certificate.revocation_reason}</p>
            </div>
          )}
          {certificate.pdf_url && (
            <Button asChild className="mt-7">
              <a href={certificate.pdf_url} target="_blank" rel="noopener noreferrer">
                <FileText aria-hidden="true" />
                Ver certificado en PDF
              </a>
            </Button>
          )}
        </div>
      )}
    </div>
  );
};

const VerifyCertificate = () => {
  const [searchParams] = useSearchParams();
  const [verificationCode, setVerificationCode] = useState("");
  const [readableCode, setReadableCode] = useState("");
  const [activeTab, setActiveTab] = useState("code");
  const [verificationResult, setVerificationResult] = useState<VerificationResult | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);

  const handleVerify = async () => {
    setIsVerifying(true);
    setVerificationResult(null);

    try {
      let uuid = "";

      if (activeTab === "code") {
        const verificationId = verificationCode.trim();
        if (!verificationId) {
          setVerificationResult({ valid: false, message: "Por favor ingresa un código de verificación" });
          setIsVerifying(false);
          return;
        }
        uuid = verificationId;
      } else {
        // Para código legible: primero obtener el certificado de la tabla certificates
        const readableId = readableCode.trim();
        if (!readableId) {
          setVerificationResult({ valid: false, message: "Por favor ingresa un código legible" });
          setIsVerifying(false);
          return;
        }

        // Obtener el certificado de la tabla certificates usando readable_code
        const { data: certificateData, error: certError } = await supabase
          .from("certificates")
          .select("id")
          .eq("readable_code", readableId)
          .single();

        if (certError || !certificateData) {
          throw new Error("Certificado no encontrado con el código legible proporcionado");
        }

        // Extraer el UUID del certificado
        uuid = certificateData.id;
        if (!uuid) {
          throw new Error("No se pudo obtener el UUID del certificado");
        }
      }

      // Ejecutar la función usando solo el UUID
      const { data, error } = await supabase.functions.invoke(`Verify-Certificate?id=${uuid}`);

      if (error) throw error;

      setVerificationResult(data);
      console.log('Verification result:', data);
    } catch (error: any) {
      console.error('Error verifying certificate:', error.message);
      setVerificationResult({ valid: false, message: error.message || "Error al verificar el certificado" });
    } finally {
      setIsVerifying(false);
    }
  };

  // Verificar automáticamente si hay un parámetro id en la URL
  useEffect(() => {
    const idFromUrl = searchParams.get("id");
    
    if (idFromUrl) {
      // Establecer el código y tab inmediatamente
      setVerificationCode(idFromUrl);
      setActiveTab("code");
      
      // Verificar automáticamente de inmediato
      setIsVerifying(true);
      setVerificationResult(null);

      const verifyFromUrl = async () => {
        try {
          const { data, error } = await supabase.functions.invoke(`Verify-Certificate?id=${idFromUrl}`);

          if (error) throw error;

          setVerificationResult(data);
          console.log('Verification result from URL:', data);
        } catch (error: any) {
          console.error('Error verifying certificate from URL:', error.message);
          setVerificationResult({ valid: false, message: error.message || "Error al verificar el certificado" });
        } finally {
          setIsVerifying(false);
        }
      };

      // Ejecutar inmediatamente
      verifyFromUrl();
    }
  }, [searchParams]);

  return (
    <div className="min-h-screen">
      <div className="relative overflow-hidden bg-sidebar pb-32 text-sidebar-foreground">
        <Rosette className="absolute left-1/2 top-1/2 h-[46rem] max-w-none -translate-x-1/2 -translate-y-1/2 text-seal-bright/20" />
        <header className="relative mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <Brand />
          <Link to="/login" className="inline-flex min-h-11 items-center font-semibold underline-offset-4 hover:underline">
            Iniciar sesión
          </Link>
        </header>
        <div className="sube relative mx-auto max-w-2xl px-5 pt-10 text-center">
          <h1 className="font-display text-4xl font-semibold sm:text-6xl">Verificar certificado</h1>
          <p className="mt-3 text-lg text-sidebar-foreground/85">Verifica la autenticidad de un certificado</p>
        </div>
      </div>

      <main className="relative mx-auto -mt-20 max-w-3xl px-5 pb-16">
        {isVerifying && !verificationResult && (
          <div role="status" className="relative mb-8 overflow-hidden rounded-lg border bg-card p-9 text-center">
            <GuillocheBand className="text-primary/50" />
            <p className="mt-4 font-semibold">Verificando certificado...</p>
            <div aria-hidden="true" className="barrido absolute inset-x-0 top-0 h-1/4 bg-linear-to-b from-transparent to-primary/15" />
          </div>
        )}

        {verificationResult && <ResultSheet result={verificationResult} />}

        <section className="sube rounded-lg border bg-card p-6 sm:p-9">
          <h2 className="font-display text-2xl font-semibold">Método de verificación</h2>
          <p className="mt-1 text-muted-foreground">Selecciona cómo deseas verificar el certificado</p>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-6 w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="code">Por código</TabsTrigger>
              <TabsTrigger value="readable">Por código legible</TabsTrigger>
            </TabsList>

            <TabsContent value="code" className="mt-6">
              <label htmlFor="verificationCode" className="mb-2 block text-sm font-semibold">
                Código de verificación
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <Input
                  id="verificationCode"
                  type="text"
                  placeholder="Ingresa el código del certificado"
                  className="h-12 pl-10 font-mono placeholder:font-sans"
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value)}
                />
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                El código se encuentra en la parte inferior del certificado
              </p>
            </TabsContent>

            <TabsContent value="readable" className="mt-6">
              <label htmlFor="readableCode" className="mb-2 block text-sm font-semibold">
                Código legible
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <Input
                  id="readableCode"
                  type="text"
                  placeholder="Ingresa el código legible del certificado"
                  className="h-12 pl-10 font-mono placeholder:font-sans"
                  value={readableCode}
                  onChange={(e) => setReadableCode(e.target.value)}
                />
              </div>
              <p className="mt-2 text-sm text-muted-foreground">El código legible se encuentra en el certificado</p>
            </TabsContent>

            <Button
              className="mt-6 w-full"
              size="lg"
              onClick={handleVerify}
              disabled={isVerifying || (activeTab === "code" && !verificationCode.trim()) || (activeTab === "readable" && !readableCode.trim())}
            >
              {isVerifying ? (
                <>
                  <Loader2 className="animate-spin" aria-hidden="true" />
                  Verificando...
                </>
              ) : (
                "Verificar certificado"
              )}
            </Button>
          </Tabs>
        </section>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          ¿Problemas para verificar? Contacta al soporte técnico
        </p>
      </main>
    </div>
  );
};

export default VerifyCertificate;
