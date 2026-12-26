'use client';

import { useQuery } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { Button } from '@/components/ui/button';
import { useCreateInviteLinkMutation, workspaceQueries } from '@/services/modules/workspace';
import { toInviteLink } from '../create-invite-links';
import type { InviteLink } from '../invite-link';

interface Props {
  workspaceId: string;
  /* People whose link is already on screen: a second link would break that one. */
  excludedEmails: string[];
  onNewLink: (link: InviteLink) => void;
}

/** Invitations not accepted yet, to replace a lost or expired link. Only owners and admins can list them. */
export function PendingInvitations({ workspaceId, excludedEmails, onNewLink }: Props) {
  const { data, error } = useQuery(workspaceQueries.invitations(workspaceId));
  const { mutate: createLink, isPending, variables } = useCreateInviteLinkMutation();

  if (error) {
    if (isAxiosError(error) && error.response?.status === 403) return null;
    return <p className="text-xs text-muted-foreground">Could not load pending invitations.</p>;
  }

  const invitations = data?.filter(
    (invitation) => invitation.status === 'pending' && !excludedEmails.includes(invitation.email)
  );
  if (!invitations?.length) return null;

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-semibold text-foreground/80">Pending invitations</p>
      <p className="text-xs text-muted-foreground">
        Lost or expired link? Create a new one. The old link stops working.
      </p>
      <ul className="flex max-h-40 flex-col gap-2 overflow-y-auto p-1">
        {invitations.map((invitation) => (
          <li key={invitation.id} className="flex items-center justify-between gap-2">
            <span className="truncate text-sm">{invitation.email}</span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-label={`New link for ${invitation.email}`}
              disabled={isPending}
              onClick={() =>
                createLink(
                  { workspaceId, invitationId: invitation.id },
                  { onSuccess: (created) => onNewLink(toInviteLink(workspaceId, created)) }
                )
              }
            >
              {isPending && variables?.invitationId === invitation.id ? 'Creating...' : 'New link'}
            </Button>
          </li>
        ))}
      </ul>
    </div>
  );
}
