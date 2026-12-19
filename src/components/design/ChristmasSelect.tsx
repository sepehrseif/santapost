/** A keyboard-friendly paper menu, shared by Christmas choice fields. */
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
export function ChristmasSelect({ id, value, onChange, options }: { id: string; value: string; onChange: (value: string) => void; options: { value: string; label: string }[] }) {
  return <Select value={value} onValueChange={onChange}>
    <SelectTrigger id={id} className="field mt-2 h-auto min-h-12 rounded-none border-frost bg-paper px-4 py-3 text-base shadow-[3px_3px_0_var(--color-frost)] focus:ring-primary"><SelectValue /></SelectTrigger>
    <SelectContent className="christmas-choice-menu rounded-none border-2 border-frost bg-paper p-2 text-foreground shadow-[5px_5px_0_var(--color-frost)]" position="popper" collisionPadding={16}>
      {options.map((item) => <SelectItem key={item.value} value={item.value} className="min-h-11 cursor-pointer rounded-none border-b border-dashed border-frost/50 px-3 py-2 pr-9 text-base last:border-0 focus:bg-butter/40 focus:text-forest data-[state=checked]:bg-butter/30 data-[state=checked]:font-semibold data-[state=checked]:text-primary">{item.label}</SelectItem>)}
    </SelectContent>
  </Select>;
}
