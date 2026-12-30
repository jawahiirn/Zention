import type { Account, User } from "@zention/core";
import { Button, buttonVariants, cn } from "@zention/design";
import { useState, useSyncExternalStore } from "react";
import { Navigate, NavLink } from "react-router";
import { Devices } from "./devices.tsx";

export type AccountSetup = { account: Account; clientId: string };

export const useUser = (account: Account) => useSyncExternalStore(account.subscribe, account.user);

export function AccountLink({ account }: { account: Account }) {
  const user = useUser(account);
  if (user) return <NavLink to="/account" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>{user.name}</NavLink>;
  return <><NavLink to="/login" className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}>Log in</NavLink><NavLink to="/signup" className={cn(buttonVariants({ size: "sm" }))}>Sign up</NavLink></>;
}

export function AccountPage({ account }: { account: Account }) {
  const user = useUser(account);
  if (!user) return <Navigate to="/login" replace />;
  return <div className="mx-auto grid max-w-lg gap-8 p-6"><SignedIn account={account} user={user} /><Devices key={user.id} account={account} /></div>;
}

function SignedIn({ account, user }: { account: Account; user: User }) {
  const [problem, setProblem] = useState<string | null>(null);
  const signOut = () => { setProblem(null); account.signOut().catch((e: Error) => setProblem(`You are still signed in. ${e.message}`)); };
  return (
    <section className="grid justify-items-start gap-2">
      <h1 className="text-xl font-semibold">{user.name}</h1>
      <p className="text-muted-foreground">{user.email}</p>
      <Button variant="outline" onClick={signOut}>Sign out</Button>
      <p className="text-sm text-muted-foreground">Signs out this device only. Your notes stay on it.</p>
      {problem && <p role="alert" className="text-destructive">{problem}</p>}
    </section>
  );
}
