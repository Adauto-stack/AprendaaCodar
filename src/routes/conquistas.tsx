import { createFileRoute } from "@tanstack/react-router";
import { Dashboard } from "@/components/learning/dashboard";

export const Route = createFileRoute("/conquistas")({
  head: () => ({
    meta: [
      { title: "Conquistas — AprendeaCodar" },
      {
        name: "description",
        content:
          "Veja suas conquistas e os próximos troféus da sua aventura em JavaScript.",
      },
      { property: "og:title", content: "Conquistas — AprendeaCodar" },
      { property: "og:description", content: "Cada fase é uma conquista." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <Dashboard view="achievements" />,
});
