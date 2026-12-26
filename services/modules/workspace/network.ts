import { axiosRequest } from '@/lib/api-client';
import {
  configSchema,
  createInvitationResponseSchema,
  createWorkspaceResponseSchema,
  getAllWorkspacesSchema,
  workspaceInvitationsResponseSchema,
  workspaceMembersResponseSchema,
} from '@/services/schemas';
import type {
  AcceptInvitationRequest,
  ConfigList,
  CreateInvitationResponse,
  CreateWorkspaceRequest,
  CreateWorkspaceResponse,
  InviteByEmailRequest,
  WorkspaceInvitationList,
  WorkspaceList,
  WorkspaceMemberList,
} from '@/services/types';

const createWorkspace = async (data: CreateWorkspaceRequest): Promise<CreateWorkspaceResponse> => {
  const result = await axiosRequest<CreateWorkspaceResponse>({
    url: '/workspaces',
    method: 'POST',
    data,
  });
  return createWorkspaceResponseSchema.parse(result);
};

const getAllWorkspaces = async (serverToken?: string): Promise<WorkspaceList> => {
  const headers: Record<string, string> = {};
  if (serverToken) headers.Authorization = `Bearer ${serverToken}`;

  const result = await axiosRequest<WorkspaceList>({
    url: '/workspaces',
    method: 'GET',
    headers,
  });
  return getAllWorkspacesSchema.parse(result);
};

const getWorkspaceConfigs = async (): Promise<ConfigList> => {
  const result = await axiosRequest({
    url: '/config',
    method: 'GET',
  });
  return configSchema.parse(result);
};

const getWorkspaceMembers = async (workspaceId: string): Promise<WorkspaceMemberList> => {
  const result = await axiosRequest<WorkspaceMemberList>({
    url: `/workspaces/${workspaceId}/members`,
    method: 'GET',
  });
  return workspaceMembersResponseSchema.parse(result);
};

const inviteByEmail = async (workspaceId: string, data: InviteByEmailRequest): Promise<CreateInvitationResponse> => {
  const result = await axiosRequest<CreateInvitationResponse>({
    url: `/workspaces/${workspaceId}/invitations`,
    method: 'POST',
    data,
  });
  return createInvitationResponseSchema.parse(result);
};

const getWorkspaceInvitations = async (workspaceId: string): Promise<WorkspaceInvitationList> => {
  const result = await axiosRequest<WorkspaceInvitationList>({
    url: `/workspaces/${workspaceId}/invitations`,
    method: 'GET',
  });
  return workspaceInvitationsResponseSchema.parse(result);
};

/* A new token for a pending invitation. The previous one stops working. */
const createInviteLink = async (workspaceId: string, invitationId: string): Promise<CreateInvitationResponse> => {
  const result = await axiosRequest<CreateInvitationResponse>({
    url: `/workspaces/${workspaceId}/invitations/${invitationId}/link`,
    method: 'POST',
  });
  return createInvitationResponseSchema.parse(result);
};

const acceptInvitation = async ({ workspaceId, invitationId, token }: AcceptInvitationRequest): Promise<void> => {
  await axiosRequest<void>({
    url: `/workspaces/${workspaceId}/invitations/${invitationId}`,
    method: 'PATCH',
    data: { status: 'accepted', token },
  });
};

export {
  acceptInvitation,
  createInviteLink,
  createWorkspace,
  getAllWorkspaces,
  getWorkspaceConfigs,
  getWorkspaceInvitations,
  getWorkspaceMembers,
  inviteByEmail,
};
