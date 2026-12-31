import type { Session, User } from "@zention/core";
import { Button, buttonVariants, cn } from "@zention/design";
import { useState, useSyncExternalStore } from "react";
import { Navigate, NavLink } from "react-router";
import { Devices } from "./devices.tsx";

export type AuthSetup = { session: Session; clientId: string };

export const useUser = (session: Session) => useSyncExternalStore(session.subscribe, session.user);

export function AccountLink({ session }: { session: Session }) {
  const user = useUser(session);
  if (user) return <NavLink to="/account" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>{user.name}</NavLink>;
  return <><NavLink to="/login" className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}>Log in</NavLink><NavLink to="/signup" className={cn(buttonVariants({ size: "sm" }))}>Sign up</NavLink></>;
}

export function AccountPage({ session }: { session: Session }) {
  const user = useUser(session);
  if (!user) return <Navigate to="/login" replace />;
  return <div className="mx-auto grid max-w-lg gap-8 p-6"><SignedIn session={session} user={user} /><Devices key={user.id} session={session} /></div>;
}

function SignedIn({ session, user }: { session: Session; user: User }) {
  const [problem, setProblem] = useState<string | null>(null);
  const signOut = () => { setProblem(null); session.signOut().catch((e: Error) => setProblem(`You are still signed in. ${e.message}`)); };
  return (
    <section className="grid justify-items-start gap-2">
      <h1 className="text-2xl">{user.name}</h1>
      <p className="text-muted-foreground">{user.email}</p>
      <Button variant="outline" onClick={signOut}>Sign out</Button>
      <p className="text-sm text-muted-foreground">Signs out this device only. Your notes stay on it.</p>
      {problem && <p role="alert" className="text-destructive">{problem}</p>}
    </section>
  );
}
