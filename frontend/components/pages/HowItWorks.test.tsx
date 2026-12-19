import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { BUILD, BUILD_STATS, HOW } from "@/lib/content/build";
import { About } from "./About";
import { Build } from "./Build";
import { HowItWorks } from "./HowItWorks";

vi.mock("next/link", () => ({ default: ({ children, href }: { children: React.ReactNode; href: string }) => <a href={href}>{children}</a> }));

// jsdom has no WebGL or IntersectionObserver, so these tests see the still version of each page.
vi.stubGlobal(
  "IntersectionObserver",
  class {
    observe() {}
    disconnect() {}
  },
);

const wrap = (ui: React.ReactNode) => render(<QueryClientProvider client={new QueryClient()}>{ui}</QueryClientProvider>);

describe("story pages without WebGL or motion", () => {
  it("How it works keeps every step and both diagrams as text", () => {
    wrap(<HowItWorks />);
    const stage = screen.getByRole("region", { name: HOW.stageLabel });
    expect(within(stage).getAllByRole("listitem")).toHaveLength(HOW.stage.length);
    expect(screen.getByRole("img", { name: HOW.uploadLabel })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: HOW.answerLabel })).toBeInTheDocument();
  });

  it("How I built it shows the compute ledger and the AI-agent disclosure", () => {
    wrap(<Build />);
    for (const j of BUILD_STATS.compute.jobs) expect(screen.getAllByText(j.label).length).toBeGreaterThan(0);
    expect(screen.getByText(BUILD.agents.b[0])).toBeInTheDocument();
    expect(screen.getByText(/have not tested Vidura against hosted frontier models/)).toBeInTheDocument();
  });

  it("About lists contact links and the known limits", () => {
    wrap(<About />);
    expect(screen.getByRole("link", { name: /LinkedIn/ })).toHaveAttribute("href", "https://www.linkedin.com/in/akshattm/");
    expect(screen.getByText("Plain-English rewrites can miss nuance; the original is always one click away.")).toBeInTheDocument();
    expect(screen.getByText(/It is not a prediction or a recommendation\.$/)).toBeInTheDocument();
  });
});

describe("build numbers", () => {
  it("the compute jobs add up to what was used", () => {
    const { jobs, used, start, end } = BUILD_STATS.compute;
    expect(jobs.reduce((a, j) => a + j.units, 0)).toBeCloseTo(used, 1);
    expect(start - end).toBeCloseTo(used, 1);
  });
  it("categories add up to the kept rows, and train plus dev do too", () => {
    const { categories, kept } = BUILD_STATS.teacher;
    expect(Object.values(categories).reduce((a, b) => a + b, 0)).toBe(kept);
    expect(BUILD_STATS.classifier.train + BUILD_STATS.classifier.dev).toBe(kept);
  });
});
