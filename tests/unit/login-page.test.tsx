import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, expect, test, vi } from "vitest";
import { Shell } from "../../apps/web/src/shell.tsx";
import { createCore, Refused, type Account, type User } from "../../packages/core/src/index.ts";

let give: (token: string) => void;
vi.mock("../../apps/web/src/account/google.ts", () => ({ showGoogleButton: async (_: HTMLElement, __: string, ___: boolean, onToken: typeof give) => { give = onToken; } }));
afterEach(cleanup);

const ada = { id: "1", email: "ada@example.com", name: "Ada" };
const data = { collection: vi.fn(), openDoc: vi.fn(), status: () => status, onStatus: () => () => {} };
const status = { deviceOnly: true, online: false, waiting: 0, error: null };

function open(path: string, { user = null as User | null, hidden = false } = {}) {
  const listeners = new Set<() => void>();
  const account = {
    user: () => user,
    subscribe: (l: () => void) => { listeners.add(l); return () => listeners.delete(l); },
    signIn: vi.fn(async () => { user = ada; listeners.forEach((l) => l()); }),
    devices: async () => [],
  };
  const signIn = hidden ? null : { account: account as unknown as Account, clientId: "x" };
  render(<MemoryRouter initialEntries={[path]}><Shell core={createCore(data as never, [])} signIn={signIn} /></MemoryRouter>);
  return account;
}
const heading = (name: string) => screen.findByRole("heading", { name });

test("the two pages lead to each other", async () => {
  open("/login");
  await heading("Welcome back");
  fireEvent.click(screen.getByRole("link", { name: "Sign up" }));
  await heading("Create your account");
  fireEvent.click(screen.getByRole("link", { name: "Log in" }));
  await heading("Welcome back");
});

test("signing up opens the app, and a refusal can be tried again", async () => {
  const account = open("/signup");
  account.signIn.mockRejectedValueOnce(new Refused("not_allowed", "Google has not confirmed this email address."));
  act(() => give("token"));
  expect(await screen.findByText(/has not confirmed/)).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  act(() => give("token"));
  expect(await screen.findByRole("link", { name: "Ada" })).toBeTruthy();
  expect(screen.queryByRole("heading", { name: "Create your account" })).toBeNull();
});

test("signed out, the account page asks to log in; signed in, the login page is skipped", async () => {
  open("/account");
  await heading("Welcome back");
  cleanup();
  open("/login", { user: ada });
  await waitFor(() => expect(screen.getByRole("link", { name: "Ada" })).toBeTruthy());
});

test("without a client id there is no way to these pages", () => {
  open("/login", { hidden: true });
  expect(screen.queryByRole("heading", { name: "Welcome back" })).toBeNull();
  expect(screen.queryByRole("link", { name: "Log in" })).toBeNull();
});
