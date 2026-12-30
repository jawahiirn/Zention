import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { Devices } from "../../apps/web/src/account/devices.tsx";
import type { Account, Device } from "../../packages/core/src/index.ts";

afterEach(cleanup);
const device = (id: string, name: string, current = false): Device => ({ id, device: name, current, createdAt: "2026-12-29T10:00:00Z", lastUsedAt: "2026-12-29T10:00:00Z" });

function show() {
  let list = [device("1", "Chrome on Windows", true), device("2", "Safari on iPhone"), device("3", "Firefox on Linux")];
  const account = {
    devices: vi.fn(async () => list),
    signOutDevice: vi.fn(async (id: string) => { list = list.filter((d) => d.id !== id); }),
    signOutOthers: vi.fn(async () => { list = list.filter((d) => d.current); }),
  };
  render(<Devices account={account as unknown as Account} />);
  return account;
}
const count = () => screen.queryAllByRole("listitem").length;

test("one device can be signed out, and then all the others", async () => {
  const account = show();
  await waitFor(() => expect(count()).toBe(3));
  expect(screen.queryByRole("button", { name: "Sign out Chrome on Windows" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Sign out Safari on iPhone" }));
  await waitFor(() => expect(count()).toBe(2));
  expect(account.signOutDevice).toHaveBeenCalledWith("2");
  await waitFor(() => expect(screen.getByRole<HTMLButtonElement>("button", { name: "Sign out all other devices" }).disabled).toBe(false));
  fireEvent.click(screen.getByRole("button", { name: "Sign out all other devices" }));
  await waitFor(() => expect(count()).toBe(1));
  expect(screen.getByText("This device")).toBeTruthy();
});

test("without a connection it says so and keeps the list", async () => {
  const account = show();
  await waitFor(() => expect(count()).toBe(3));
  account.signOutOthers.mockRejectedValueOnce(new Error("The server could not be reached."));
  fireEvent.click(screen.getByRole("button", { name: "Sign out all other devices" }));
  await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("could not be reached"));
  expect(count()).toBe(3);
});
