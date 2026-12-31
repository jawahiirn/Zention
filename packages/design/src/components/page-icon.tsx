import { cn } from "cn"

/** The small drawings that stand beside a page's name, as in the drawn screens. */
const DRAWINGS = {
  plant: <><rect width="40" height="40" className="fill-scene-sky" /><g className="fill-cover-pine"><ellipse cx="20" cy="16.5" rx="3.4" ry="8.5" transform="rotate(-40 20 25)" /><ellipse cx="20" cy="16.5" rx="3.4" ry="8.5" transform="rotate(40 20 25)" /><ellipse cx="20" cy="15" rx="4" ry="10" /></g><path d="M12 24h16l-2.5 11h-11z" className="fill-cover-brick" /></>,
  drop: <><rect width="40" height="40" className="fill-cover-lake" /><path d="M20 7c5 7 8 10.5 8 15a8 8 0 0 1-16 0c0-4.5 3-8 8-15z" className="fill-cover-foreground" /></>,
  books: <><rect width="40" height="40" className="fill-scene-ground" /><rect x="8" y="10" width="7" height="22" className="fill-cover-pine" /><rect x="15" y="14" width="6" height="18" className="fill-cover-brick" /><rect x="21" y="8" width="5" height="24" className="fill-cover-lake" /><path d="m27 12 5-1.5 5 20.5-5 1.5z" className="fill-marigold" /><rect y="32" width="40" height="8" className="fill-scene-wood" /></>,
  picture: <><rect width="40" height="40" className="fill-cover-brick" /><rect x="7" y="8" width="26" height="22" rx="4" className="fill-cover-foreground" /><path d="M7 25l8-8 6 6 5-4 7 6v1a4 4 0 0 1-4 4H11a4 4 0 0 1-4-4z" className="fill-cover-pine" /><circle cx="26" cy="14" r="2.5" className="fill-marigold" /></>,
  packet: <><rect width="40" height="40" className="fill-marigold" /><rect x="11" y="7" width="18" height="26" rx="2" className="fill-cover-foreground" /><rect x="11" y="7" width="18" height="6" className="fill-scene-ground" /><ellipse cx="20" cy="23" rx="4" ry="6" className="fill-cover-moss" /></>,
  shelves: <><rect width="40" height="40" className="fill-scene-wall" /><rect x="6" y="18" width="28" height="3" className="fill-scene-wood" /><rect x="6" y="32" width="28" height="3" className="fill-scene-wood" /><rect x="9" y="9" width="7" height="9" className="fill-cover-lake" /><rect x="20" y="11" width="10" height="7" className="fill-cover-brick" /><rect x="11" y="24" width="12" height="8" className="fill-cover-pine" /><circle cx="29" cy="28" r="4" className="fill-marigold" /></>,
}

type Icon = keyof typeof DRAWINGS
const ICONS: { icon: Icon; name: string }[] = [
  { icon: "plant", name: "Plant" }, { icon: "drop", name: "Drop" }, { icon: "books", name: "Books" },
  { icon: "picture", name: "Picture" }, { icon: "packet", name: "Seed packet" }, { icon: "shelves", name: "Shelves" },
]

/** The icon saved on a page, or else one that follows from the page's id, so every page has one and keeps it. */
function iconOf(page: { id: string; icon?: string | null }): Icon {
  const saved = ICONS.find((i) => i.icon === page.icon)
  return saved ? saved.icon : ICONS[[...page.id].reduce((total, letter) => total + letter.charCodeAt(0), 0) % ICONS.length]!.icon
}

function PageIcon({ icon, className }: { icon: Icon; className?: string }) {
  return (
    <svg data-slot="page-icon" data-icon={icon} viewBox="0 0 40 40" aria-hidden="true" className={cn("size-5 shrink-0 rounded-sm pointer-coarse:size-8", className)}>
      {DRAWINGS[icon]}
    </svg>
  )
}

export { PageIcon, ICONS, iconOf, type Icon }
