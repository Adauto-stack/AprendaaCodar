import { createFileRoute } from "@tanstack/react-router";
import { Dashboard } from "@/components/learning/dashboard";

export const Route = createFileRoute("/trilha")({
  head: () => ({
    meta: [
      { title: "Minha jornada — AprendeaCodar" },
      {
        name: "description",
        content:
          "Explore os oito níveis da trilha de JavaScript e acompanhe todas as suas fases.",
      },
      { property: "og:title", content: "Minha jornada — AprendeaCodar" },
      {
        property: "og:description",
        content: "Do primeiro código ao JavaScript avançado.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <Dashboard view="journey" />,
});
