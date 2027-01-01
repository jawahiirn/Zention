import { Cover, Disc, type DiscState } from "@zention/design";

const IDEAS: [DiscState, string, string][] = [["two-thirds", "Doing", "Swap the plastic pots for clay"], ["third", "Shaping", "Grow basil from seed"]];

/** Beside the form on a wide screen: a few words, and a page as it looks in Zention. */
export const LoginPicture = () => (
  <aside className="hidden flex-[1.25] flex-col gap-10 overflow-hidden bg-primary pt-16 pl-16 text-primary-foreground md:flex">
    <div className="grid max-w-xl gap-3 pr-16">
      <p className="font-display text-4xl font-bold text-balance lg:text-5xl">Write it down, signal or not.</p>
      <p className="text-lg text-pretty">Zention opens and saves without a connection. Start a page on the train and it is still there when you get off.</p>
    </div>
    <div className="grid flex-1 content-start gap-3 rounded-tl-xl bg-background p-6 text-foreground shadow-float" aria-hidden="true">
      <Cover scene="balcony" growth={2} className="h-48 w-full rounded-lg" />
      <p className="font-display text-3xl font-bold">Balcony garden</p>
      <p>Tomatoes on the railing, herbs by the door.</p>
      {IDEAS.map(([state, stage, idea]) => (
        <p key={idea} className="flex items-center gap-3 rounded-lg bg-secondary px-3 py-2">
          <span className="flex w-24 shrink-0 items-center gap-2 text-sm font-medium text-primary"><Disc state={state} />{stage}</span>
          {idea}
        </p>
      ))}
    </div>
  </aside>
);
