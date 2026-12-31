import { Button, FONTS, MODES, SPACINGS, OWN_COLOUR, THEMES, cn, loadLook, saveLook, type Look } from "@zention/design";
import { useState } from "react";

/** How the app looks on this device. */
export function LookSettings() {
  const [look, setLook] = useState(loadLook);
  const change = (next: Partial<Look>) => {
    const all = { ...look, ...next };
    saveLook(all);
    setLook(all);
  };
  return (
    <section className="grid gap-4" aria-labelledby="look">
      <h2 id="look" className="text-lg">Look</h2>
      <Choice label="Light or dark" options={MODES} value={look.mode} onChange={(mode) => change({ mode })} />
      <fieldset className="grid gap-2">
        <legend className="pb-2 font-medium">Theme</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {THEMES.map(({ id, name }) => (
            <button key={id} type="button" aria-pressed={look.theme === id} onClick={() => change({ theme: id })} className="cursor-pointer overflow-hidden rounded-lg border text-left text-sm font-medium aria-pressed:border-2 aria-pressed:border-primary">
              {/* A small picture of the app in that theme, whatever theme is on now. */}
              <span data-theme={id} aria-hidden="true" className="flex h-14 bg-sidebar pt-2">
                <span data-slot="ground" className="w-7 shrink-0 p-1.5"><span className="block h-1.5 rounded-full bg-primary" /></span>
                <span className="grid flex-1 content-start gap-1.5 rounded-tl-md bg-background p-2">
                  <span className="h-1.5 w-12 rounded-full bg-foreground" />
                  <span className="h-2.5 w-8 rounded-full bg-primary" />
                </span>
              </span>
              <span className="block px-2 py-1">{name}</span>
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-sm font-medium">
          <input type="color" value={look.own ?? OWN_COLOUR} onChange={(e) => change({ theme: "own", own: e.target.value })} className="size-9 cursor-pointer rounded-md border bg-transparent p-1" />
          Make your own{look.theme === "own" && " (on)"}
        </label>
      </fieldset>
      <Choice label="Writing font" options={FONTS} value={look.font} onChange={(font) => change({ font })} />
      <Choice label="Spacing" options={SPACINGS} value={look.spacing} onChange={(spacing) => change({ spacing })} />
    </section>
  );
}

function Choice<T extends string>({ label, options, value, onChange }: { label: string; options: readonly { id: T; name: string }[]; value: T; onChange: (id: T) => void }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-2">
      <span className="mr-auto font-medium">{label}</span>
      {options.map(({ id, name }) => (
        <Button key={id} variant="outline" size="sm" aria-pressed={value === id} className={cn(value === id && "border-2 border-primary")} onClick={() => onChange(id)}>{name}</Button>
      ))}
    </div>
  );
}
