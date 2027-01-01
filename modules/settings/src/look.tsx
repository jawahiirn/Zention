import { Button, buttonVariants, FONTS, MODES, OWN_COLOUR, THEMES, cn, loadLook, saveLook, type Look } from "@zention/design";
import { Plus } from "lucide-react";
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
        <div className="grid grid-cols-4 gap-x-3 gap-y-4">
          {THEMES.map(({ id, name }) => (
            <button key={id} type="button" aria-pressed={look.theme === id} onClick={() => change({ theme: id })} className="cursor-pointer overflow-hidden rounded-lg bg-background text-left text-sm font-medium ring-1 ring-border aria-pressed:ring-2 aria-pressed:ring-primary max-md:bg-transparent max-md:ring-0">
              {/* A small picture of the app in that theme, whatever theme is on now. */}
              <svg data-theme={id} aria-hidden="true" className="block h-18 w-full max-md:rounded-lg">
                {/* Across in shares of the width, as a phone's picture is half as wide. */}
                <rect width="100%" height="100%" className="fill-sidebar" />
                <rect x="8" y="10" width="16" height="5" rx="2.5" className="fill-primary" />
                <path d="M8 24h12M8 33h14" strokeWidth="4" strokeLinecap="round" className="stroke-muted-foreground" />
                <rect x="33%" y="8" width="75%" height="100%" rx="8" className="fill-background" />
                <rect x="43%" y="19" width="40%" height="7" rx="3" className="fill-foreground" />
                <rect x="43%" y="33" width="50%" height="4" rx="2" className="fill-border" />
                <rect x="43%" y="48" width="30%" height="13" rx="4" className="fill-primary" />
              </svg>
              <span className="block px-2.5 py-2 max-md:px-1.5">{name}</span>
            </button>
          ))}
        </div>
        {/* The browser's own colour picker, behind a button that says what it is for. */}
        <label className={cn(buttonVariants({ variant: "outline" }), "mt-2 cursor-pointer justify-self-start focus-within:outline-2 max-md:justify-self-center max-md:border-0 max-md:bg-transparent max-md:shadow-none", look.theme === "own" && "border-2 border-primary")}>
          <Plus aria-hidden="true" />
          <input type="color" value={look.own ?? OWN_COLOUR} onChange={(e) => change({ theme: "own", own: e.target.value })} className="sr-only" />
          Make your own{look.theme === "own" && " (on)"}
        </label>
      </fieldset>
      <Choice label="Writing font" options={FONTS} value={look.font} onChange={(font) => change({ font })} />
    </section>
  );
}

function Choice<T extends string>({ label, options, value, onChange }: { label: string; options: readonly { id: T; name: string }[]; value: T; onChange: (id: T) => void }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-2 max-md:grid max-md:grid-cols-3">
      <span className="mr-auto font-medium max-md:col-span-3">{label}</span>
      {options.map(({ id, name }) => (
        <Button key={id} variant="outline" size="sm" aria-pressed={value === id} className={cn(value === id && "border-2 border-primary")} onClick={() => onChange(id)}>{name}</Button>
      ))}
    </div>
  );
}
