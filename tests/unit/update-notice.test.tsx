import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { UpdateNotice } from "../../apps/web/src/update-notice.tsx";

afterEach(cleanup);

test("a waiting version is offered, and Reload switches to it", () => {
  const apply = vi.fn(async () => {});
  let found = () => {};
  const register = vi.fn((options: { onNeedRefresh: () => void }) => { found = options.onNeedRefresh; return apply; });
  render(<UpdateNotice register={register} />);
  expect(screen.queryByRole("button")).toBeNull();

  act(() => found());
  fireEvent.click(screen.getByRole("button", { name: "Reload" }));
  expect(apply).toHaveBeenCalledWith(true);
});
