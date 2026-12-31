import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { Devices } from "../../modules/auth/src/devices.tsx";
import type { Device } from "../../modules/auth/src/sessions.ts";
import type { Session } from "../../packages/core/src/index.ts";

afterEach(cleanup);
const device = (id: string, name: string, current = false): Device => ({ id, device: name, current, createdAt: "2026-12-29T10:00:00Z", lastUsedAt: "2026-12-29T10:00:00Z" });

function show() {
  let list = [device("1", "Chrome on Windows", true), device("2", "Safari on iPhone"), device("3", "Firefox on Linux")];
  const session = {
    request: vi.fn(async (method: string, path: string) => {
      if (method === "GET") return { sessions: list };
      const id = path.split("/")[4];
      list = list.filter((d) => (id ? d.id !== id : d.current));
      return undefined;
    }),
  };
  render(<Devices session={session as unknown as Session} />);
  return session;
}
const count = () => screen.queryAllByRole("listitem").length;

test("one device can be signed out, and then all the others", async () => {
  const session = show();
  await waitFor(() => expect(count()).toBe(3));
  expect(screen.queryByRole("button", { name: "Sign out Chrome on Windows" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Sign out Safari on iPhone" }));
  await waitFor(() => expect(count()).toBe(2));
  expect(session.request).toHaveBeenCalledWith("DELETE", "/v1/me/sessions/2");
  await waitFor(() => expect(screen.getByRole<HTMLButtonElement>("button", { name: "Sign out all other devices" }).disabled).toBe(false));
  fireEvent.click(screen.getByRole("button", { name: "Sign out all other devices" }));
  await waitFor(() => expect(count()).toBe(1));
  expect(screen.getByText("This device")).toBeTruthy();
});

test("without a connection it says so and keeps the list", async () => {
  const session = show();
  await waitFor(() => expect(count()).toBe(3));
  session.request.mockRejectedValueOnce(new Error("The server could not be reached."));
  fireEvent.click(screen.getByRole("button", { name: "Sign out all other devices" }));
  await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("could not be reached"));
  expect(count()).toBe(3);
});
