import { createInviteLink, getWorkspaceInvitations } from '@/services/modules/workspace';
import type { CreateInvitationResponse } from '@/services/types';
import { buildInviteLink, type InviteLink } from './invite-link';

export const toInviteLink = (workspaceId: string, invitation: CreateInvitationResponse): InviteLink => ({
  email: invitation.email,
  url: buildInviteLink({ workspaceId, invitationId: invitation.id, token: invitation.token }),
});

/**
 * New links for every pending invitation of a workspace. For invites sent while
 * creating it, which come back without a token. Any older link stops working.
 */
export const createPendingInviteLinks = async (workspaceId: string) => {
  const invitations = await getWorkspaceInvitations(workspaceId);
  return Promise.all(
    invitations
      .filter((invitation) => invitation.status === 'pending')
      .map(async (invitation) => toInviteLink(workspaceId, await createInviteLink(workspaceId, invitation.id)))
  );
};
