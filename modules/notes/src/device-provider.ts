import type { UnifiedProvider } from "@platejs/yjs";
import { Awareness } from "y-protocols/awareness";
import type * as Y from "yjs";

/** Plate insists on a provider, but the core owns saving and syncing. This one has nothing to do. */
export function deviceProvider(document: Y.Doc): UnifiedProvider {
  const nothing = () => {};
  return { type: "device", document, awareness: new Awareness(document), isConnected: false, isSynced: true, connect: nothing, disconnect: nothing, destroy: nothing };
}
