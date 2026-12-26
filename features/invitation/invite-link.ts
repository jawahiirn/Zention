import { z } from 'zod';

/**
 * Invite links and the invite waiting to be accepted. No framework code, so it
 * can move with the app.
 */
export const INVITE_PATH = '/invite';

const STORAGE_KEY = 'zention:pending-invite';

// The ids end up in an API path, so nothing that could change the path is let in.
const idSchema = z.string().regex(/^[\w-]+$/);

const inviteValuesSchema = z.object({
  workspaceId: idSchema,
  invitationId: idSchema,
  token: z.string().min(1).max(128),
});

export type InviteValues = z.infer<typeof inviteValuesSchema>;

export interface InviteLink {
  email: string;
  url: string;
}

/** The values sit after "#", which browsers never send to a server. */
export const buildInviteLink = (values: InviteValues) =>
  `${window.location.origin}${INVITE_PATH}#${new URLSearchParams(values)}`;

export const parseInviteHash = (hash: string): InviteValues | null => {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  return inviteValuesSchema.safeParse(Object.fromEntries(params)).data ?? null;
};

/** Kept for this tab only, so it survives the trip through sign-up and login. */
export const savePendingInvite = (values: InviteValues) => {
  sessionStorage.setItem(STORAGE_KEY, new URLSearchParams(values).toString());
};

export const getPendingInvite = () => parseInviteHash(sessionStorage.getItem(STORAGE_KEY) ?? '');

export const clearPendingInvite = () => sessionStorage.removeItem(STORAGE_KEY);
