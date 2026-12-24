import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  Check,
  Code2,
  FlaskConical,
  LockKeyhole,
  Sparkles,
  Trophy,
  Zap,
} from "lucide-react";
import { useEffect, useState } from "react";
import { AuthDialog } from "@/components/learning/auth-dialog";
import { Mascot } from "@/components/learning/mascot";
import { levels, totalLessons } from "@/lib/learning";

const features = [
  {
    icon: BookOpen,
    title: "Uma trilha para evoluir",
    description:
      "Comece pela lógica e avance por variáveis, funções, DOM, APIs e muito mais.",
    color: "violet",
  },
  {
    icon: Code2,
    title: "Aprenda fazendo",
    description:
      "Cada fase combina explicação, exemplo prático e um desafio no editor.",
    color: "orange",
  },
  {
    icon: Trophy,
    title: "Progresso que acompanha você",
    description:
      "Conclua fases, ganhe XP e desbloqueie os próximos níveis da aventura.",
    color: "green",
  },
];

export function LandingPage() {
  const [authMode, setAuthMode] = useState<"signup" | "login" | null>(null);
  const [pixelArtUrl, setPixelArtUrl] = useState<string>();

  useEffect(() => {
    const controller = new AbortController();
    let objectUrl: string | undefined;

    async function loadPixelArt() {
      const response = await fetch("/pixelart.svg", {
        signal: controller.signal,
      });
      if (!response.ok) {
        throw new Error(`Failed to load pixel art: ${response.status}`);
      }

      const image = await response.blob();
      objectUrl = URL.createObjectURL(
        new Blob([image], { type: "image/png" }),
      );
      setPixelArtUrl(objectUrl);
    }

    loadPixelArt().catch((error: unknown) => {
      if (!controller.signal.aborted) {
        console.error("Failed to load landing page pixel art", error);
      }
    });

    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, []);

  return (
    <div className="landing-page">
      <header className="landing-header">
        <Link to="/" className="brand landing-brand">
          <span className="brand-mark">&lt;/&gt;</span>
          <span>
            Aprende<span className="brand-accent">a</span>Codar
            <span className="brand-dot">_</span>
          </span>
        </Link>
        <nav className="landing-nav" aria-label="Navegação principal">
          <a href="#como-funciona">Como funciona</a>
          <a href="#trilha">Trilha JavaScript</a>
          <Link to="/laboratorio">
            <FlaskConical size={15} /> Laboratório aberto
          </Link>
        </nav>
        <div className="landing-auth">
          <button type="button" onClick={() => setAuthMode("login")}>
            Entrar
          </button>
          <button
            className="landing-signup"
            type="button"
            onClick={() => setAuthMode("signup")}
          >
            Criar conta <ArrowRight size={15} />
          </button>
        </div>
      </header>

      <main>
        <section className="landing-hero">
          <div className="landing-hero-copy">
            <div className="landing-eyebrow">
              <span className="online-dot" /> SUA PRÓXIMA AVENTURA COMEÇA AQUI
            </div>
            <h1>
              Aprenda a programar.
              <br />
              <em>Uma fase de cada vez.</em>
            </h1>
            <p>
              Do primeiro <code>console.log</code> ao JavaScript avançado:
              teoria, prática e desafios em uma trilha feita para você evoluir
              de verdade.
            </p>
            <div className="landing-actions">
              <Link className="arcade-button" to="/aprender">
                Vamos aprender <ArrowRight size={17} />
              </Link>
              <Link className="landing-lab-link" to="/laboratorio">
                <FlaskConical size={16} /> Testar o laboratório
              </Link>
            </div>
            <div className="landing-promise">
              <span>
                <Check size={14} /> No seu ritmo
              </span>
              <span>
                <Check size={14} /> Do básico ao avançado
              </span>
              <span>
                <Check size={14} /> Laboratório livre
              </span>
            </div>
          </div>
          <div className="landing-hero-art">
            <div className="landing-art-frame">
              <img
                src={pixelArtUrl}
                alt="Mundo pixel art da aventura de codar"
                fetchPriority="high"
              />
              <div className="landing-art-label">
                <span>01</span> MUNDO JAVASCRIPT
              </div>
            </div>
            <div className="landing-mascot-card">
              <Mascot className="landing-mascot" alt="Neto, seu guia na aventura" />
              <div>
                <span>SEU GUIA</span>
                <strong>Neto está com você!</strong>
                <p>Dicas, incentivo e código sem medo.</p>
              </div>
              <Sparkles size={18} />
            </div>
            <span className="landing-pixel-star landing-star-one">✦</span>
            <span className="landing-pixel-star landing-star-two">+</span>
          </div>
          <div className="landing-hero-stats" aria-label="Conteúdo da trilha">
            <span>
              <strong>08</strong> níveis
            </span>
            <span>
              <strong>{totalLessons}</strong> fases
            </span>
            <span>
              <strong>01</strong> linguagem para começar
            </span>
          </div>
        </section>

        <section className="landing-features" id="como-funciona">
          <div className="landing-section-title">
            <span className="landing-kicker">MAIS DO QUE AULAS</span>
            <h2>Um espaço feito para aprender de verdade.</h2>
            <p>
              Entenda a ideia, veja como funciona e pratique com as próprias
              mãos.
            </p>
          </div>
          <div className="landing-feature-grid">
            {features.map(({ icon: Icon, title, description, color }, index) => (
              <article className="landing-feature-card" key={title}>
                <span className={`landing-feature-icon ${color}`}>
                  <Icon size={21} />
                </span>
                <span className="landing-feature-number">
                  0{index + 1} / 03
                </span>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="landing-journey" id="trilha">
          <div className="landing-section-title">
            <span className="landing-kicker">SUA JORNADA</span>
            <h2>JavaScript, do primeiro passo ao próximo nível.</h2>
            <p>
              Oito níveis organizados para construir sua base e avançar com
              confiança.
            </p>
          </div>
          <div className="landing-level-list">
            {levels.map((level) => (
              <div className="landing-level-item" key={level.id}>
                <span>{String(level.id).padStart(2, "0")}</span>
                <strong>{level.title}</strong>
                <small>{level.topics.length + 1} fases</small>
                <Check size={15} />
              </div>
            ))}
          </div>
          <div className="landing-account-note">
            <LockKeyhole size={17} />
            <p>
              Crie uma conta gratuita para abrir as lições e salvar sua
              progressão. O laboratório de testes fica aberto para todo mundo.
            </p>
            <button type="button" onClick={() => setAuthMode("signup")}>
              Criar minha conta
            </button>
          </div>
        </section>

        <section className="landing-lab-callout">
          <span className="landing-lab-icon">
            <FlaskConical size={22} />
          </span>
          <div>
            <span className="landing-kicker">SEM LOGIN. SEM PRESSÃO.</span>
            <h2>Quer testar antes de começar?</h2>
            <p>
              Abra o laboratório, escreva JavaScript e veja o resultado em um
              ambiente isolado. Ele está disponível mesmo sem cadastro.
            </p>
          </div>
          <Link className="landing-outline-button" to="/laboratorio">
            Abrir laboratório <ArrowRight size={16} />
          </Link>
        </section>

        <section className="landing-final-cta">
          <div className="landing-final-spark">
            <Zap size={24} />
          </div>
          <span className="landing-kicker">PLAYER 01, SUA VEZ!</span>
          <h2>Seu próximo superpoder começa com uma linha de código.</h2>
          <p>Entre na trilha e transforme curiosidade em habilidade.</p>
          <Link className="arcade-button" to="/aprender">
            Vamos aprender <ArrowRight size={17} />
          </Link>
        </section>
      </main>

      <footer className="landing-footer">
        <Link to="/" className="footer-brand">
          &lt;/&gt; AprendeaCodar
        </Link>
        <span>Feito com curiosidade e muitas linhas de código.</span>
        <Link to="/laboratorio">Laboratório aberto a todos</Link>
      </footer>

      {authMode && (
        <AuthDialog
          key={authMode}
          initial={authMode}
          open
          onOpenChange={(open) => !open && setAuthMode(null)}
        />
      )}
    </div>
  );
}
