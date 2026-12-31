import { Dialog, DialogContent, DialogDescription, DialogTitle, ICONS, PageIcon, type Icon } from "@zention/design";

export function IconDialog({ current, open, onOpenChange, onChoose }: { current: Icon; open: boolean; onOpenChange: (open: boolean) => void; onChoose: (icon: Icon) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle>Change icon</DialogTitle>
        <DialogDescription>It stands beside the page's name in lists.</DialogDescription>
        <div className="grid grid-cols-3 gap-2">
          {ICONS.map(({ icon, name }) => (
            <button key={icon} type="button" aria-pressed={current === icon} onClick={() => { onChoose(icon); onOpenChange(false); }}
              className="grid cursor-pointer justify-items-center gap-1 rounded-lg border p-2 text-sm font-medium hover:bg-accent active:bg-accent aria-pressed:border-2 aria-pressed:border-primary">
              <PageIcon icon={icon} className="size-10 pointer-coarse:size-10" />
              {name}
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
