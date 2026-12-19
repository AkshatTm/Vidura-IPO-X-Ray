import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ABOUT, BUILD, BUILD_STATS, HOW, MODELS } from "@/lib/content/build";
import { ModelScale } from "@/components/story/ModelScale";
import { About } from "./About";
import { Build } from "./Build";
import { HowItWorks } from "./HowItWorks";
import { MissingPage } from "./MissingPage";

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

  it("Models shows how a model was trained when it is picked", () => {
    wrap(<ModelScale />);
    for (const [name, i] of [["Gemma 31B", 0], ["Risk classifier", 2], ["Extractor", 3]] as const) {
      fireEvent.click(screen.getByRole("button", { name: new RegExp(`^${name}`) }));
      for (const [, value] of MODELS.facts[i].rows) expect(screen.getByText(value)).toBeInTheDocument();
    }
  });

  it("the 404 page says what is missing and links back into the app", () => {
    wrap(<MissingPage />);
    expect(screen.getByRole("heading", { level: 1, name: "Page 404 is missing" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Browse IPOs" })).toHaveAttribute("href", "/ipos");
  });

  it("About tells where the name comes from", () => {
    wrap(<About />);
    expect(screen.getByRole("region", { name: ABOUT.name.h })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: ABOUT.name.label })).toBeInTheDocument();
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
