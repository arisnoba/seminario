import { Check, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { parseRoles, PROJECT_ROLES, toggleRole } from "@/lib/admin/project-rules";

export function RolesField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const selected = parseRoles(value);
  // Roles typed before the list existed stay visible, so they can be removed.
  const options = [...new Set([...PROJECT_ROLES, ...selected])];
  return (
    <div role="group" aria-labelledby="roles-label" className="space-y-2">
      <p id="roles-label" className="text-sm leading-none font-medium">담당 역할 (선택)</p>
      <div className="flex flex-wrap gap-2">
        {options.map((role) => {
          const active = selected.includes(role);
          const Icon = active ? Check : Plus;
          return (
            <Button
              key={role}
              type="button"
              variant={active ? "default" : "outline"}
              aria-pressed={active}
              className="h-11 rounded-full px-4"
              onClick={() => onChange(toggleRole(value, role))}
            >
              <Icon aria-hidden="true" />
              {role}
            </Button>
          );
        })}
      </div>
      <p className="text-sm text-muted-foreground">여러 개를 고를 수 있어요.</p>
    </div>
  );
}
