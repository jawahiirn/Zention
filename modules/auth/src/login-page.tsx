import { Cover, Disc } from "@zention/design";
import { Link, Navigate } from "react-router";
import { useUser, type AuthSetup } from "./account-page.tsx";
import { LoginPicture } from "./login-picture.tsx";
import { SignIn } from "./sign-in.tsx";

const link = "rounded-sm font-medium text-primary underline-offset-4 hover:bg-accent hover:underline active:bg-accent";

/** Both pages do the same: the first time someone continues with Google, their account is made. */
export function LoginPage({ session, clientId, isNew = false }: AuthSetup & { isNew?: boolean }) {
  if (useUser(session)) return <Navigate to="/" replace />;
  return (
    <main className="flex min-h-dvh flex-col bg-background md:flex-row">
      {/* A phone has the top of the picture above the form. */}
      <div className="bg-primary px-6 pt-8 text-primary-foreground md:hidden">
        <p className="font-display text-3xl font-bold text-balance">Write it down, signal or not.</p>
        <div className="mt-4 rounded-t-xl bg-background px-3 pt-3" aria-hidden="true"><Cover scene="balcony" growth={2} className="h-28 w-full rounded-t-lg" /></div>
      </div>
      <div className="grid flex-1 content-start justify-items-center p-6 md:place-items-center">
        <div className="grid w-full max-w-sm gap-6">
          <Link to="/" className="flex items-center gap-2 justify-self-start rounded-md py-1 pr-2 font-display text-xl font-bold hover:bg-accent active:bg-accent"><img src="/icon.svg" alt="" className="size-8 rounded-md" />Zention</Link>
          <div className="grid gap-2">
            <h1 className="text-4xl">{isNew ? "Create your account" : "Welcome back"}</h1>
            <p className="text-base text-muted-foreground">{isNew ? "Use your Google account. There is no new password to remember." : "Log in with your Google account."}</p>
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
