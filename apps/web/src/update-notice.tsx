import { Button } from "@zention/design";
import { useEffect, useState } from "react";

type Register = (options: {
  immediate: boolean;
  onNeedRefresh: () => void;
  onRegisteredSW: (url: string, registration?: ServiceWorkerRegistration) => void;
}) => (reload?: boolean) => Promise<void>;

/**
 * A new version waits until every tab of the old one is closed, so it has to be offered.
 * An app left open would not look for one by itself, so it looks every hour.
 */
export function UpdateNotice({ register }: { register: Register }) {
  const [update, setUpdate] = useState<(() => void) | null>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    const apply = register({
      immediate: true,
      onNeedRefresh: () => setUpdate(() => () => void apply(true)),
      onRegisteredSW: (_, registration) => {
        clearInterval(timer);
        // Offline, the look fails; the next one will do.
        if (registration) timer = setInterval(() => void registration.update().catch(() => {}), 60 * 60 * 1000);
      },
    });
    return () => clearInterval(timer);
  }, [register]);
  return (
    <div aria-live="polite">
      {update && (
        <div className="fixed inset-x-4 top-3 z-50 mx-auto flex max-w-95 items-center gap-3 rounded-lg border bg-popover py-2 pr-2 pl-4 text-sm font-medium text-popover-foreground shadow-float">
          <span className="flex-1">A new version is ready.</span>
          <Button size="sm" onClick={update}>Reload</Button>
        </div>
      )}
    </div>
  );
}
