import * as React from "react"
import { cn } from "cn"

/*
 * The drawn scenes a page can have at its top. They come with the app, so they work offline.
 * A wide cover shows more of a scene and never a
 * bigger piece. A wide box cuts off the top, so everything that matters is drawn below y = 60.
 */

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
type Drawing = { growth: Growth }

/* The balcony's pots: where the rim is, half its width, the size of its leaves, and their two greens. */
const POTS: [x: number, top: number, half: number, leaf: number, pot: keyof typeof POT, greens: [string, string], fruit?: [number, number][]][] = [
  [-290, 184, 39, 50, "lake", ["fill-cover-pine", "fill-leaf"]],
  [-90, 196, 32, 39, "marigold", ["fill-leaf-moss", "fill-cover-moss"]],
  [150, 182, 39, 52, "brick", ["fill-leaf", "fill-cover-pine"], [[-32, -54], [22, -70], [40, -34], [-10, -28]]],
  [330, 198, 30, 31, "lake", ["fill-leaf-moss", "fill-cover-moss"]],
  [446, 192, 33, 42, "marigold", ["fill-cover-pine", "fill-leaf"]],
  [660, 178, 43, 58, "brick", ["fill-cover-moss", "fill-cover-pine"], [[-38, -58], [30, -74], [44, -32], [-12, -28]]],
  [880, 194, 32, 40, "lake", ["fill-cover-moss", "fill-leaf"]],
  [1080, 182, 40, 52, "marigold", ["fill-leaf", "fill-cover-pine"]],
]
const POT = { lake: ["fill-cover-lake", "fill-rim-lake"], brick: ["fill-cover-brick", "fill-rim-brick"], marigold: ["fill-marigold", "fill-rim-marigold"] }
/* Just planted, grown, ripe. */
const SIZE = [0.5, 0.78, 1]
const RAILS = Array.from({ length: 107 }, (_, i) => `M${-1190 + i * 30} 142v80`).join("")

/* Drawn far past both sides, so a wide cover shows more balcony. By day there is a sun, and at dusk a moon. */
const Balcony = ({ growth }: Drawing) => (
  <>
    <rect x="-1200" y="-600" width="3200" height="860" className="fill-scene-sky" />
    <circle cx="560" cy="86" r="46" className="fill-scene-sun" />
    <circle cx="560" cy="64" r="26" className="fill-scene-moon" />
    <path d="M-1200 128h810V74h100v54h150V96h80v32h150V84h110v44h70V62h96v66h120v-28h84v28h310V80h90v48h110V58h84v70h636v132H-1200Z" className="fill-scene-far" />
    <path d="M112 98h16v16h-16zM150 98h16v16h-16zM288 78h16v16h-16zM326 78h16v16h-16zM288 104h16v16h-16z" className="fill-scene-window" />
    <rect x="-1200" y="222" width="3200" height="38" className="fill-scene-ground" />
    <path d="M-1200 142h3200" strokeWidth="8" className="stroke-scene-rail" />
    <path d={RAILS} strokeWidth="3" className="stroke-scene-rail" />
    {POTS.map(([x, top, half, leaf, pot, greens, fruit]) => (
      <g key={x}>
        <g transform={`translate(${x} ${top}) scale(${SIZE[growth]})`}>
          {[-62, -34, -10, 16, 40, 66].map((angle, i) => {
            const ry = i % 2 ? leaf : leaf * 0.8
            return <ellipse key={angle} cy={-ry} rx={ry * 0.4} ry={ry} transform={`rotate(${angle})`} className={greens[i % 2]} />
          })}
          {growth === 2 && fruit?.map(([dx, dy]) => <circle key={dx} cx={dx} cy={dy} r="8" className="fill-fruit" />)}
        </g>
        <path d={`M${x - half} ${top}h${half * 2}L${x + half * 0.72} 244h${-half * 1.44}Z`} className={POT[pot][0]} />
        <rect x={x - half - 4} y={top - 4} width={half * 2 + 8} height="14" rx="3" className={POT[pot][1]} />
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
  // The balcony is drawn wide. The other scenes are 800 across and repeat to both sides.
  const wide = scene === "balcony"
  return (
    <svg data-slot="cover" data-scene={scene} data-growth={growth} viewBox={wide ? "0 0 800 260" : "0 60 800 200"} preserveAspectRatio="xMidYMax meet" aria-hidden="true" className={cn("block w-full", className)} {...props}>
      {wide ? <Drawing growth={growth} /> : [-800, 0, 800].map((x) => <g key={x} transform={`translate(${x} 0)`}><Drawing growth={growth} /></g>)}
    </svg>
  )
}

export { Cover }
