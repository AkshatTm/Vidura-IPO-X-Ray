import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Tour } from "./Tour";

describe("Tour", () => {
  it("focuses its button without scrolling the window", () => {
    const spy = vi.spyOn(HTMLElement.prototype, "focus");
    render(<Tour ready />);
    const btn = screen.getByRole("button", { name: /next|got it|done/i });
    expect(spy.mock.contexts).toContain(btn);
    expect(spy).toHaveBeenCalledWith({ preventScroll: true });
    spy.mockRestore();
  });
});
