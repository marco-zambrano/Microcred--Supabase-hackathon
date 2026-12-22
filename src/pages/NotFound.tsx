import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Rosette } from "@/components/Guilloche";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-5">
      <Rosette className="absolute h-[42rem] max-w-none text-primary/20" />
      <div className="sube relative text-center">
        <h1 className="font-display text-8xl font-semibold text-primary">404</h1>
        <p className="mt-2 text-xl">Esta página no existe</p>
        <p className="mt-1 text-muted-foreground">Revisa la dirección o vuelve al inicio.</p>
        <Button asChild size="lg" className="mt-8">
          <a href="/">Volver al inicio</a>
        </Button>
      </div>
    </main>
  );
};

export default NotFound;
