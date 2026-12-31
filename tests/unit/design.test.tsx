import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { Button, Dialog, DialogContent, DialogDescription, DialogTitle, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, Field, Message, PageRow, PhoneBar, PhoneBarItem, PhoneBarNew, SaveStatus } from "../../packages/design/src/index.ts";

afterEach(cleanup);

test("a field is named by its label, and an error takes the place of the help", () => {
  const { rerender } = render(<Field label="Workspace name" help="People you invite see this." />);
  const input = screen.getByLabelText("Workspace name");
  const note = () => document.getElementById(input.getAttribute("aria-describedby")!)!.textContent;
  expect(note()).toBe("People you invite see this.");
  rerender(<Field label="Workspace name" help="People you invite see this." error="Give the workspace a name." />);
  expect([note(), input.getAttribute("aria-invalid")]).toEqual(["Give the workspace a name.", "true"]);
});

test("a menu opens from its button and reports the choice", () => {
  const chosen = vi.fn();
  render(
    <DropdownMenu>
      <DropdownMenuTrigger asChild><Button>More</Button></DropdownMenuTrigger>
      <DropdownMenuContent><DropdownMenuItem onSelect={chosen}>Rename</DropdownMenuItem></DropdownMenuContent>
    </DropdownMenu>,
  );
  fireEvent.keyDown(screen.getByRole("button", { name: "More" }), { key: "Enter" });
  fireEvent.click(screen.getByRole("menuitem", { name: "Rename" }));
  expect(chosen).toHaveBeenCalledOnce();
});

test("a dialog is named by its question and closes with Escape", () => {
  const change = vi.fn();
  render(
    <Dialog open onOpenChange={change}>
      <DialogContent><DialogTitle>Sign out all other devices?</DialogTitle><DialogDescription>They stop within 10 minutes.</DialogDescription></DialogContent>
    </Dialog>,
  );
  fireEvent.keyDown(screen.getByRole("dialog", { name: "Sign out all other devices?" }), { key: "Escape" });
  expect(change).toHaveBeenCalledWith(false);
});

test("a message offers Undo only when there is something to undo", () => {
  const undo = vi.fn();
  const change = vi.fn();
  const { rerender } = render(<Message open onOpenChange={change} onUndo={undo}>Note deleted</Message>);
  fireEvent.click(screen.getByRole("button", { name: "Undo" }));
  expect([undo.mock.calls.length, change.mock.calls[0]]).toEqual([1, [false]]);
  rerender(<Message open onOpenChange={change}>Copy saved</Message>);
  expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
});

test("the save status says where the writing is, in the design's words", () => {
  const synced = { deviceOnly: false, online: true, waiting: 0, error: null };
  const cases = [{ deviceOnly: true }, { waiting: 3 }, { online: false, waiting: 3 }, { online: false }, {}, { error: "boom" }, { refused: 1, waiting: 2 }];
  const seen = cases.map((change) => {
    const { container, unmount } = render(<SaveStatus {...synced} {...change} />);
    const shown = [container.textContent, container.querySelector("svg")!.getAttribute("data-state")];
    unmount();
    return shown;
  });
  expect(seen).toEqual([
    ["Saved on this device only", "empty"],
    ["Sending 3", "half"],
    ["Offline, 3 to send", "dashed"],
    ["Offline", "dashed"],
    ["All changes synced", "full"],
    ["Sync problem, will retry", "problem"],
    ["Some changes were not saved to the server", "problem"],
  ]);
});

test("a page row is the link itself, and its folding arrow is a button of its own", () => {
  const toggle = vi.fn();
  const { container } = render(<PageRow link={<a href="/balcony" aria-current="page" />} depth={5} open={false} onToggle={toggle}>Balcony garden</PageRow>);
  expect(screen.getByRole("link", { name: "Balcony garden" }).getAttribute("aria-current")).toBe("page");
  fireEvent.click(screen.getByRole("button", { name: "Show pages inside Balcony garden" }));
  expect(toggle).toHaveBeenCalledOnce();
  expect((container.firstChild as HTMLElement).style.marginLeft).toBe("60px");
});

test("the phone bar holds places and a named button for a new page", () => {
  render(<PhoneBar><PhoneBarItem asChild><a href="/notes" aria-current="page">Pages</a></PhoneBarItem><PhoneBarNew /></PhoneBar>);
  expect(screen.getByRole("navigation", { name: "Main" })).toBeTruthy();
  expect(screen.getByRole("link", { name: "Pages" }).getAttribute("data-slot")).toBe("phone-bar-item");
  expect(screen.getByRole("button", { name: "New page" })).toBeTruthy();
});
