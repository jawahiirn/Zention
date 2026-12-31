import type { Session } from "@zention/core";

/** One signed-in device. `lastUsedAt` can be about 10 minutes behind. */
export type Device = { id: string; device: string; createdAt: string; lastUsedAt: string; current: boolean };

export const listDevices = async (session: Session) => ((await session.request("GET", "/v1/me/sessions")) as { sessions: Device[] }).sessions;
export const signOutDevice = async (session: Session, id: string) => { await session.request("DELETE", `/v1/me/sessions/${encodeURIComponent(id)}`); };
export const signOutOthers = async (session: Session) => { await session.request("DELETE", "/v1/me/sessions"); };
