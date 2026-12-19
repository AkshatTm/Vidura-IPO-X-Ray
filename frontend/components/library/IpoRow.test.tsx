import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

let pending = false;
vi.mock("next/link", () => ({
  default: ({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) => (
    <a href={href} className={className}>{children}</a>
  ),
  useLinkStatus: () => ({ pending }),
}));
vi.mock("@/lib/api/hooks", () => ({ useXray: () => ({ data: undefined }) }));

import { IpoRow } from "./IpoRow";

const ipo = { id: "x-2025", company: "X Ltd", kind: "ipo", rhp_pages: 10, listing_date: null, issue_size_inr: null } as never;
const wrap = (el: React.ReactElement) => (
  <QueryClientProvider client={new QueryClient()}>
    <ul>{el}</ul>
  </QueryClientProvider>
);

describe("IpoRow pending state", () => {
  it("shows nothing while idle", () => {
    pending = false;
    render(wrap(<IpoRow ipo={ipo} />));
    expect(screen.queryByRole("status")).toBeNull();
  });
  it("shows the circle and 'Opening' once the click starts navigation", () => {
    pending = true;
    render(wrap(<IpoRow ipo={ipo} />));
    expect(screen.getByRole("status")).toHaveTextContent("Opening");
  });
});
