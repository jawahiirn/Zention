import { queryOptions } from '@tanstack/react-query';
import { getAllWorkspaces, getWorkspaceConfigs, getWorkspaceInvitations, getWorkspaceMembers } from './network';

export const workspaceQueries = {
  list: () =>
    queryOptions({
      queryKey: ['workspace', 'list'] as const,
      queryFn: () => getAllWorkspaces(),
      staleTime: 60 * 1000,
    }),
  config: () =>
    queryOptions({
      queryKey: ['workspace', 'config'] as const,
      queryFn: () => getWorkspaceConfigs(),
      staleTime: Infinity,
    }),
  members: (workspaceId: string) =>
    queryOptions({
      queryKey: ['workspace', 'members', workspaceId] as const,
      queryFn: () => getWorkspaceMembers(workspaceId),
      staleTime: 60 * 1000,
    }),
  invitations: (workspaceId: string) =>
    queryOptions({
      queryKey: ['workspace', 'invitations', workspaceId] as const,
      queryFn: () => getWorkspaceInvitations(workspaceId),
      staleTime: 0,
      // Members get a 403, which a retry would not change.
      retry: false,
    }),
};
