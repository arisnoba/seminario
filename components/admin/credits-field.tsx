import { CreditText } from "@/components/credit-text";
import { Textarea } from "@/components/ui/textarea";
import { parseCredits } from "@/lib/credits";
import { FormField } from "./form-field";

const PLACEHOLDER = `Photographer : 이름 @계정
Stylist : 이름 @계정

Hair : 이름 @계정`;

export function CreditsField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const groups = parseCredits(value);
  return (
    <div className="space-y-3">
      <FormField id="credits" label="크레딧">
        <Textarea
          id="credits"
          aria-describedby="credits-hint"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={PLACEHOLDER}
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          className="min-h-36 leading-relaxed"
        />
        <p id="credits-hint" className="text-sm text-muted-foreground">
          인스타그램 캡션을 그대로 붙여넣으세요. @계정은 자동으로 링크가 돼요.
        </p>
      </FormField>
      {groups.length > 0 && (
        <section aria-label="크레딧 미리보기" className="space-y-4 rounded-xl bg-muted p-4 text-sm">
          {groups.map((group, groupIndex) => (
            <dl key={groupIndex} className="space-y-1">
              {group.map((line, index) => (
                <div key={index} className={line.role ? "grid grid-cols-2 gap-4" : undefined}>
                  {line.role && <dt className="text-muted-foreground">{line.role}</dt>}
                  <dd className="min-w-0 break-words [&_a]:font-medium [&_a]:text-blue-700 [&_a]:underline [&_a]:underline-offset-2">
                    <CreditText text={line.name} />
                  </dd>
                </div>
              ))}
            </dl>
          ))}
        </section>
      )}
    </div>
  );
}
