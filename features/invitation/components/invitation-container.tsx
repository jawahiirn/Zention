'use client';

import { useParams } from 'next/navigation';
import * as React from 'react';
import { toast } from 'sonner';
import { useInviteByEmailMutation } from '@/services/modules/workspace';
import { toInviteLink } from '../create-invite-links';
import type { InviteLink } from '../invite-link';
import { InvitationView } from './invitation-view';
import { InviteLinkList } from './invite-link-list';
import { PendingInvitations } from './pending-invitations';
import type { Tag } from './tag-input';

interface Props {
  onOpenChange: () => void;
  initialLinks?: InviteLink[];
}

export const InvitationContainer = ({ onOpenChange, initialLinks = [] }: Props) => {
  const params = useParams<{ workspaceId: string }>();
  const workspaceId = params?.workspaceId;
  const { mutateAsync: invite } = useInviteByEmailMutation();

  const [tags, setTags] = React.useState<Tag[]>([]);
  const [links, setLinks] = React.useState<InviteLink[]>(initialLinks);
  const [isPending, setIsPending] = React.useState(false);

  // One link per person: a newer one replaces what was there.
  const addLinks = React.useCallback((added: InviteLink[]) => {
    setLinks((current) => [...current.filter((link) => !added.some((a) => a.email === link.email)), ...added]);
  }, []);

  const handleSendInvite = React.useCallback(
    async (tagsToSubmit: Tag[]) => {
      if (isPending) return;

      if (!workspaceId) {
        toast.error('Workspace ID not found.');
        return;
      }

      const validTags = tagsToSubmit.filter((t) => t.valid);
      const invalidTags = tagsToSubmit.filter((t) => !t.valid);

      if (validTags.length === 0) {
        if (tagsToSubmit.length > 0) {
          toast.error('Please enter at least one valid email.');
        } else {
          toast.error('No emails provided.');
        }
        return;
      }

      const emails = [...new Set(validTags.map((tag) => tag.email))];
      setIsPending(true);
      // Each token is shown only once, so one failure must not lose the others.
      // Failures are toasted by the query client.
      const results = await Promise.allSettled(emails.map((email) => invite({ workspaceId, data: { email } })));
      setIsPending(false);

      const created = results.flatMap((result) =>
        result.status === 'fulfilled' ? [toInviteLink(workspaceId, result.value)] : []
      );
      const failed = emails.filter((_, index) => results[index].status === 'rejected');

      addLinks(created);
      // Keep what did not go through, to fix or retry.
      setTags([...validTags.filter((tag) => failed.includes(tag.email)), ...invalidTags]);
    },
    [workspaceId, invite, isPending, addLinks]
  );

  return (
    <InvitationView
      tags={tags}
      onTagsChange={setTags}
      onSubmit={handleSendInvite}
      onCancel={onOpenChange}
      isPending={isPending}
      cancelLabel={links.length > 0 ? 'Done' : 'Cancel'}
    >
      {links.length > 0 && <InviteLinkList links={links} />}
      {workspaceId && (
        <PendingInvitations
          workspaceId={workspaceId}
          excludedEmails={links.map((link) => link.email)}
          onNewLink={(link) => addLinks([link])}
        />
      )}
    </InvitationView>
  );
};
