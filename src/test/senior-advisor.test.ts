import { describe, expect, it } from "vitest";
import type { CampaignData, ChannelCampaign } from "@/lib/campaign-data";
import { emptyGoals } from "@/lib/goals";
import {
  advise,
  buildBrief,
  checks,
  computeNumbers,
  emptyReality,
  type AdvisorInput,
} from "@/lib/senior-advisor";

const campaign = (p: Partial<ChannelCampaign>): ChannelCampaign => ({
  id: "a",
  name: "Search",
  channel: "Google Ads",
  kind: "search",
  active: true,
  spend: 1000,
  revenue: 5000,
  conversions: 60,
  clicks: 500,
  impressions: 10000,
  ...p,
});
const data = (campaigns: ChannelCampaign[]): CampaignData => ({
  origin: "fachman",
  label: "Test",
  days: 30,
  campaigns,
  notes: [],
});
const input = (p: Partial<AdvisorInput> = {}): AdvisorInput => ({
  data: data([campaign({})]),
  daily: [],
  goals: emptyGoals(),
  emails: [],
  reality: emptyReality(),
  conversions: "objednávky",
  ...p,
});
const ids = (i: AdvisorInput) => advise(i).map((f) => f.id);

describe("senior advisor", () => {
  it("computes MER, break-even and CAC only for the same period", () => {
    const reality = { totalRevenue: 4000, newCustomers: 10, marginPct: 25, days: 30, checks: {} };
    expect(computeNumbers({ data: data([campaign({})]), reality })).toMatchObject({
      roas: 5,
      mer: 4,
      breakEvenRoas: 4,
      cac: 100,
    });
    expect(
      computeNumbers({ data: data([campaign({})]), reality: { ...reality, days: 7 } }),
    ).toMatchObject({ mer: null, cac: null });
  });
  it("flags platform over-claiming and losing campaigns", () => {
    const found = ids(
      input({ reality: { totalRevenue: 3000, marginPct: 10, days: 30, checks: {} } }),
    );
    expect(found).toEqual(expect.arrayContaining(["overclaim", "mer-loss", "loss:a"]));
  });
  it("asks to verify tracking when nothing converts, without ROAS claims", () => {
    const found = ids(input({ data: data([campaign({ revenue: 0, conversions: 0 })]) }));
    expect(found).toContain("no-conv");
    expect(found).not.toContain("margin");
  });
  it("detects a drop in the second half of the period", () => {
    const daily = Array.from({ length: 14 }, (_, i) => ({
      date: `2026-11-${String(i + 1).padStart(2, "0")}`,
      spend: 100,
      revenue: i < 7 ? 500 : 300,
      conversions: 5,
    }));
    expect(advise(input({ daily })).find((f) => f.id === "trend")?.priority).toBe("Vysoká");
  });
  it("drops answered checks and raises the ones answered no", () => {
    const reality = {
      checks: Object.fromEntries(
        checks.map((c) => [c.id, c.id === "usp" ? ("no" as const) : ("yes" as const)]),
      ),
    };
    const found = advise(input({ reality }));
    expect(found.find((f) => f.id === "usp")?.priority).toBe("Vysoká");
    expect(found.some((f) => f.id === "tracking")).toBe(false);
  });
  it("puts numbers and the question into the brief", () => {
    const i = input();
    const text = buildBrief(
      { ...i, clientName: "Test", model: "E-commerce", question: "Nový nadpis" },
      advise(i),
    );
    expect(text).toContain("Nový nadpis");
    expect(text).toContain("Search (Google Ads)");
  });
});
