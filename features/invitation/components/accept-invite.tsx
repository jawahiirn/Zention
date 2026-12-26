'use client';

import { useQueryClient } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { getAuthToken, useAuthToken } from '@/hooks/use-auth-token';
import { useAcceptInvitationMutation, workspaceQueries } from '@/services/modules/workspace';
import {
  clearPendingInvite,
  getPendingInvite,
  INVITE_PATH,
  type InviteValues,
  parseInviteHash,
  savePendingInvite,
} from '../invite-link';

interface PageState {
  invite: InviteValues | null;
  isSignedIn: boolean;
}

export function AcceptInvite() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { removeToken } = useAuthToken();
  const { mutate: accept, isPending, isSuccess } = useAcceptInvitationMutation();
  const [state, setState] = React.useState<PageState>();

  React.useEffect(() => {
    const read = () => {
      const fromLink = parseInviteHash(window.location.hash);
      if (fromLink) {
        savePendingInvite(fromLink);
        // Keep the token out of the address bar and history.
        window.history.replaceState(null, '', INVITE_PATH);
      }
      React.startTransition(() => setState({ invite: getPendingInvite(), isSignedIn: !!getAuthToken() }));
    };

    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);

  if (!state) return <Loader2 className="size-8 animate-spin text-muted-foreground" />;

  const { invite, isSignedIn } = state;

  const handleAccept = (values: InviteValues) => {
    accept(values, {
      onSuccess: () => {
        clearPendingInvite();
        queryClient.removeQueries({ queryKey: workspaceQueries.list().queryKey });
        toast.success('You joined the workspace.');
        router.replace(`/${values.workspaceId}/home`);
      },
    });
  };

  const handleSwitchAccount = () => {
    removeToken();
    queryClient.clear();
    setState({ invite, isSignedIn: false });
  };

  const handleDismiss = () => {
    clearPendingInvite();
    router.replace(isSignedIn ? '/onboarding' : '/');
  };

  return (
    <Card className="w-full max-w-[440px] rounded-2xl p-5 sm:p-8">
      <CardContent className="flex flex-col gap-4 p-0 text-center">
        {!invite ? (
          <>
            <h1 className="text-2xl font-bold">Invite link not found</h1>
            <p className="text-muted-foreground">Open the full link you were sent, or ask for a new one.</p>
            <Button onClick={handleDismiss} className="h-12 rounded-xl">
              Continue
            </Button>
          </>
        ) : (
          <>
            <h1 className="text-2xl font-bold">You&apos;ve been invited</h1>
            {isSignedIn ? (
              <>
                <p className="text-muted-foreground">
                  Accept to join the workspace. The invitation only works for the email address it was made for.
                </p>
                <Button
                  onClick={() => handleAccept(invite)}
                  disabled={isPending || isSuccess}
                  className="h-12 rounded-xl"
                >
                  {isPending ? <Loader2 className="size-5 animate-spin" /> : null}
                  Accept invitation
                </Button>
                <Button
                  variant="outline"
                  onClick={handleSwitchAccount}
                  disabled={isPending}
                  className="h-12 rounded-xl"
                >
                  Use a different account
                </Button>
              </>
            ) : (
              <>
                <p className="text-muted-foreground">
                  Sign up or log in with the email address that was invited, then accept.
                </p>
                <Button asChild className="h-12 rounded-xl">
                  <Link href="/signup">Create an account</Link>
                </Button>
                <Button asChild variant="outline" className="h-12 rounded-xl">
                  <Link href="/">I already have an account</Link>
                </Button>
              </>
            )}
            <Button variant="ghost" onClick={handleDismiss} disabled={isPending}>
              Not now
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
}
