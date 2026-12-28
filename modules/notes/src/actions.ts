import { defineAction } from "@zention/core";
import { z } from "zod";

export const createNote = defineAction({
  name: "notes.create",
  description: "Create a note with a title",
  access: "write",
  input: z.object({ title: z.string().max(200).default("") }),
  async run({ collection }, { title }) {
    const id = crypto.randomUUID();
    await collection("items").write(id, { title, createdAt: Date.now(), deleted: false });
    return { id };
  },
});
