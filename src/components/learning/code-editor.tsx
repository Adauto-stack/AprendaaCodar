import { useCallback, useEffect, useRef, useState } from "react";
import EditorWorker from "monaco-editor/editor/editor.worker.js?worker";
import TypeScriptWorker from "monaco-editor/language/typescript/ts.worker.js?worker";
import { Check, Code2, Globe, Play, RotateCcw, Sparkles, Terminal } from "lucide-react";
import type * as Monaco from "monaco-editor";
import { Button } from "@/components/ui/button";
import { readCodeDraft, saveCodeDraft } from "@/lib/code-drafts";
import { sandboxDocument, type SandboxStorageState } from "@/lib/code-runner";

function isStorageState(value: unknown): value is SandboxStorageState {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;

  const state = value as Record<string, unknown>;
  const isStringMap = (entry: unknown) =>
    !!entry &&
    typeof entry === "object" &&
    !Array.isArray(entry) &&
    Object.values(entry).every((item) => typeof item === "string");

  return isStringMap(state["localStorage"]) && isStringMap(state["sessionStorage"]);
}

type CodeEditorProps = {
  initialCode: string;
  dom?: boolean;
  language?: string;
  persistenceKey?: string;
  onResult?: (code: string, output: string, error: string | null) => void;
};

const MONACO_THEME = "aprendea-codar-dark";

