import * as React from "react"
import { cn } from "cn"

/*
 * The drawn scenes a page can have at its top. They come with the app, so they work offline.
 * A scene is 800 wide and repeats to both sides, so that a wide cover shows more of it and never a
 * bigger piece. A wide box cuts off the top, so everything that matters is drawn below y = 60.
 */

const POTS = [
  { x: 80, pot: "fill-cover-brick" },
  { x: 240, pot: "fill-cover-lake" },
  { x: 400, pot: "fill-marigold" },
  { x: 560, pot: "fill-cover-brick" },
  { x: 720, pot: "fill-cover-plum" },
]

/* Leaves fanning up from a pot, whose rim is at y = 180. */
function Plant({ x, size }: { x: number; size: number }) {
  return (
    <g transform={`translate(${x} 180) scale(${size})`}>
      {[-55, -20, 15, 50].map((angle, i) => (
        <ellipse key={angle} cx="0" cy="-30" rx="11" ry="32" transform={`rotate(${angle})`} className={i % 2 ? "fill-cover-pine" : "fill-cover-moss"} />
      ))}
    </g>
  )
}

/* How far a scene has grown: just planted, grown, or ripe. */
export type Growth = 0 | 1 | 2

/* `beside` is a repeat to one side: there is only one sun. */
type Drawing = { growth: Growth; beside?: boolean }

const Balcony = ({ growth, beside }: Drawing) => (
  <>
    <rect y="-300" width="800" height="560" className="fill-scene-sky" />
    {!beside && <circle cx="590" cy="98" r="26" className="fill-marigold" />}
    <path d="M0 140V96h90v30h80V78h70v62h120v-36h90v36h110V88h80v34h60V70h100v70Z" className="fill-scene-far" />
    <rect y="232" width="800" height="28" className="fill-scene-ground" />
    <path d="M0 150h800" strokeWidth="8" className="stroke-scene-wood" />
    <path d={Array.from({ length: 25 }, (_, i) => `M${16 + i * 32} 150v82`).join("")} strokeWidth="4" className="stroke-scene-wood" />
    {POTS.map(({ x, pot }) => (
      <g key={x}>
        <Plant x={x} size={growth ? 1 : 0.4} />
        {growth === 2 && [[-18, 134], [14, 120], [20, 152]].map(([dx, y]) => <circle key={y} cx={x + dx!} cy={y} r="8" className="fill-cover-brick" />)}
        <path d={`M${x - 30} 184h60l-8 50h-44Z`} className={pot} />
        <rect x={x - 34} y="178" width="68" height="12" rx="3" className={pot} />
      </g>
    ))}
  </>
)

const BOOKS: [x: number, height: number, width: number, colour: string][] = [
  [70, 70, 22, "fill-cover-brick"], [96, 58, 18, "fill-cover-lake"], [118, 76, 26, "fill-cover-pine"], [148, 62, 16, "fill-marigold"],
  [360, 66, 24, "fill-cover-plum"], [388, 74, 18, "fill-cover-moss"], [410, 54, 28, "fill-cover-lake"], [640, 72, 20, "fill-cover-brick"], [664, 64, 26, "fill-cover-pine"],
]

const Shelf = ({ growth }: Drawing) => (
  <>
    <rect y="-300" width="800" height="560" className="fill-scene-wall" />
    {[146, 232].map((y) => <rect key={y} y={y} width="800" height="10" className="fill-scene-wood" />)}
    {BOOKS.slice(0, growth ? undefined : 3).map(([x, height, width, colour]) => <rect key={x} x={x} y={146 - height} width={width} height={height} rx="2" className={colour} />)}
    {BOOKS.slice(0, growth ? undefined : 3).map(([x, height, width, colour]) => <rect key={x} x={730 - x} y={232 - height} width={width} height={height} rx="2" className={colour} />)}
    {growth === 2 && <circle cx="264" cy="112" r="44" className="fill-marigold opacity-30" />}
    <path d="M230 146l14-44h40l14 44Z" className="fill-marigold" />
    <circle cx="530" cy="122" r="24" className="fill-cover-lake" />
    <g transform="translate(0 18)">
      <Plant x={250} size={growth ? 0.8 : 0.4} />
      {growth === 2 && [[228, 130], [252, 120], [274, 134]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="6" className="fill-marigold" />)}
      <path d="M226 180h48l-6 34h-36Z" className="fill-cover-brick" />
    </g>
  </>
)

const Window = ({ growth }: Drawing) => (
  <>
    <rect y="-300" width="800" height="560" className="fill-scene-wall" />
    <rect x="130" y="72" width="540" height="156" rx="28" className="fill-scene-sky" />
    <circle cx="540" cy={growth ? 112 : 168} r="22" className="fill-marigold" />
    <path d="M130 176q110-60 230-8t200-18q60-18 110 8v42q0 28-28 28H158q-28 0-28-28Z" className="fill-scene-far" />
    <path d="M130 198q140-34 270 0t270-6v8q0 28-28 28H158q-28 0-28-28Z" className="fill-cover-moss" />
    {growth === 2 && [220, 300, 610].map((x) => (
      <g key={x}>
        <path d={`M${x} 196v-24`} strokeWidth="6" className="stroke-scene-wood" />
        <circle cx={x} cy="162" r="22" className="fill-cover-pine" />
        <circle cx={x - 7} cy="156" r="5" className="fill-cover-foreground" />
        <circle cx={x + 8} cy="168" r="5" className="fill-cover-foreground" />
      </g>
    ))}
    <rect x="130" y="72" width="540" height="156" rx="28" fill="none" strokeWidth="12" className="stroke-scene-wood" />
    <path d="M400 72v156" strokeWidth="8" className="stroke-scene-wood" />
    <rect x="100" y="228" width="600" height="14" rx="4" className="fill-scene-wood" />
    <path d="M190 198h38v22q0 8-8 8h-22q-8 0-8-8Z" className="fill-cover-brick" />
  </>
)

const DRAWINGS = { balcony: Balcony, shelf: Shelf, window: Window }

export type Scene = keyof typeof DRAWINGS
export const SCENES: { scene: Scene; name: string }[] = [
  { scene: "balcony", name: "Balcony" },
  { scene: "shelf", name: "Shelf" },
  { scene: "window", name: "Train window" },
]

/** The scene of that name, or nothing for a name this version of the app does not have. */
export const sceneOf = (value: unknown): Scene | undefined => SCENES.find((s) => s.scene === value)?.scene

/* It fills the box it is given, keeping the bottom of the drawing in view. Screen readers skip it. */
function Cover({ scene, growth = 1, className, ...props }: React.ComponentProps<"svg"> & { scene: Scene; growth?: Growth }) {
  const Drawing = DRAWINGS[scene]
  return (
    <svg data-slot="cover" data-scene={scene} data-growth={growth} viewBox="0 60 800 200" preserveAspectRatio="xMidYMax meet" aria-hidden="true" className={cn("block w-full", className)} {...props}>
      {[-800, 0, 800].map((x) => <g key={x} transform={`translate(${x} 0)`}><Drawing growth={growth} beside={x !== 0} /></g>)}
    </svg>
  )
}

export { Cover }
