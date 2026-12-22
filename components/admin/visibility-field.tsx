import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { Visibility } from "@/lib/admin/types";

const OPTIONS: { value: Visibility; label: string; hint: string }[] = [
  { value: "home", label: "메인에 노출", hint: "메인, 상세페이지, 아카이브에 모두 나와요." },
  { value: "archive", label: "아카이브만", hint: "상세페이지 없이 목록과 hover 이미지만 나와요." },
  { value: "hidden", label: "비공개", hint: "사이트에 나오지 않아요." },
];

export function VisibilityField({ value, onChange }: { value: Visibility; onChange: (value: Visibility) => void }) {
  return (
    <section className="space-y-3">
      <h2 id="visibility-heading" className="font-medium">노출 위치</h2>
      <RadioGroup
        aria-labelledby="visibility-heading"
        value={value}
        onValueChange={(next) => onChange(next as Visibility)}
        className="gap-0 divide-y rounded-xl border"
      >
        {OPTIONS.map((option) => (
          <label key={option.value} className="flex min-h-16 cursor-pointer items-center gap-3 px-4 py-3">
            <RadioGroupItem value={option.value} />
            <span>
              <span className="block text-sm font-medium">{option.label}</span>
              <span className="block text-sm text-muted-foreground">{option.hint}</span>
            </span>
          </label>
        ))}
      </RadioGroup>
    </section>
  );
}
