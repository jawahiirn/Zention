'use client';

import { AcceptInvite } from '@/features/invitation/components/accept-invite';
import { HeaderView } from '@/features/landing/components';

export default function InvitePage() {
  return (
    <div className="bg-zention-gray-200 dark:bg-background flex min-h-screen w-full flex-col items-center">
      <HeaderView />
      <div className="flex w-full flex-1 flex-col items-center justify-center p-6 sm:p-16">
        <AcceptInvite />
      </div>
    </div>
  );
}
