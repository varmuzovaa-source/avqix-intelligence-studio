import { createFileRoute } from "@tanstack/react-router";
import { AdvisorPage } from "@/components/analytics/advisor-page";
import { pageHead } from "@/lib/analytics-data";
export const Route = createFileRoute("/radce")({
  head: () =>
    pageHead(
      "Seniorní rádce",
      "Druhý názor stratéga, výkonnostního specialisty a brand managera: co změnit, proč a na co si dát pozor.",
    ),
  component: AdvisorPage,
});
