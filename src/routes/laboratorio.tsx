import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Shell } from "@/components/learning/shell";
import { CodeEditor } from "@/components/learning/code-editor";

const LAB_PAGE_FILES = {
  html: '<main class="game-card">\n  <p class="eyebrow">LABORATÓRIO • MINI JOGO</p>\n  <h1>Caça-moedas</h1>\n  <p>Use o JavaScript para atualizar a pontuação e as mensagens.</p>\n  <div class="score-panel">Moedas: <strong id="points">0</strong></div>\n  <div class="actions">\n    <button id="add-point" type="button">Ganhar moeda</button>\n    <button id="reset" type="button">Recomeçar</button>\n  </div>\n  <p id="message" aria-live="polite">Clique para começar sua aventura.</p>\n</main>',
  css: "body {\n  display: grid;\n  min-height: 100vh;\n  box-sizing: border-box;\n  place-items: center;\n  margin: 0;\n  padding: 24px;\n  background: radial-gradient(circle at top, #f3eaff, #fffdf9 65%);\n  color: #282139;\n  font-family: system-ui, sans-serif;\n}\n\n.game-card {\n  width: min(420px, 100%);\n  box-sizing: border-box;\n  padding: 28px;\n  border: 1px solid #e5d9f3;\n  border-radius: 18px;\n  background: white;\n  box-shadow: 0 16px 40px #39225c18;\n}\n\n.eyebrow {\n  color: #7956ad;\n  font-size: 11px;\n  font-weight: 800;\n  letter-spacing: 0.1em;\n}\n\n.score-panel {\n  margin: 22px 0;\n  padding: 16px;\n  border-radius: 12px;\n  background: #f5f0ff;\n  font-size: 18px;\n}\n\n.score-panel strong {\n  color: #7046a5;\n  font-size: 28px;\n}\n\n.actions {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 10px;\n}\n\nbutton {\n  padding: 10px 14px;\n  border: 0;\n  border-radius: 8px;\n  background: #7650ac;\n  color: white;\n  font: inherit;\n  font-weight: 700;\n  cursor: pointer;\n}\n\nbutton:hover {\n  background: #603c94;\n}\n\n#reset {\n  background: #eee9f5;\n  color: #514467;\n}",
};

const LAB_STARTER_CODE =
  'let points = 0;\nconst score = document.querySelector("#points");\nconst message = document.querySelector("#message");\n\ndocument.querySelector("#add-point").addEventListener("click", () => {\n  points += 1;\n  score.textContent = points;\n  message.textContent = "Boa! Você encontrou uma moeda.";\n  console.log(`Pontuação: ${points}`);\n});\n\ndocument.querySelector("#reset").addEventListener("click", () => {\n  points = 0;\n  score.textContent = points;\n  message.textContent = "A aventura recomeçou.";\n});';

export const Route = createFileRoute("/laboratorio")({
  head: () => ({
    meta: [
      { title: "Laboratório — AprendeaCodar" },
      {
        name: "description",
        content: "Experimente JavaScript com um editor de código, console e visualização isolada.",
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
                ? LAB_STARTER_CODE
                : '// Toda aventura começa com uma ideia.\nconst jogador = "Neto";\nconsole.log(`Olá, ${jogador}!`);'
            }
            {...(dom ? { pageFiles: { ...LAB_PAGE_FILES, editable: true } } : {})}
          />
        </>
      )}
    </Shell>
  );
}
