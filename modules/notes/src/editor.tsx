import { BasicBlocksPlugin, BasicMarksPlugin } from "@platejs/basic-nodes/react";
import { YjsPlugin } from "@platejs/yjs/react";
import { Boundary, useBlocks, useDoc, type BlockDef, type OpenDoc } from "@zention/core";
import { Button } from "@zention/design";
import { Plate, PlateContent, PlateElement, createPlatePlugin, usePlateEditor, type PlateElementProps } from "platejs/react";
import { useEffect, useMemo, useState } from "react";
import { deviceProvider } from "./device-provider.ts";
import { IdeaIdsPlugin } from "./ideas.ts";

/** `onText` is told what the page says once it is open, and after every change. */
export function NoteEditor({ id, onText, start }: { id: string; onText?: (value: unknown[]) => void; start?: object[] }) {
  const doc = useDoc(id);
  const blocks = useBlocks();
  // A new set of blocks means a new editor. The text lives in the document, so nothing is lost.
  return doc ? <Editor key={blocks.map((b) => b.type).join()} doc={doc} blocks={blocks} onText={onText} start={start} /> : null;
}

/** Turns a block from any module into something this editor can show. */
export const toPlugin = (block: BlockDef) =>
  createPlatePlugin({
    key: block.type,
    node: {
      isElement: true,
      component: function BlockElement(props: PlateElementProps) {
        const { element, editor } = props;
        return (
          <PlateElement {...props}>
            <Boundary label={`The "${block.label}" block`}>
              <block.View data={(element.data as Record<string, unknown>) ?? {}} update={(data) => editor.tf.setNodes({ data: { ...(element.data as object), ...data } }, { at: editor.api.findPath(element) })}>
                {props.children}
              </block.View>
            </Boundary>
          </PlateElement>
        );
      },
    },
  });

export const createPlugins = (blocks: BlockDef[], doc: Pick<OpenDoc, "ydoc">) => [
  BasicBlocksPlugin,
  BasicMarksPlugin,
  ...blocks.map(toPlugin),
  IdeaIdsPlugin,
  YjsPlugin.configure({ options: { ydoc: doc.ydoc, providers: [deviceProvider(doc.ydoc)], cursors: null } }),
];

const TEXT = "min-h-[50vh] font-reading text-[1.0625rem] leading-7 outline-none [&_blockquote]:my-2 [&_blockquote]:border-l-3 [&_blockquote]:border-primary [&_blockquote]:pl-4 [&_h1]:mt-6 [&_h1]:text-2xl [&_h2]:mt-6.5 [&_h2]:mb-3.5 [&_h2]:text-xl [&_h3]:mt-4 [&_h3]:text-lg";

function Editor({ doc, blocks, onText, start }: { doc: OpenDoc; blocks: BlockDef[]; onText?: (value: unknown[]) => void; start?: object[] }) {
  const [ready, setReady] = useState(false);
  const plugins = useMemo(() => createPlugins(blocks, doc), [blocks, doc]);
  const editor = usePlateEditor({ plugins, skipInitialization: true }, [plugins]);

  // The editor must be on the page before it is connected. Otherwise text arriving from another
  // device in between is missed: it stays invisible, or crashes the editor on its next redraw.
  useEffect(() => {
    let current = true;
    // The core already connected the document, so Plate must not open its own connections.
    void editor.getApi(YjsPlugin).yjs.init({ id: doc.id, autoConnect: false }).then(() => { if (current) setReady(true); });
    return () => { current = false; editor.getApi(YjsPlugin).yjs.destroy(); setReady(false); };
  }, [editor, doc.id]);

  // A page started from a starter gets its first blocks once, and only while it is still empty.
  useEffect(() => {
    if (!ready) return;
    if (start && editor.api.string([]) === "" && editor.children.length < 2) editor.tf.insertNodes(structuredClone(start) as never, { at: [0] });
    onText?.(editor.children);
  }, [ready]);

  const insert = (type: string, data?: Record<string, unknown>) => {
    // Plate keeps paragraphs inside a quote. Bare text there gets rebuilt, which loses the cursor.
    const children = type === "blockquote" ? [{ type: "p", children: [{ text: "" }] }] : [{ text: "" }];
    editor.tf.insertNodes({ type, ...(data && { data }), children }, { select: true });
    editor.tf.focus();
  };
  return (
    <Plate editor={editor} onValueChange={({ value }) => { if (ready) onText?.(value); }}>
      <div className="my-2 -ml-3 flex flex-wrap" role="toolbar" aria-label="Insert" inert={!ready} onMouseDown={(e) => e.preventDefault() /* keep typing in the text */}>
        <Button variant="ghost" size="sm" onClick={() => insert("h2")}>Heading</Button>
        <Button variant="ghost" size="sm" onClick={() => insert("blockquote")}>Quote</Button>
        {blocks.map((b) => <Button key={b.type} variant="ghost" size="sm" onClick={() => insert(b.type, b.initial)}>{b.label}</Button>)}
      </div>
      <PlateContent readOnly={!ready} className={TEXT} aria-label="Note text" placeholder="Start writing" renderElement={(props) => <UnknownBlock {...(props as unknown as PlateElementProps)} />} />
    </Plate>
  );
}

const BUILT_IN = new Set(["p", "h1", "h2", "h3", "h4", "h5", "h6", "blockquote", "hr"]);

/** A block whose module is missing keeps its text and data, and says why it looks plain. */
export function UnknownBlock(props: PlateElementProps) {
  if (BUILT_IN.has(props.element.type)) return <PlateElement {...props} />;
  return (
    <PlateElement {...props} className="my-2 rounded-lg border border-dashed p-2">
      <small className="block text-muted-foreground" contentEditable={false}>This block needs a part of the app that is not available. It is kept as it is.</small>
      {props.children}
    </PlateElement>
  );
}
