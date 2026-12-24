import { createFileRoute } from "@tanstack/react-router";
import { Dashboard } from "@/components/learning/dashboard";

export const Route = createFileRoute("/aprender")({
  head: () => ({
    meta: [
      { title: "Sua jornada — AprendeaCodar" },
      {
        name: "description",
        content:
          "Explore os oito níveis da trilha de JavaScript e acompanhe sua jornada de aprendizado.",
      },
      { property: "og:title", content: "Sua jornada — AprendeaCodar" },
      {
        property: "og:description",
        content: "Do primeiro código ao JavaScript avançado.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <Dashboard />,
});
