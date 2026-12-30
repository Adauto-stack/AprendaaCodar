import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Lightbulb,
  LockKeyhole,
  Play,
  Sparkles,
  Zap,
} from "lucide-react";
import { CodeEditor } from "@/components/learning/code-editor";
import { AuthDialog } from "@/components/learning/auth-dialog";
import { Mascot } from "@/components/learning/mascot";
import {
  Shell,
  type CompleteLesson,
  type Player,
} from "@/components/learning/shell";
import {
  canOpenLesson,
  lessons,
  levels,
  validateResult,
} from "@/lib/learning";
import { lessonDraftKey } from "@/lib/code-drafts";
import type { Lesson } from "@/lib/learning";

export const Route = createFileRoute("/aula/$id")({
  head: () => ({
    meta: [
      { title: "Fase — AprendeaCodar" },
      {
        name: "description",
        content: "Aprenda JavaScript com teoria, exemplos práticos e desafios.",
      },
      { property: "og:title", content: "Fase — AprendeaCodar" },
      {
        property: "og:description",
        content: "Aprenda, pratique e evolua em JavaScript.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LessonPage,
});

function LessonPage() {
  const { id } = Route.useParams();
  const [authMode, setAuthMode] = useState<"signup" | "login" | null>(null);
  const lesson = lessons.find((item) => item.id === Number(id));

  if (!lesson) {
    return (
      <Shell>
        {(player) => (
          <section className="lesson-not-found">
            <LockKeyhole size={32} />
            <h1>Esta fase ainda não existe.</h1>
            <p>Volte à trilha para escolher uma missão disponível.</p>
            <Link className="arcade-button" to="/trilha">
              Voltar à jornada
            </Link>
            <span className="sr-only">{player.name}</span>
          </section>
        )}
      </Shell>
    );
  }

  return (
    <Shell>
      {(player, completeLesson) =>
        player.id ? (
          <LessonContent
            lesson={lesson}
            player={player}
            completeLesson={completeLesson}
          />
        ) : (
          <LessonAccessGate
            authMode={authMode}
            onAuthModeChange={setAuthMode}
          />
        )
      }
    </Shell>
  );
}

function LessonAccessGate({
  authMode,
  onAuthModeChange,
}: {
  authMode: "signup" | "login" | null;
  onAuthModeChange: (mode: "signup" | "login" | null) => void;
}) {
  return (
    <section className="lesson-access-gate">
      <span className="lesson-gate-icon">
        <LockKeyhole size={25} />
      </span>
      <span className="eyebrow">
        FASE EXCLUSIVA PARA AVENTUREIROS CADASTRADOS
      </span>
      <h1>Crie sua conta para abrir esta lição.</h1>
      <p>
        Seu cadastro salva as fases concluídas e libera os desafios da trilha.
        Quer experimentar antes? O laboratório continua aberto sem login.
      </p>
      <div className="lesson-gate-actions">
        <button
          className="arcade-button"
          type="button"
          onClick={() => onAuthModeChange("signup")}
        >
          Criar minha conta <ArrowRight size={16} />
        </button>
        <button
          className="lesson-gate-login"
          type="button"
          onClick={() => onAuthModeChange("login")}
        >
          Já tenho uma conta
        </button>
      </div>
      <Link className="lesson-gate-lab" to="/laboratorio">
        <Play size={15} /> Ir ao laboratório de testes
      </Link>
      {authMode && (
        <AuthDialog
          key={authMode}
          initial={authMode}
          open
          onOpenChange={(open) => !open && onAuthModeChange(null)}
        />
      )}
    </section>
  );
}

function LessonContent({
  lesson,
  player,
  completeLesson,
}: {
  lesson: Lesson;
  player: Player;
  completeLesson: CompleteLesson;
}) {
  const [stageState, setStageState] = useState({ lessonId: lesson.id, index: 0 });
  const [theoryPageState, setTheoryPageState] = useState({
    lessonId: lesson.id,
    index: 0,
  });
  const [passedLessonId, setPassedLessonId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const stage = stageState.lessonId === lesson.id ? stageState.index : 0;
  const theoryPageIndex =
    theoryPageState.lessonId === lesson.id ? theoryPageState.index : 0;
  const theorySections = lesson.theorySections.length
    ? lesson.theorySections
    : [lesson.theory];
  const theoryPage = Math.min(theoryPageIndex, theorySections.length - 1);
  const passed = passedLessonId === lesson.id;
  const level = levels.find((item) => item.id === lesson.level)!;
  const lessonIndex = lessons.findIndex((item) => item.id === lesson.id);
  const previous = lessons[lessonIndex - 1];
  const next = lessons[lessonIndex + 1];
  const completed = player.completed.includes(lesson.id);
  const unlocked = canOpenLesson(lesson.id, player.completed);

  function changeStage(index: number) {
    setStageState({ lessonId: lesson.id, index });
  }

  function changeTheoryPage(index: number) {
    setTheoryPageState({ lessonId: lesson.id, index });
  }

  async function finishLesson() {
    setSaving(true);
    setSaveError("");
    try {
      await completeLesson(lesson.id);
    } catch (error) {
      setSaveError(
        error instanceof Error
          ? error.message
          : "Não foi possível salvar seu progresso. Tente novamente.",
      );
    } finally {
      setSaving(false);
    }
  }

  if (!unlocked) {
    return (
      <section className="lesson-not-found">
        <LockKeyhole size={32} />
        <span className="eyebrow">FASE BLOQUEADA</span>
        <h1>Uma missão de cada vez.</h1>
        <p>
          Conclua a fase anterior para abrir este desafio e continuar sua
          aventura.
        </p>
        <Link
          className="arcade-button"
          to="/aula/$id"
          params={{ id: String(lesson.id - 1) }}
        >
          Ir para a fase anterior
        </Link>
      </section>
    );
  }

  return (
    <div className="lesson-page">
      <Link className="back-link" to="/trilha">
        <ArrowLeft size={16} /> Minha jornada
      </Link>
      <header className="lesson-heading">
        <div>
          <div className="eyebrow">
            NÍVEL {String(lesson.level).padStart(2, "0")} · FASE{" "}
            {String(lesson.number).padStart(2, "0")}
          </div>
          <h1>{lesson.title}</h1>
          <p>{lesson.detail}</p>
        </div>
        <div className="lesson-xp">
          <Zap size={16} /> +100 XP
        </div>
      </header>

      <nav className="lesson-steps" aria-label="Etapas da fase">
        {[
          { label: "Teoria", icon: BookOpen },
          { label: "Na prática", icon: Play },
          { label: "Desafio", icon: Sparkles },
        ].map(({ label, icon: Icon }, index) => (
          <button
            aria-current={stage === index ? "step" : undefined}
            className={stage === index ? "active" : ""}
            disabled={index > stage}
            key={label}
            onClick={() => changeStage(index)}
            type="button"
          >
            <span>{String(index + 1).padStart(2, "0")}</span>
            <Icon size={15} />
            {label}
          </button>
        ))}
      </nav>

      {stage === 0 && (
        <section className="lesson-card lesson-stage" id="teoria">
          <div className="lesson-section-heading">
            <span className="lesson-section-icon">
              <BookOpen size={18} />
            </span>
            <div>
              <span className="eyebrow">ENTENDA O CONCEITO</span>
              <h2>Primeiro, a ideia.</h2>
            </div>
          </div>
          <div className="lesson-theory" aria-live="polite">
            <p>{theorySections[theoryPage]}</p>
          </div>
          {theorySections.length > 1 && (
            <nav
              className="lesson-stage-actions theory-pagination"
              aria-label="Páginas da teoria"
            >
              <button
                className="lesson-stage-back"
                disabled={theoryPage === 0}
                onClick={() => changeTheoryPage(theoryPage - 1)}
                type="button"
              >
                <ArrowLeft size={15} /> Anterior
              </button>
              <span>
                Página {theoryPage + 1} de {theorySections.length}
              </span>
              <button
                className="lesson-stage-back"
                disabled={theoryPage === theorySections.length - 1}
                onClick={() => changeTheoryPage(theoryPage + 1)}
                type="button"
              >
                Próxima <ArrowRight size={15} />
              </button>
            </nav>
          )}
          <div className="mentor-tip">
            <Mascot
              className="lesson-mascot"
              alt="Neto, mascote da aventura"
            />
            <div>
              <strong>Dica do Neto</strong>
              <p>
                Antes de executar, tente prever o resultado. Pensar passo a
                passo é um superpoder de quem programa!
              </p>
            </div>
          </div>
          <div className="lesson-stage-actions">
            <span>
              {theoryPage === theorySections.length - 1
                ? "Você terminou a teoria."
                : "Leia todas as páginas da teoria."}
            </span>
            <button
              className="arcade-button"
              disabled={theoryPage !== theorySections.length - 1}
              onClick={() => changeStage(1)}
              type="button"
            >
              Avançar para a prática <ArrowRight size={16} />
            </button>
          </div>
        </section>
      )}

      {stage === 1 && (
        <section className="lesson-card lesson-stage" id="exemplo">
          <div className="lesson-section-heading">
            <span className="lesson-section-icon">
              <Play size={18} />
            </span>
            <div>
              <span className="eyebrow">DO CONCEITO AO CÓDIGO</span>
              <h2>Agora, veja na prática.</h2>
            </div>
          </div>
          <p className="lesson-detail">{lesson.detail}</p>
          {lesson.projectEnvironment && (
            <div className="project-environment">
              <strong>Ambiente e preparação</strong>
              <p style={{ whiteSpace: "pre-line" }}>
                {lesson.projectEnvironment}
              </p>
              {lesson.starter.trim() && (
                <p>
                  O código inicial opcional estará disponível no editor do
                  desafio.
                </p>
              )}
            </div>
          )}
          {lesson.examples.length ? (
            lesson.examples.map((example, index) => (
              <article
                className="lesson-example-card"
                key={`${lesson.id}-${index}`}
              >
                <h3>{example.title}</h3>
                <div className="lesson-example">
                  <div className="lesson-example-bar">
                    <span>
                      EXEMPLO {String(index + 1).padStart(2, "0")}.JS
                    </span>
                    <span>JAVASCRIPT</span>
                  </div>
                  <pre>
                    <code>{example.code}</code>
                  </pre>
                </div>
                <p className="example-explanation">{example.explanation}</p>
                <div className="example-result">
                  <Check size={15} />
                  <span>Resultado do exemplo</span>
                  <pre>
                    <code>{example.expectedOutput}</code>
                  </pre>
                </div>
                {example.experiment && (
                  <p className="example-experiment">
                    <strong>Experimente:</strong> {example.experiment}
                  </p>
                )}
              </article>
            ))
          ) : (
            <div className="project-environment">
              <strong>Preparação do mini-projeto</strong>
              <p>
                Leia o objetivo e o ambiente. Depois, use o código inicial do
                editor para construir sua solução.
              </p>
            </div>
          )}
          <div className="lesson-stage-actions">
            <button
              className="lesson-stage-back"
              onClick={() => changeStage(0)}
              type="button"
            >
              <ArrowLeft size={15} /> Voltar à teoria
            </button>
            <button
              className="arcade-button"
              onClick={() => changeStage(2)}
              type="button"
            >
              Avançar para o desafio <ArrowRight size={16} />
            </button>
          </div>
        </section>
      )}

      {stage === 2 && (
        <section className="lesson-card lesson-challenge lesson-stage" id="desafio">
          <div className="lesson-section-heading">
            <span className="lesson-section-icon">
              <Sparkles size={18} />
            </span>
            <div>
              <span className="eyebrow">
                {lesson.megaProject
                  ? "GRANDE MISSÃO FINAL"
                  : lesson.project
                    ? "MISSÃO FINAL DO NÍVEL"
                    : "HORA DE JOGAR"}
              </span>
              <h2>
                {lesson.megaProject
                  ? "Mega projeto"
                  : lesson.project
                    ? "Mini-projeto"
                    : "Sua vez de codar."}
              </h2>
            </div>
          </div>
          <div className="lesson-detail" style={{ whiteSpace: "pre-line" }}>
            {lesson.challenge}
          </div>
          {lesson.expectedOutput && (
            <details className="challenge-hint challenge-expected">
              <summary>Saída esperada</summary>
              <pre>
                <code>{lesson.expectedOutput}</code>
              </pre>
              {lesson.megaProject && (
                <p>
                  Este roteiro descreve estados da aplicação interativa.
                  Compare-os no mini navegador; a conclusão também verifica os
                  principais recursos usados no código.
                </p>
              )}
            </details>
          )}
          {lesson.additionalTests && (
            <details className="challenge-hint challenge-additional-tests">
              <summary>Testes adicionais</summary>
              <p>{lesson.additionalTests}</p>
            </details>
          )}
          <details className="challenge-hint">
            <summary>
              <Lightbulb size={16} /> Precisa de uma dica?
            </summary>
            <p>{lesson.hint}</p>
          </details>
          <button
            className="lesson-stage-back"
            onClick={() => changeStage(1)}
            type="button"
          >
            <ArrowLeft size={15} /> Voltar à prática
          </button>
          <CodeEditor
            key={lesson.id}
            initialCode={lesson.starter}
            dom={lesson.level >= 7}
            persistenceKey={lessonDraftKey(player.id, lesson.id)}
            onResult={(code, output, error) =>
              setPassedLessonId(
                !error && validateResult(lesson, code, output)
                  ? lesson.id
                  : null,
              )
            }
          />
          {passed && !completed && (
            <div className="challenge-success" role="status">
              <Check size={18} />
              <span>Desafio concluído! Você encontrou a lógica da fase.</span>
            </div>
          )}
          {saveError && (
            <p className="challenge-error" role="alert">
              {saveError}
            </p>
          )}
          <div className="lesson-completion">
            {completed ? (
              <span className="lesson-completed">
                <Check size={16} /> Fase concluída
              </span>
            ) : (
              <button
                className="arcade-button"
                disabled={!passed || saving}
                onClick={finishLesson}
              >
                {saving ? "Salvando…" : "Concluir fase"} <Check size={16} />
              </button>
            )}
            {next ? (
              <Link
                className={`next-lesson-link ${completed ? "" : "disabled"}`}
                aria-disabled={!completed}
                tabIndex={completed ? undefined : -1}
                to="/aula/$id"
                params={{ id: String(next.id) }}
                onClick={(event) => {
                  if (!completed) event.preventDefault();
                }}
              >
                {next.megaProject
                  ? "Mega projeto"
                  : next.level === lesson.level
                    ? "Próxima fase"
                    : "Próximo nível"}{" "}
                <ArrowRight size={16} />
              </Link>
            ) : (
              <Link className="next-lesson-link" to="/trilha">
                Ver minha jornada <ArrowRight size={16} />
              </Link>
            )}
          </div>
          {lesson.project && !lesson.megaProject && (
            <p className="level-finish-note">
              Conclua este mini-projeto para liberar o próximo nível.
            </p>
          )}
          {lesson.megaProject && (
            <p className="level-finish-note">
              Ao concluir, você fecha sua jornada pelos oito níveis de
              JavaScript.
            </p>
          )}
        </section>
      )}

      <footer className="lesson-navigation">
        {previous ? (
          <Link to="/aula/$id" params={{ id: String(previous.id) }}>
            <ArrowLeft size={15} /> Fase anterior
          </Link>
        ) : (
          <span />
        )}
        <span>
          {lesson.megaProject
            ? "Projeto geral · revisão dos oito níveis"
            : `${level.title} · ${lesson.number} de ${level.lessons.length}`}
        </span>
        {next && completed ? (
          <Link to="/aula/$id" params={{ id: String(next.id) }}>
            {next.megaProject
              ? "Mega projeto"
              : next.level === lesson.level
                ? "Próxima fase"
                : "Próximo nível"}{" "}
            <ArrowRight size={15} />
          </Link>
        ) : (
          <span />
        )}
      </footer>
    </div>
  );
}
