type GoogleId = {
  initialize: (options: { client_id: string; callback: (answer: { credential: string }) => void }) => void;
  renderButton: (parent: HTMLElement, options: { theme?: string; size?: string; text?: string; width?: number; locale?: string }) => void;
};
declare global { interface Window { google?: { accounts: { id: GoogleId } } } }

let loading: Promise<GoogleId> | null = null;

/** Google's own sign-in script. Downloaded only when someone opens the sign-in screen. */
function load(): Promise<GoogleId> {
  return (loading ??= new Promise<GoogleId>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client?hl=en";
    script.onload = () => (window.google ? resolve(window.google.accounts.id) : reject(new Error("Google's script did not start.")));
    script.onerror = () => { script.remove(); reject(new Error("Google could not be reached.")); };
    document.head.append(script);
  }).catch((e) => { loading = null; throw e; }));
}

/** Puts Google's button in `parent`. `onToken` gets the proof of who signed in. */
export async function showGoogleButton(parent: HTMLElement, clientId: string, isNew: boolean, onToken: (idToken: string) => void) {
  const google = await load();
  google.initialize({ client_id: clientId, callback: ({ credential }) => onToken(credential) });
  google.renderButton(parent, { theme: "outline", size: "large", text: "continue_with", locale: "en", width: Math.min(380, parent.parentElement?.clientWidth || 380) });
}
