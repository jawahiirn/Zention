import type { Session, User } from "@zention/core";
import { Button, PageRow, buttonVariants, cn } from "@zention/design";
import { useState, useSyncExternalStore } from "react";
import { User as Person } from "lucide-react";
import { Navigate, NavLink, useLocation } from "react-router";
import { Devices } from "./devices.tsx";

export type AuthSetup = { session: Session; clientId: string };

export const useUser = (session: Session) => useSyncExternalStore(session.subscribe, session.user);

export function AccountLink({ session }: { session: Session }) {
  const user = useUser(session);
  // The "You" screen says all of this itself.
  if (useLocation().pathname === "/you") return null;
  if (user) return <PageRow link={<NavLink to="/account" />} picture={<Person aria-hidden="true" />}>Account</PageRow>;
  return <div className="flex gap-2"><NavLink to="/login" className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}>Log in</NavLink><NavLink to="/signup" className={cn(buttonVariants({ size: "sm" }))}>Sign up</NavLink></div>;
}

/** Who is signed in and where, or the way in. */
export function AccountYou({ session }: { session: Session }) {
  const user = useUser(session);
  if (!user) return <div className="flex gap-2"><NavLink to="/login" className={cn(buttonVariants({ variant: "outline" }))}>Log in</NavLink><NavLink to="/signup" className={cn(buttonVariants())}>Sign up</NavLink></div>;
  return <div className="grid gap-6"><SignedIn session={session} user={user} /><Devices key={user.id} session={session} /></div>;
}

export function AccountPage({ session }: { session: Session }) {
  const user = useUser(session);
  if (!user) return <Navigate to="/login" replace />;
  return <div className="h-full overflow-auto"><div className="mx-auto grid max-w-xl gap-8 p-4 sm:px-6"><h1 className="text-3xl">Account</h1><SignedIn session={session} user={user} /><Devices key={user.id} session={session} /></div></div>;
}

function SignedIn({ session, user }: { session: Session; user: User }) {
  const [problem, setProblem] = useState<string | null>(null);
  const signOut = () => { setProblem(null); session.signOut().catch((e: Error) => setProblem(`You are still signed in. ${e.message}`)); };
  return (
    <section className="flex flex-wrap items-center gap-4">
      <span className="grid size-14 shrink-0 place-items-center rounded-full bg-primary font-display text-xl font-bold text-primary-foreground" aria-hidden="true">{user.name.slice(0, 1).toUpperCase()}</span>
      <div className="min-w-0 flex-1 basis-40">
        <p className="truncate font-medium">{user.name}</p>
        <p className="truncate text-sm text-muted-foreground">{user.email}</p>
      </div>
      <Button variant="outline" onClick={signOut}>Sign out</Button>
      <p className="basis-full text-sm text-muted-foreground">Signs out this device only. Your notes stay on it.</p>
      {problem && <p role="alert" className="basis-full text-destructive">{problem}</p>}
    </section>
  );
}
