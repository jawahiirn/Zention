import { Disc } from "@zention/design";
import { Link, Navigate } from "react-router";
import { useUser, type AuthSetup } from "./account-page.tsx";
import { LoginPicture } from "./login-picture.tsx";
import { SignIn } from "./sign-in.tsx";

const link = "rounded-sm font-medium text-primary underline-offset-4 hover:bg-accent hover:underline active:bg-accent";

/** Both pages do the same: the first time someone continues with Google, their account is made. */
export function LoginPage({ session, clientId, isNew = false }: AuthSetup & { isNew?: boolean }) {
  if (useUser(session)) return <Navigate to="/" replace />;
  return (
    <main className="flex min-h-dvh bg-background">
      <div className="grid flex-1 place-items-center p-6">
        <div className="grid w-full max-w-sm gap-6">
          <Link to="/" className="flex items-center gap-2 justify-self-start rounded-md py-1 pr-2 font-display text-xl font-bold hover:bg-accent active:bg-accent"><img src="/icon.svg" alt="" className="size-8 rounded-md" />Zention</Link>
          <div className="grid gap-2">
            <h1 className="text-4xl">{isNew ? "Create your account" : "Welcome back"}</h1>
            <p className="text-base text-muted-foreground">{isNew ? "Use your Google account. There is no new password to remember." : "Log in with the Google account you signed up with."}</p>
          </div>
          <div className="grid justify-items-center gap-2">
            <SignIn key={String(isNew)} session={session} clientId={clientId} isNew={isNew} />
            <p className="text-sm"><Link to="/" className={link}>Continue without an account</Link></p>
          </div>
          <p className="flex gap-3 text-sm text-muted-foreground"><Disc state="empty" />Either way, your notes stay on this device for now. Having them on all your devices comes later.</p>
          {isNew ? <p className="text-sm">Already have an account? <Link to="/login" className={link}>Log in</Link></p> : <p className="text-sm">New to Zention? <Link to="/signup" className={link}>Sign up</Link></p>}
        </div>
      </div>
      <LoginPicture />
    </main>
  );
}
