import { Link } from "react-router-dom";
import { GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils";

const Brand = ({ className }: { className?: string }) => (
  <Link to="/" className={cn("inline-flex min-h-11 items-center gap-2.5", className)}>
    <GraduationCap className="h-7 w-7" strokeWidth={1.6} aria-hidden="true" />
    <span className="font-display text-2xl font-semibold leading-none">MicroCred</span>
  </Link>
);

export default Brand;
