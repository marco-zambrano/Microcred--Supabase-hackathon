import type { ElementType, ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { GuillocheBand } from "@/components/Guilloche";

interface PageHeaderProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export const PageHeader = ({ title, description, action }: PageHeaderProps) => (
  <header>
    <div className="sube flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-4xl font-semibold leading-tight md:text-5xl">{title}</h1>
        <p className="mt-2 max-w-prose text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
    <GuillocheBand className="mt-5 text-primary/35" />
  </header>
);

export const LoadingState = ({ label }: { label: string }) => (
  <div className="flex min-h-[320px] flex-col items-center justify-center gap-4" role="status">
    <Loader2 className="h-9 w-9 animate-spin text-primary" aria-hidden="true" />
    <p className="text-muted-foreground">{label}</p>
  </div>
);

export const ErrorState = ({ title, message }: { title?: string; message: string }) => (
  <div role="alert" className="sube rounded-lg border border-destructive/40 bg-destructive/5 p-10 text-center text-destructive">
    {title && <h2 className="mb-1 font-display text-2xl font-semibold">{title}</h2>}
    <p>{message}</p>
  </div>
);

interface EmptyStateProps {
  icon: ElementType;
  title: string;
  message: string;
  action?: ReactNode;
}

export const EmptyState = ({ icon: Icon, title, message, action }: EmptyStateProps) => (
  <div className="sube rounded-lg border border-dashed border-input px-6 py-14 text-center">
    <Icon className="mx-auto mb-4 h-10 w-10 text-primary" strokeWidth={1.4} aria-hidden="true" />
    <h2 className="font-display text-2xl font-semibold">{title}</h2>
    <p className="mx-auto mt-1 max-w-md text-muted-foreground">{message}</p>
    {action && <div className="mt-6">{action}</div>}
  </div>
);
