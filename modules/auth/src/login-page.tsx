import { Button, Disc } from "@zention/design";
import { Link, Navigate } from "react-router";
import { useUser, type AuthSetup } from "./account-page.tsx";
import { LoginPicture } from "./login-picture.tsx";
import { SignIn } from "./sign-in.tsx";

const link = "rounded-sm font-medium text-primary underline-offset-4 hover:bg-accent hover:underline active:bg-accent";

/** Both pages do the same: the first time someone continues with Google, their account is made. */
export function LoginPage({ session, clientId, isNew = false }: AuthSetup & { isNew?: boolean }) {
  if (useUser(session)) return <Navigate to="/" replace />;
  return (
    <main className="flex min-h-dvh flex-col bg-background md:flex-row-reverse">
      <LoginPicture />
      <div className="flex flex-1 items-start justify-center px-6 py-6 md:flex-[1_1_30rem] md:items-center md:py-12">
        <div className="flex w-full max-w-95 flex-col gap-6">
          <Link to="/" className="flex items-center gap-2.5 self-start rounded-md pr-2 font-display text-xl font-bold hover:bg-accent active:bg-accent"><img src="/icon.svg" alt="" className="size-8 rounded-md" />Zention</Link>
          <div className="grid gap-2">
            <h1 className="text-4xl max-md:text-[1.75rem] max-md:leading-8">{isNew ? "Create your account" : "Welcome back"}</h1>
            <p className="text-base text-muted-foreground">{isNew ? "Use your Google account. There is no new password to remember." : "Log in with your Google account."}</p>
          </div>
          <div className="flex flex-col gap-2">
            <SignIn key={String(isNew)} session={session} clientId={clientId} isNew={isNew} />
            <Button asChild variant="ghost" className="h-12 w-full text-base text-primary hover:text-primary"><Link to="/">Continue without an account</Link></Button>
          </div>
          <p className="flex gap-2.5 text-xs text-muted-foreground"><Disc state="empty" />Either way, your notes stay on this device for now. Having them on all your devices comes later.</p>
          <p className="text-sm leading-11">{isNew ? "Already have an account? " : "New to Zention? "}<Link to={isNew ? "/login" : "/signup"} className={`${link} inline-block px-1 underline`}>{isNew ? "Log in" : "Sign up"}</Link></p>
        </div>
      </div>
    </main>
  );
}
