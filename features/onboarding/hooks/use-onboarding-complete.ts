'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useCallback, useState } from 'react';
import { toast } from 'sonner';
import { getRandomColor } from '@/constants/colors';
import { createPendingInviteLinks } from '@/features/invitation/create-invite-links';
import type { InviteLink } from '@/features/invitation/invite-link';
import type { OnboardingValues } from '@/features/onboarding/types/request';
import { useCreateWorkspaceMutation } from '@/services/modules/workspace';

export function useOnboardingComplete() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { mutateAsync: createWorkspace } = useCreateWorkspaceMutation();
  // Covers the invite links too, so the form can't create a second workspace meanwhile.
  const [isPending, setIsPending] = useState(false);

  const complete = useCallback(
    async (data: OnboardingValues) => {
      const invitedEmails = data.inviteEmails ? data.inviteEmails.split(/[,\s]+/).filter(Boolean) : [];

      setIsPending(true);
      try {
        const workspace = await createWorkspace({
          name: data.spaceName,
          icon: '',
          iconColor: getRandomColor('CREATE_WORKSPACE'),
          invitedEmails,
        });

        queryClient.setQueryData(['workspace', 'list'], (old: unknown) => {
          const list = Array.isArray(old) ? old : [];
          return [...list, workspace];
        });

        let inviteLinks: InviteLink[] = [];
        if (invitedEmails.length > 0) {
          try {
            inviteLinks = await createPendingInviteLinks(workspace.id);
          } catch {
            // The workspace exists by now, so this must not fail the onboarding.
            toast.error('Your workspace was created, but its invite links could not be.');
          }
        }

        router.push(`/${workspace.id}/home`);
        return inviteLinks;
      } finally {
        setIsPending(false);
      }
    },
    [createWorkspace, queryClient, router]
  );

  return { complete, isPending };
}
