import { ReactNode, useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import {
  BookOpen,
  Search,
  Award,
  User,
  UserCheck,
  LayoutDashboard,
  Users,
  BookMarked,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";
import Brand from "@/components/Brand";
import { Rosette } from "@/components/Guilloche";

const ROLE_LABEL = { student: "Estudiante", professor: "Profesor", admin: "Administrador" };

interface NavItem {
  title: string;
  href: string;
  icon: React.ElementType;
}

interface DashboardLayoutProps {
  children: ReactNode;
  role: "student" | "professor" | "admin";
}

const DashboardLayout = ({ children, role }: DashboardLayoutProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { profile, signOut } = useAuth();
  const isMobile = useIsMobile();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // Close sidebar when route changes on mobile
  useEffect(() => {
    if (isMobile) {
      setSidebarOpen(false);
    }
  }, [location.pathname, isMobile]);
  
  // Close sidebar when clicking outside on mobile
  useEffect(() => {
    if (!isMobile) return;
    
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (sidebarOpen && !target.closest('aside') && !target.closest('[data-menu-toggle]')) {
        setSidebarOpen(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [sidebarOpen, isMobile]);

  const handleLogout = async () => {
    console.log("[DashboardLayout] Logout clicked", {
      currentPath: location.pathname,
      profileId: profile?.id,
    });

    try {
      console.log("[DashboardLayout] Calling signOut()");
      await signOut();
      console.log("[DashboardLayout] signOut() resolved, navigating to /login");
      navigate("/login");
      console.log();
      
    } catch (error) {
      console.error("[DashboardLayout] signOut() failed", error);
    }
  };

  const studentNav: NavItem[] = [
    { title: "Mis Cursos", href: "/student/courses", icon: BookOpen },
    { title: "Explorar Cursos", href: "/student/explore", icon: Search },
    { title: "Mis Certificados", href: "/student/certificates", icon: Award },
    { title: "Perfil", href: "/student/profile", icon: User },
  ];

  const professorNav: NavItem[] = [
    { title: "Mis Cursos", href: "/professor/courses", icon: BookOpen },
    { title: "Explorar Cursos", href: "/professor/explore", icon: Search },
    { title: "Mis Certificados", href: "/professor/certificates", icon: Award },
    { title: "Solicitudes", href: "/professor/requests", icon: UserCheck },
    { title: "Perfil", href: "/professor/profile", icon: User },
  ];

  const adminNav: NavItem[] = [
    { title: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
    { title: "Usuarios", href: "/admin/users", icon: Users },
    { title: "Cursos", href: "/admin/courses", icon: BookMarked },
    { title: "Certificados", href: "/admin/certificates", icon: Award },
  ];

  const navItems =
    role === "admin"
      ? adminNav
      : role === "professor"
      ? professorNav
      : studentNav;

  // Cerrar el menú con Escape
  useEffect(() => {
    if (!sidebarOpen) return;
    const handleEscape = (event: KeyboardEvent) => event.key === "Escape" && setSidebarOpen(false);
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [sidebarOpen]);

  const initials = profile
    ? `${profile.first_name?.[0] ?? ""}${profile.last_name?.[0] ?? ""}`.toUpperCase()
    : "";

  return (
    <div className="flex min-h-screen w-full bg-background">
      {isMobile && (
        <div className="fixed inset-x-0 top-0 z-30 flex h-16 items-center justify-between bg-sidebar px-4 text-sidebar-foreground">
          <Brand />
          <button
            data-menu-toggle
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="flex h-11 w-11 items-center justify-center rounded-md transition-colors hover:bg-sidebar-accent"
            aria-label="Abrir menú"
            aria-expanded={sidebarOpen}
            aria-controls="menu-lateral"
          >
            <Menu className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>
      )}

      {isMobile && sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 animate-in fade-in-0"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        id="menu-lateral"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-72 flex-col overflow-hidden bg-sidebar text-sidebar-foreground transition-[transform,visibility] duration-300 ease-out md:sticky md:top-0 md:h-screen md:w-64 md:shrink-0",
          isMobile && !sidebarOpen && "invisible -translate-x-full"
        )}
      >
        <Rosette className="absolute -bottom-32 -left-32 h-96 text-seal-bright/15" />

        <div className="relative flex items-start justify-between px-6 pb-6 pt-5">
          <div>
            <Brand />
            <p className="text-sm text-sidebar-foreground/75">{ROLE_LABEL[role]}</p>
          </div>
          {isMobile && (
            <button
              onClick={() => setSidebarOpen(false)}
              className="-mr-3 flex h-11 w-11 items-center justify-center rounded-md transition-colors hover:bg-sidebar-accent"
              aria-label="Cerrar menú"
            >
              <X className="h-6 w-6" aria-hidden="true" />
            </button>
          )}
        </div>

        <nav aria-label="Panel" className="relative flex-1 space-y-1 overflow-y-auto px-3">
          {navItems.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.href}
                to={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "group flex min-h-11 items-center gap-3 rounded-md px-3 transition-colors",
                  isActive
                    ? "bg-background font-semibold text-primary"
                    : "text-sidebar-foreground/85 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                )}
              >
                <item.icon
                  className={cn("h-5 w-5 transition-transform duration-200", !isActive && "group-hover:translate-x-0.5")}
                  aria-hidden="true"
                />
                <span>{item.title}</span>
              </Link>
            );
          })}
        </nav>

        <div className="relative border-t border-sidebar-border p-3">
          <div className="flex items-center gap-3 px-3 py-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-seal-bright font-semibold text-sidebar">
              {initials || <User className="h-5 w-5" aria-hidden="true" />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">
                {profile ? `${profile.first_name} ${profile.last_name}` : 'Usuario'}
              </p>
              <p className="truncate text-sm text-sidebar-foreground/75">
                {profile?.email || 'usuario@ejemplo.com'}
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            className="w-full justify-start px-3 text-sidebar-foreground/85 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            onClick={handleLogout}
          >
            <LogOut aria-hidden="true" />
            Cerrar sesión
          </Button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 px-4 pb-28 pt-24 md:px-8 md:pb-14 md:pt-9 lg:px-12">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>

      {isMobile && (
        <nav aria-label="Accesos rápidos" className="fixed inset-x-0 bottom-0 z-30 flex border-t bg-card px-1 py-1">
          {navItems.slice(0, 4).map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.href}
                to={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex min-h-14 flex-1 flex-col items-center justify-center gap-1 rounded-md px-1 text-center text-xs leading-tight transition-colors",
                  isActive ? "bg-primary font-semibold text-primary-foreground" : "text-muted-foreground"
                )}
                onClick={() => setSidebarOpen(false)}
              >
                <item.icon className="h-5 w-5" aria-hidden="true" />
                {item.title}
              </Link>
            );
          })}
        </nav>
      )}
    </div>
  );
};

export default DashboardLayout;
