import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { t } from "@/lib/copy";
import { PageLoading } from "./PageLoading";

describe("PageLoading", () => {
  it("is a status region with the circle and the plain line", () => {
    render(<PageLoading label="load.report" />);
    const region = screen.getByRole("status");
    expect(region).toHaveTextContent("Opening the report…");
    expect(region.querySelector(".spinner")).not.toBeNull();
  });
  it("has a line for the workspace and no exclamation mark", () => {
    expect(t("load.workspace")).toBe("Opening the workspace…");
    expect(t("load.workspace")).not.toMatch(/!/);
  });
});
