import { BasicBlocksPlugin, BasicMarksPlugin } from "@platejs/basic-nodes/react";
import { YjsPlugin } from "@platejs/yjs/react";
import { Boundary, useBlocks, useDoc, type BlockDef, type OpenDoc } from "@zention/core";
import { Button } from "@zention/design";
import { Plate, PlateContent, PlateElement, createPlatePlugin, usePlateEditor, type PlateElementProps } from "platejs/react";
import { useEffect, useMemo, useState } from "react";
import { deviceProvider } from "./device-provider.ts";

export function NoteEditor({ id }: { id: string }) {
  const doc = useDoc(id);
  const blocks = useBlocks();
  // A new set of blocks means a new editor. The text lives in the document, so nothing is lost.
  return doc ? <Editor key={blocks.map((b) => b.type).join()} doc={doc} blocks={blocks} /> : null;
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
  YjsPlugin.configure({ options: { ydoc: doc.ydoc, providers: [deviceProvider(doc.ydoc)], cursors: null } }),
];

function Editor({ doc, blocks }: { doc: OpenDoc; blocks: BlockDef[] }) {
  const [ready, setReady] = useState(false);
  const plugins = useMemo(() => createPlugins(blocks, doc), [blocks, doc]);
  const editor = usePlateEditor({ plugins, skipInitialization: true }, [plugins]);

  useEffect(() => {
    let current = true;
    // The core already connected the document, so Plate must not open its own connections.
    void editor.getApi(YjsPlugin).yjs.init({ id: doc.id, autoConnect: false }).then(() => { if (current) setReady(true); });
    return () => { current = false; editor.getApi(YjsPlugin).yjs.destroy(); setReady(false); };
  }, [editor, doc.id]);

  if (!ready) return null;
  const insert = (type: string, data?: Record<string, unknown>) => {
    editor.tf.insertNodes({ type, ...(data && { data }), children: [{ text: "" }] }, { select: true });
    editor.tf.focus();
  };
  return (
    <Plate editor={editor}>
      <div className="note-tools" role="toolbar" aria-label="Insert" onMouseDown={(e) => e.preventDefault() /* keep typing in the text */}>
        <Button kind="quiet" onClick={() => insert("h2")}>Heading</Button>
        <Button kind="quiet" onClick={() => insert("blockquote")}>Quote</Button>
        {blocks.map((b) => <Button key={b.type} kind="quiet" onClick={() => insert(b.type, b.initial)}>{b.label}</Button>)}
      </div>
      <PlateContent className="note-text" aria-label="Note text" placeholder="Start writing" renderElement={(props) => <UnknownBlock {...(props as unknown as PlateElementProps)} />} />
    </Plate>
  );
}

const BUILT_IN = new Set(["p", "h1", "h2", "h3", "h4", "h5", "h6", "blockquote", "hr"]);

/** A block whose module is missing keeps its text and data, and says why it looks plain. */
export function UnknownBlock(props: PlateElementProps) {
  if (BUILT_IN.has(props.element.type)) return <PlateElement {...props} />;
  return (
    <PlateElement {...props} className="unknown-block">
      <small contentEditable={false}>This block needs a part of the app that is not available. It is kept as it is.</small>
      {props.children}
    </PlateElement>
  );
}
