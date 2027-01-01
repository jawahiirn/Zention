import { defineAction } from "@zention/core";
import { z } from "zod";

export const createNote = defineAction({
  name: "notes.create",
  description: "Create a page with a title",
  access: "write",
  input: z.object({ title: z.string().max(200).default(""), parentId: z.string().optional() }),
  async run({ collection }, { title, parentId }) {
    const id = crypto.randomUUID();
    await collection("items").write(id, { title, createdAt: Date.now(), deleted: false, ...(parentId && { parentId }) });
    return { id };
  },
});
