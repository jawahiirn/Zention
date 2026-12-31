import { Link, Navigate } from "react-router";
import { useUser, type AuthSetup } from "./account-page.tsx";
import { SignIn } from "./sign-in.tsx";

const link = "rounded-sm font-medium text-primary underline-offset-4 hover:bg-accent hover:underline active:bg-accent";

/** Both pages do the same: the first time someone continues with Google, their account is made. */
export function LoginPage({ session, clientId, isNew = false }: AuthSetup & { isNew?: boolean }) {
  if (useUser(session)) return <Navigate to="/" replace />;
  return (
    <main className="grid min-h-dvh place-items-center bg-muted p-4">
      <div className="grid w-full max-w-sm justify-items-center gap-6 rounded-lg border bg-card p-8 text-center text-card-foreground">
        <Link to="/" className="flex items-center gap-2 rounded-md px-2 py-1 text-lg font-semibold hover:bg-accent active:bg-accent"><img src="/icon.svg" alt="" className="size-8 rounded-md" />Zention</Link>
        <div className="grid gap-2">
          <h1 className="text-2xl">{isNew ? "Create your account" : "Welcome back"}</h1>
          <p className="text-muted-foreground">{isNew ? "Use your Google account. There is no new password to remember." : "Log in with the Google account you signed up with."}</p>
        </div>
        <SignIn key={String(isNew)} session={session} clientId={clientId} isNew={isNew} />
        <p className="text-sm text-muted-foreground">Your notes stay on this device for now. Having them on all your devices comes later.</p>
        <div className="grid gap-2 border-t pt-4 text-sm">
          {isNew ? <p>Already have an account? <Link to="/login" className={link}>Log in</Link></p> : <p>New to Zention? <Link to="/signup" className={link}>Sign up</Link></p>}
          <p><Link to="/" className={link}>Continue without an account</Link></p>
        </div>
      </div>
    </main>
  );
}
