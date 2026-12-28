import type { BlockProps } from "@zention/core";

const STAGES = ["Spark", "Shaping", "Doing", "Done"];

/** A sample custom block: an idea with a stage you can move forward. */
export function IdeaBlock({ data, update, children }: BlockProps) {
  const stage = STAGES.includes(String(data.stage)) ? String(data.stage) : STAGES[0]!;
  return (
    <div className="idea">
      <button type="button" contentEditable={false} className="idea-stage" aria-label={`Stage: ${stage}. Move to the next stage`}
        onClick={() => update({ stage: STAGES[(STAGES.indexOf(stage) + 1) % STAGES.length] })}>
        {stage}
      </button>
      <div className="idea-text">{children}</div>
    </div>
  );
}
