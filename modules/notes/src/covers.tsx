import { Cover, Dialog, DialogContent, DialogDescription, DialogTitle, SCENES, sceneOf, type Growth, type Scene } from "@zention/design";
import { stageOf } from "./stages.tsx";

/**
 * The scene at the top of a page: the one chosen, or else one that follows from the page's id, so
 * every page has a picture and keeps it. `"none"` is a page whose cover was taken off.
 */
export function coverOf(page: { id: string; cover?: string | null }): Scene | undefined {
  if (page.cover === "none") return undefined;
  const sum = [...page.id].reduce((total, letter) => total + letter.charCodeAt(0), 0);
  return sceneOf(page.cover) ?? SCENES[sum % SCENES.length]!.scene;
}

/** A small piece of a page's cover, for lists. A page without a cover keeps the space empty. */
export function CoverPiece({ page }: { page: { id: string; cover?: string | null } }) {
  const scene = coverOf(page);
  return scene ? <Cover scene={scene} className="size-5 shrink-0 rounded-sm pointer-coarse:size-8" /> : <span className="size-5 shrink-0 pointer-coarse:size-8" />;
}

/**
 * How far the cover has grown: just planted while every idea on the page is a spark, ripe when all are
 * done, and grown in between or with no ideas at all.
 */
export function growthOf(stages: unknown[]): Growth {
  if (stages.length && stages.every((s) => stageOf(s) === "Spark")) return 0;
  return stages.length && stages.every((s) => stageOf(s) === "Done") ? 2 : 1;
}

export function CoverDialog({ current, open, onOpenChange, onChoose }: { current: Scene | undefined; open: boolean; onOpenChange: (open: boolean) => void; onChoose: (cover: Scene | "none") => void }) {
  const choose = (cover: Scene | "none") => { onChoose(cover); onOpenChange(false); };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle>Change cover</DialogTitle>
        <DialogDescription>The drawings come with the app, so they work offline.</DialogDescription>
        <div className="grid grid-cols-2 gap-2">
          {SCENES.map(({ scene, name }) => (
            <button key={scene} type="button" aria-pressed={current === scene} onClick={() => choose(scene)}
              className="cursor-pointer rounded-lg border p-1 text-sm font-medium hover:bg-accent active:bg-accent aria-pressed:border-primary aria-pressed:border-2">
              <Cover scene={scene} className="h-20 rounded-md" />
              {name}
            </button>
          ))}
          <button type="button" aria-pressed={!current} onClick={() => choose("none")}
            className="cursor-pointer rounded-lg border p-1 text-sm font-medium hover:bg-accent active:bg-accent aria-pressed:border-primary aria-pressed:border-2">
            No cover
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
