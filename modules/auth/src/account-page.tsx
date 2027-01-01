import type { Session, User } from "@zention/core";
import { Button, PageRow, buttonVariants, cn } from "@zention/design";
import { useState, useSyncExternalStore } from "react";
import { User as Person } from "lucide-react";
import { Navigate, NavLink, useLocation } from "react-router";
import { Devices } from "./devices.tsx";

export type AuthSetup = { session: Session; clientId: string };

export const useUser = (session: Session) => useSyncExternalStore(session.subscribe, session.user);

export function AccountLink() {
  // The "You" screen says all of this itself.
  if (useLocation().pathname === "/you") return null;
  return <PageRow link={<NavLink to="/account" />} picture={<Person aria-hidden="true" />}>Account</PageRow>;
}

/**
 * The way in, at the end of the header, on a wide screen before the first page. The notes say when
 * there is none (data-no-pages), and this says someone is signed out (data-way-in).
 */
export function WayIn({ session }: { session: Session }) {
  if (useUser(session)) return <span data-signed-in hidden />;
  return (
    <div data-way-in className="order-last hidden gap-2 md:group-has-[[data-no-pages]]/app:flex">
      <NavLink to="/login" className={cn(buttonVariants({ variant: "outline" }))}>Log in</NavLink>
      <NavLink to="/signup" className={cn(buttonVariants())}>Sign up</NavLink>
    </div>
  );
}

/** Who is signed in and where, or the way in. */
export function AccountYou({ session }: { session: Session }) {
  const user = useUser(session);
  if (!user) return <div className="flex gap-2"><NavLink to="/login" className={cn(buttonVariants({ variant: "outline" }))}>Log in</NavLink><NavLink to="/signup" className={cn(buttonVariants())}>Sign up</NavLink></div>;
  return <><SignedIn session={session} user={user} /><div className="order-2"><Devices key={user.id} session={session} /></div></>;
}

export function AccountPage({ session }: { session: Session }) {
  const user = useUser(session);
  if (!user) return <Navigate to="/login" replace />;
  return <div className="h-full overflow-auto"><div className="mx-auto grid max-w-[42.5rem] gap-8 p-4 sm:px-6 md:pt-18"><h1 className="text-3xl md:text-2xl">Account</h1><SignedIn session={session} user={user} /><Devices key={user.id} session={session} /></div></div>;
}

function SignedIn({ session, user }: { session: Session; user: User }) {
  const [problem, setProblem] = useState<string | null>(null);
  const signOut = () => { setProblem(null); session.signOut().catch((e: Error) => setProblem(`You are still signed in. ${e.message}`)); };
  return (
    <section className="flex flex-wrap items-center gap-4">
      <span className="grid size-14 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground" aria-hidden="true"><Person className="size-6" /></span>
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
