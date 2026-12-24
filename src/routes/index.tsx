import { createFileRoute } from "@tanstack/react-router";
import { LandingPage } from "@/components/learning/landing-page";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AprendeaCodar — Sua aventura em JavaScript" },
      {
        name: "description",
        content:
          "Conheça a trilha de JavaScript do AprendeaCodar: teoria, prática, desafios e um laboratório aberto para testar seu código.",
      },
      {
        property: "og:title",
        content: "AprendeaCodar — Sua aventura em JavaScript",
      },
      {
        property: "og:description",
        content: "Aprenda, pratique e evolua, uma fase de cada vez.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LandingPage,
});
