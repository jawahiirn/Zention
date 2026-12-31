import { createPlatePlugin } from "platejs/react";

export const IDEA = "notes.idea";

type Node = { type?: string; data?: Record<string, unknown>; children?: Node[]; text?: string };

/** A copy of the node in which no idea has an id, so each gets a new one. */
const withoutIds = (node: Node): Node => ({
  ...node,
  ...(node.type === IDEA && { data: { ...node.data, id: undefined } }),
  ...(node.children && { children: node.children.map(withoutIds) }),
});

/**
 * Gives every idea an id that stays with it. A pasted idea is another idea, so it gets a new one,
 * and so does the second half of an idea split in two.
 */
export const IdeaIdsPlugin = createPlatePlugin({ key: "notes.ideaIds" }).overrideEditor(({ editor, tf: { insertFragment, normalizeNode } }) => ({
  transforms: {
    insertFragment(fragment, options) {
      insertFragment((fragment as Node[]).map(withoutIds) as typeof fragment, options);
    },
    normalizeNode(entry, options) {
      const [node, path] = entry as [Node, number[]];
      if (node.type === IDEA) {
        const id = node.data?.id;
        // The first idea with an id keeps it.
        const taken = () => {
          const [first] = editor.api.nodes({ at: [], match: (n) => { const other = n as Node; return other.type === IDEA && other.data?.id === id; } });
          return first![1].join() !== path.join();
        };
        if (typeof id !== "string" || taken()) {
          editor.tf.setNodes({ data: { ...node.data, id: crypto.randomUUID() } }, { at: path });
          return;
        }
      }
      normalizeNode(entry, options);
    },
  },
}));
