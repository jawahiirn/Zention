import type { Session } from "@zention/core";
import { Badge, Button } from "@zention/design";
import { Laptop, Smartphone } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { listDevices, signOutDevice, signOutOthers, type Device } from "./sessions.ts";

/** Where the person is signed in. Each device can be signed out without touching the others. */
export function Devices({ session }: { session: Session }) {
  const [devices, setDevices] = useState<Device[] | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  /** Does something, then shows the list as the server now has it. */
  const run = useCallback(async (work?: () => Promise<void>) => {
    setBusy(true);
    setProblem(null);
    try {
      await work?.();
    } catch (e) {
      setProblem(e instanceof Error ? e.message : String(e));
    }
    try {
      setDevices(await listDevices(session));
    } catch (e) {
      setProblem(e instanceof Error ? e.message : String(e));
    }
    setBusy(false);
  }, [session]);
  useEffect(() => void run(), [run]);

  return (
    <section className="grid gap-3">
      <h2 className="text-lg">Where you are signed in</h2>
      {!devices && !problem && <p className="text-muted-foreground">Loading…</p>}
      <ul className="divide-y border-b">
        {devices?.map((d) => (
          <li key={d.id} className="flex items-center gap-4 py-3">
            {/Android|iPhone/.test(d.device) ? <Smartphone className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" /> : <Laptop className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />}
            <div className="mr-auto">
              <p>{d.device} {d.current && <Badge variant="secondary">This device</Badge>}</p>
              <p className="text-xs text-muted-foreground">Last used {new Date(d.lastUsedAt).toLocaleString()}</p>
            </div>
            {!d.current && <Button variant="ghost" size="sm" className="text-primary" disabled={busy} aria-label={`Sign out ${d.device}`} onClick={() => void run(() => signOutDevice(session, d.id))}>Sign out</Button>}
          </li>
        ))}
      </ul>
      {devices && devices.length > 1 && <Button variant="outline" className="justify-self-start" disabled={busy} onClick={() => void run(() => signOutOthers(session))}>Sign out all other devices</Button>}
      {devices && devices.length > 1 && <p className="text-sm text-muted-foreground">A device you sign out stops within 10 minutes. What was written on it stays there.</p>}
      {problem && <div role="alert" className="grid justify-items-start gap-2"><p className="text-destructive">{problem}</p><Button variant="outline" size="sm" onClick={() => void run()}>Try again</Button></div>}
    </section>
  );
}
