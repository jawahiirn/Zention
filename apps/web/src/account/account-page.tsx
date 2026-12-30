import type { Account, User } from "@zention/core";
import { Button, buttonVariants, cn } from "@zention/design";
import { useState, useSyncExternalStore } from "react";
import { NavLink } from "react-router";
import { Devices } from "./devices.tsx";
import { SignIn } from "./sign-in.tsx";

export type AccountSetup = { account: Account; clientId: string };

const useUser = (account: Account) => useSyncExternalStore(account.subscribe, account.user);

export function AccountLink({ account }: { account: Account }) {
  const user = useUser(account);
  return <NavLink to="/account" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>{user ? user.name : "Sign in"}</NavLink>;
}

export function AccountPage({ account, clientId }: AccountSetup) {
  const user = useUser(account);
  return <div className="mx-auto grid max-w-lg gap-8 p-6">{user ? <><SignedIn account={account} user={user} /><Devices key={user.id} account={account} /></> : <SignIn account={account} clientId={clientId} />}</div>;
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