export function CodeEditor({
  initialCode,
  dom = false,
  language = "javascript",
  persistenceKey,
  onResult,
}: CodeEditorProps) {
  const [running, setRunning] = useState(false);
  const [output, setOutput] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState("");
  const [finished, setFinished] = useState(false);
  const [editorReady, setEditorReady] = useState(false);
  const [editorLoadError, setEditorLoadError] = useState<string | null>(null);
  const [formatting, setFormatting] = useState(false);
  const [formatMessage, setFormatMessage] = useState("");
  const [draftMessage, setDraftMessage] = useState("");
  const editorHost = useRef<HTMLDivElement>(null);
  const editor = useRef<Monaco.editor.IStandaloneCodeEditor | null>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const active = useRef("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const codeRef = useRef(initialCode);
  const formattingRef = useRef(false);
  const callback = useRef(onResult);
  const storage = useRef<SandboxStorageState>({
    localStorage: {},
    sessionStorage: {},
  });
  callback.current = onResult;

  const formatEditorCode = useCallback(async () => {
    const currentEditor = editor.current;
    const model = currentEditor?.getModel();
    if (!currentEditor || !model || formattingRef.current) return;

    formattingRef.current = true;
    setFormatting(true);
    setFormatMessage("");

    try {
      const { formatJavaScript } = await import("@/lib/code-format");
      const formatted = await formatJavaScript(currentEditor.getValue());
      const currentValue = currentEditor.getValue();

      if (formatted !== currentValue) {
        currentEditor.executeEdits("prettier", [
          {
            range: model.getFullModelRange(),
            text: formatted,
            forceMoveMarkers: true,
          },
        ]);
      }

      setFormatMessage("Formatado com Prettier");
    } catch (formatError) {
      setFormatMessage(
        formatError instanceof Error
          ? `Não foi possível formatar: ${formatError.message}`
          : "Não foi possível formatar o código.",
      );
    } finally {
      formattingRef.current = false;
      setFormatting(false);
    }
  }, []);

  useEffect(() => {
    let disposed = false;

    async function mountEditor() {
      const monacoGlobal = globalThis as typeof globalThis & {
        MonacoEnvironment?: {
          getWorker: (_moduleId: string, label: string) => Worker;
        };
      };
      monacoGlobal.MonacoEnvironment = {
        getWorker: (_moduleId, label) =>
          label === "javascript" || label === "typescript"
            ? new TypeScriptWorker()
            : new EditorWorker(),
      };

      const monaco = await import("monaco-editor");
      if (disposed || !editorHost.current) return;

      monaco.editor.defineTheme(MONACO_THEME, {
        base: "vs-dark",
        inherit: true,
        rules: [
          { token: "comment", foreground: "817991", fontStyle: "italic" },
          { token: "keyword", foreground: "C792EA" },
          { token: "string", foreground: "C3E88D" },
          { token: "number", foreground: "F78C6C" },
          { token: "delimiter", foreground: "B8B2C8" },
          { token: "identifier", foreground: "E4DDF1" },
        ],
        colors: {
          "editor.background": "#211d2b",
          "editor.foreground": "#e4ddf1",
          "editorLineNumber.foreground": "#71697d",
          "editorLineNumber.activeForeground": "#c8bbdf",
          "editorCursor.foreground": "#c9a7ff",
          "editor.selectionBackground": "#7654a866",
          "editor.inactiveSelectionBackground": "#7654a833",
          "editor.lineHighlightBackground": "#ffffff08",
          "editorIndentGuide.background1": "#ffffff12",
          "editorIndentGuide.activeBackground1": "#b79ada66",
          "editorGutter.background": "#211d2b",
          "editorWidget.background": "#2a2435",
          "editorWidget.border": "#443852",
          "editorSuggestWidget.background": "#2a2435",
          "editorSuggestWidget.border": "#443852",
          "editorSuggestWidget.selectedBackground": "#514064",
          "scrollbarSlider.background": "#ffffff20",
          "scrollbarSlider.hoverBackground": "#ffffff35",
          "scrollbarSlider.activeBackground": "#ffffff45",
        },
      });

      monaco.editor.setTheme(MONACO_THEME);
      let startingCode = initialCode;
      if (persistenceKey) {
        try {
          startingCode = readCodeDraft(persistenceKey, initialCode);
          if (startingCode !== initialCode) {
            setDraftMessage("Rascunho recuperado deste navegador");
          }
        } catch {
          setDraftMessage("Não foi possível recuperar o rascunho local.");
        }
      }

      const instance = monaco.editor.create(editorHost.current, {
        value: startingCode,
        language,
        ariaLabel: "Editor de código",
        automaticLayout: true,
        bracketPairColorization: { enabled: true },
        cursorBlinking: "smooth",
        cursorSmoothCaretAnimation: "on",
        fontFamily: '"Fira Code", monospace',
        fontLigatures: true,
        fontSize: 14,
        lineHeight: 23,
        lineNumbers: "on",
        minimap: { enabled: false },
        padding: { top: 16, bottom: 16 },
        roundedSelection: false,
        scrollBeyondLastLine: false,
        smoothScrolling: true,
        tabSize: 2,
        insertSpaces: true,
        wordWrap: "on",
        renderLineHighlight: "all",
        suggestOnTriggerCharacters: true,
        quickSuggestions: true,
        guides: { bracketPairs: true, indentation: true },
        folding: true,
        fixedOverflowWidgets: true,
        scrollbar: { verticalScrollbarSize: 10, horizontalScrollbarSize: 10 },
      });

      instance.onDidChangeModelContent(() => {
        const value = instance.getValue();
        codeRef.current = value;
        setFinished(false);
        setFormatMessage("");
        if (persistenceKey) {
          try {
            saveCodeDraft(persistenceKey, value);
            setDraftMessage("Rascunho salvo neste navegador");
          } catch {
            setDraftMessage("Não foi possível salvar o rascunho local.");
          }
        }
        callback.current?.(value, "", "Código alterado");
      });

      if (language === "javascript") {
        instance.addAction({
          id: "aprendeacodar.formatWithPrettier",
          label: "Formatar código com Prettier",
          keybindings: [monaco.KeyMod.Shift | monaco.KeyMod.Alt | monaco.KeyCode.KeyF],
          run: formatEditorCode,
        });
      }

      editor.current = instance;
      setEditorReady(true);
    }

    void mountEditor().catch((mountError: unknown) => {
      if (disposed) return;
      setEditorLoadError(
        mountError instanceof Error
          ? mountError.message
          : "O editor de código não pôde ser carregado.",
      );
    });

    return () => {
      disposed = true;
      editor.current?.dispose();
      editor.current = null;
    };
  }, [formatEditorCode, initialCode, language, persistenceKey]);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  function run() {
    const currentCode = editor.current?.getValue();
    if (currentCode === undefined) return;

    if (timer.current) clearTimeout(timer.current);
    setRunning(true);
    setError(null);
    setOutput("");
    setFinished(false);
    codeRef.current = currentCode;
    const id = crypto.randomUUID();
    active.current = id;

    try {
      setPreview(sandboxDocument(currentCode, id, dom, storage.current));
      timer.current = setTimeout(() => {
        active.current = "";
        setPreview("");
        setRunning(false);
        setError("Tempo limite de 2 segundos. Verifique loops infinitos ou tarefas muito longas.");
        callback.current?.(codeRef.current, "", "Tempo limite");
      }, 2000);
    } catch (runError) {
      setRunning(false);
      const message = runError instanceof Error ? runError.message : "Erro de sintaxe.";
      setError(message);
      callback.current?.(codeRef.current, "", message);
    }
  }

  function restoreCode() {
    editor.current?.setValue(initialCode);
    setOutput("");
    setError(null);
    setFinished(false);
    setFormatMessage("");
    callback.current?.(initialCode, "", "Código alterado");
  }

  useEffect(() => {
    const receive = (event: MessageEvent) => {
      if (
        event.source !== frame.current?.contentWindow ||
        event.data?.type !== "code-result" ||
        event.data.runId !== active.current
      ) {
        return;
      }

      if (timer.current) clearTimeout(timer.current);
      active.current = "";
      const text = Array.isArray(event.data.lines)
        ? event.data.lines.slice(0, 200).map(String).join("\n")
        : "";
      const failure = typeof event.data.error === "string" ? event.data.error : null;
      if (isStorageState(event.data.storageState)) {
        storage.current = event.data.storageState;
      }
      setOutput(text);
      setError(failure);
      setRunning(false);
      setFinished(true);
      callback.current?.(codeRef.current, text, failure);
    };

    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, []);

  return (
    <div className="code-editor">
      <div className="editor-top">
        <span className="editor-file-tab">
          <Code2 size={15} />
          <span>aventura.js</span>
          <span className="editor-file-modified" aria-hidden="true" />
        </span>
        <span className="editor-language">{language.toUpperCase()}</span>
        {language === "javascript" && (
          <button
            aria-label="Formatar código com Prettier"
            className="editor-tool-button"
            disabled={!editorReady || formatting}
            onClick={() => void formatEditorCode()}
            title="Formatar com Prettier (Shift+Alt+F)"
            type="button"
          >
            <Sparkles size={14} />
            <span>{formatting ? "Formatando…" : "Formatar"}</span>
          </button>
        )}
        <button
          aria-label="Restaurar código"
          className="editor-icon-button"
          disabled={!editorReady}
          onClick={restoreCode}
          title="Restaurar código inicial"
          type="button"
        >
          <RotateCcw size={14} />
        </button>
      </div>
      <div className="editor-workspace">
        <div aria-label="Área do editor" className="editor-input" ref={editorHost} />
        {!editorReady && !editorLoadError && (
          <div className="editor-loading" role="status">
            Carregando editor…
          </div>
        )}
        {editorLoadError && (
          <div className="editor-load-error" role="alert">
            Não foi possível carregar o editor: {editorLoadError}
          </div>
        )}
      </div>
      <div className="editor-statusbar">
        <span>
          <Code2 size={12} /> {language.toUpperCase()}
        </span>
        <span>UTF-8</span>
        <span>Espaços: 2</span>
        <span className="editor-format-status" role="status">
          {formatMessage || draftMessage}
        </span>
      </div>
      <div className="editor-actions">
        <span>
          {finished && !error ? (
            <>
              <Check size={14} /> Código executado
            </>
          ) : (
            <>Seu próximo poder está a uma linha de distância.</>
          )}
        </span>
        <Button disabled={running || !editorReady} onClick={run}>
          <Play size={14} />
          {running ? "Executando…" : "Executar código"}
        </Button>
      </div>
      <div className="console-header">
        <Terminal size={15} />
        Console
        <span>SAÍDA</span>
      </div>
      <pre role="status" className={error ? "console-output console-error" : "console-output"}>
        {error
          ? `${output}${output ? "\n" : ""}Erro: ${error}`
          : output || "Execute seu código para ver o resultado aqui."}
      </pre>
      {dom && (
        <div className="preview-header">
          <Globe size={15} />
          Mini navegador
          <span>preview.local</span>
        </div>
      )}
      <iframe
        ref={frame}
        title="Visualização isolada do código"
        sandbox="allow-scripts"
        srcDoc={preview || "<!doctype html><p>O resultado da sua página aparecerá aqui.</p>"}
        className={dom ? "code-preview" : "hidden-frame"}
      />
      <p className="sandbox-note">
        Ambiente isolado · sem acesso à sua conta · limite de 2 segundos
        {dom
          ? " · armazenamento isolado em memória entre execuções neste editor · sites externos bloqueados"
          : ""}
      </p>
    </div>
  );
}
