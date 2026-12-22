import type { ComponentProps } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

const SearchField = (props: ComponentProps<"input">) => (
  <div className="relative max-w-2xl">
    <Search className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
    <Input type="search" aria-label={props.placeholder} className="h-12 pl-11" {...props} />
  </div>
);

export default SearchField;
