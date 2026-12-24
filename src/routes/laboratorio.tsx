import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Shell } from "@/components/learning/shell";
import { CodeEditor } from "@/components/learning/code-editor";

export const Route = createFileRoute("/laboratorio")({
  head: () => ({
    meta: [
      { title: "Laboratório — AprendeaCodar" },
      {
        name: "description",
        content:
          "Experimente JavaScript com um editor de código, console e visualização isolada.",
      },
      { property: "og:title", content: "Laboratório — AprendeaCodar" },
      { property: "og:description", content: "Um espaço para testar suas ideias." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Laboratory,
});

function Laboratory() {
  const [dom, setDom] = useState(false);

  return (
    <Shell>
      {() => (
        <>
          <div className="eyebrow">ÁREA LIVRE PARA EXPERIMENTAR</div>
          <h1 className="page-title">Seu laboratório de possibilidades.</h1>
          <p className="page-subtitle">
            Aqui não tem resposta certa. Teste uma ideia, erre e descubra.
          </p>
          <div className="lab-toggle">
            <button aria-pressed={!dom} onClick={() => setDom(false)}>
              Console JavaScript
            </button>
            <button aria-pressed={dom} onClick={() => setDom(true)}>
              Página + JavaScript
            </button>
          </div>
          <CodeEditor
            key={String(dom)}
            dom={dom}
            initialCode={
              dom
                ? 'const titulo = document.createElement("h1");\ntitulo.textContent = "Minha primeira página!";\ndocument.body.append(titulo);\nconsole.log("Página criada!");'
                : '// Toda aventura começa com uma ideia.\nconst jogador = "Neto";\nconsole.log(`Olá, ${jogador}!`);'
            }
          />
        </>
      )}
    </Shell>
  );
}
