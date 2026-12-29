import { Unreachable, type Account } from "@zention/core";
import { Button } from "@zention/design";
import { useEffect, useRef, useState } from "react";
import { showGoogleButton } from "./google.ts";

/** A free server sleeps when unused, and takes about a minute to start. */
const GIVE_UP_AFTER_MS = 2 * 60_000;
const PAUSE_MS = 3_000;

type Step = { at: "button" } | { at: "waiting"; slow: boolean } | { at: "failed"; message: string };

export function SignIn({ account, clientId }: { account: Account; clientId: string }) {
  const button = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState<Step>({ at: "button" });

  useEffect(() => {
    if (step.at !== "button") return;
    let left = false;
    showGoogleButton(button.current!, clientId, (token) => void signIn(token))
      .catch((e: Error) => { if (!left) setStep({ at: "failed", message: `${e.message} Signing in needs a connection.` }); });
    return () => { left = true; };
  }, [step.at, clientId]);

  async function signIn(token: string) {
    const start = Date.now();
    setStep({ at: "waiting", slow: false });
    for (;;) {
      try { return await account.signIn(token); } catch (e) {
        if (!(e instanceof Unreachable) || Date.now() - start > GIVE_UP_AFTER_MS) return setStep({ at: "failed", message: e instanceof Error ? e.message : String(e) });
        setStep({ at: "waiting", slow: true });
        await new Promise((r) => setTimeout(r, PAUSE_MS));
      }
    }
  }

  return (
    <section className="grid gap-4">
      <h1 className="text-xl font-semibold">Sign in</h1>
      <p className="text-muted-foreground">Your notes stay on this device for now. Having them on all your devices comes later.</p>
      {step.at === "button" && <div ref={button} className="min-h-11" />}
      {step.at === "waiting" && <p role="alert">{step.slow ? "Starting the server. This can take a minute…" : "Signing in…"}</p>}
      {step.at === "failed" && <div role="alert" className="grid justify-items-start gap-2"><p className="text-destructive">{step.message}</p><Button variant="outline" onClick={() => setStep({ at: "button" })}>Try again</Button></div>}
    </section>
  );
}
