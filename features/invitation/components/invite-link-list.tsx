'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { InviteLink } from '../invite-link';

export function InviteLinkList({ links }: { links: InviteLink[] }) {
  const [copiedUrl, setCopiedUrl] = React.useState<string>();

  const copy = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(url);
    } catch {
      toast.error('Could not copy. Select the link and copy it yourself.');
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-semibold text-foreground/80">Invite links</p>
      <p className="text-xs text-muted-foreground">
        No email is sent. Send each person their link. It works once, for 7 days, and is only shown now.
      </p>
      <ul className="flex max-h-48 flex-col gap-3 overflow-y-auto p-1">
        {links.map((link) => (
          <li key={link.url} className="flex flex-col gap-1">
            <span className="truncate text-sm">{link.email}</span>
            <div className="flex gap-2">
              <Input
                readOnly
                value={link.url}
                aria-label={`Invite link for ${link.email}`}
                onFocus={(e) => e.target.select()}
              />
              <Button type="button" variant="outline" onClick={() => copy(link.url)}>
                {copiedUrl === link.url ? 'Copied' : 'Copy'}
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
