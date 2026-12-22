import type { ReactNode } from "react";
import { Label } from "@/components/ui/label";

export const errorId = (id: string) => `${id}-error`;

export const invalidProps = (id: string, error?: string) =>
  error ? { "aria-invalid": true, "aria-describedby": errorId(id) } : {};

export function FormField({ id, label, error, children }: {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0 space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error && <p id={errorId(id)} className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
