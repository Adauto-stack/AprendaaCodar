import curriculum from './curriculum.json';
import { curriculumSource } from './curriculum-source';
import { parse, type Node } from 'acorn';
import { full } from 'acorn-walk';
import type { PracticeExample } from './curriculum-source';
export type Lesson = { id: number; level: number; number: number; title: string; detail: string; theory: string; theorySections: string[]; examples: PracticeExample[]; example: string; expected: string; expectedOutput: string; additionalTests: string; projectEnvironment: string; challenge: string; hint: string; starter: string; concept: string; project: boolean; megaProject?: boolean };
// Each recipe demonstrates the named topic with deterministic output.
const recipes: [string, string, string][][] = [
[
['console.log("Olá, aventureiro!");','Olá, aventureiro!','console.log'],
['const moedas = 100;\nlet bonus = 50;\nconsole.log(moedas + bonus);','150','const|let'],
['const jogador = "Neto";\nconst vidas = 3;\nconst ativo = true;\nconsole.log(typeof jogador, typeof vidas, typeof ativo);','string number boolean','typeof'],
['const moedas = 17;\nconst jogadores = 5;\nconsole.log(moedas % jogadores);','2','%'],
['let pontos = 100;\npontos += 50;\nconsole.log(pontos);','150','\\+='],
['const pontos = 150;\nconsole.log(pontos >= 100);','true','>='],
['const temChave = true;\nconst portaAberta = false;\nconsole.log(temChave && !portaAberta);','true','&&'],
['const moedas = "25";\nconsole.log(Number(moedas) + 5);','30','Number'],
['const nome = "Neto";\nconsole.log("Bem-vindo, " + nome);','Bem-vindo, Neto','console.log'],
['const nivel = 1;\nconsole.log(`Você está no nível ${nivel}`);','Você está no nível 1','`'],
],
[
['const pontos = 80;\nif (pontos >= 60) console.log("Aprovado");\nelse console.log("Tente de novo");','Aprovado','if'],
['const chave = true;\nconst vidas = 2;\nif (chave) { if (vidas > 0) console.log("Entrou"); }','Entrou','if'],
['const classe = "mago";\nswitch (classe) { case "mago": console.log("Magia"); break; default: console.log("Espada"); }','Magia','switch'],
['const vidas = 3;\nconsole.log(vidas > 0 ? "Jogar" : "Fim");','Jogar','\\?'],
['console.log(Boolean(""), Boolean("JS"), Boolean(0));','false true false','Boolean'],
['let vidas = 3;\nwhile (vidas > 0) { vidas--; }\nconsole.log(vidas);','0','while'],
['let pontos = 0;\ndo { pontos += 10; } while (pontos < 30);\nconsole.log(pontos);','30','do'],
['let soma = 0;\nfor (let i = 1; i <= 5; i++) soma += i;\nconsole.log(soma);','15','for'],
['let soma = 0;\nfor (let i = 1; i <= 5; i++) { if (i === 3) continue; soma += i; }\nconsole.log(soma);','12','continue'],
['let total = 0;\nfor (let i = 0; i < 3; i++) { for (let j = 0; j < 2; j++) total++; }\nconsole.log(total);','6','for'],
],
[
['function saudar() { console.log("Olá, Neto!"); }\nsaudar();','Olá, Neto!','function'],
['function dobro() { return 5 * 2; }\nconsole.log(dobro());','10','function'],
['function dobro(numero) { return numero * 2; }\nconsole.log(dobro(6));','12','function'],
['function somar(a, b) { return a + b; }\nconsole.log(somar(7, 8));','15','somar'],
['function recompensa(pontos) { return pontos + 50; }\nconsole.log(recompensa(100));','150','return'],
['function saudar(nome = "Aventureiro") { return `Olá, ${nome}!`; }\nconsole.log(saudar());','Olá, Aventureiro!','='],
['const triplo = numero => numero * 3;\nconsole.log(triplo(4));','12','=>'],
['let pontos = 10;\nfunction jogar() { let pontos = 50; return pontos; }\nconsole.log(jogar(), pontos);','50 10','let'],
['console.log(somar(2, 3));\nfunction somar(a, b) { return a + b; }','5','function'],
['function executar(callback) { return callback(5); }\nconsole.log(executar(numero => numero * 2));','10','=>'],
],
[
['const inventario = ["espada", "poção"];\nconsole.log(inventario[0]);','espada','\\['],
['const vidas = [1, 2, 3];\nconsole.log(vidas.length);','3','length'],
['const moedas = [10, 20];\nmoedas.push(30);\nconsole.log(moedas.join(", "));','10, 20, 30','push'],
['const itens = ["chave", "espada", "poção"];\nconsole.log(itens.includes("chave"));','true','includes'],
['let soma = 0;\nfor (const moeda of [10, 20, 30]) soma += moeda;\nconsole.log(soma);','60','for'],
['console.log([1, 2, 3].map(n => n * 2).join(", "));','2, 4, 6','map'],
['console.log([10, 30, 50].filter(n => n > 20).join(", "));','30, 50','filter'],
['console.log([10, 30, 50].find(n => n > 20));','30','find'],
['console.log([10, 20, 30].reduce((soma, n) => soma + n, 0));','60','reduce'],
['const jogador = { nome: "Neto", vidas: 3 };\nconsole.log(jogador.nome);','Neto','nome'],
['const jogador = { vidas: 3 };\njogador.vidas += 1;\nconsole.log(jogador.vidas);','4','vidas'],
['console.log(Object.keys({ nome: "Neto", vidas: 3 }).join(", "));','nome, vidas','Object.keys'],
['const produtos = [{ nome: "Poção", preco: 20 }, { nome: "Espada", preco: 50 }];\nconsole.log(produtos.find(p => p.preco > 30).nome);','Espada','find'],
],
[
['const jogador = { vidas: 3 };\njogador.vidas = 4;\nconsole.log(jogador.vidas);','4','const'],
['const [primeiro, segundo] = [10, 20];\nconsole.log(primeiro + segundo);','30','\\['],
['const { nome } = { nome: "Neto", vidas: 3 };\nconsole.log(nome);','Neto','const'],
['const itens = [1, 2];\nconsole.log([...itens, 3].join(", "));','1, 2, 3','\\.\\.\\.'],
['function somar(...numeros) { return numeros.reduce((a, b) => a + b, 0); }\nconsole.log(somar(10, 20, 30));','60','\\.\\.\\.'],
['const jogador = {};\nconsole.log(jogador.equipamento?.nome);','undefined','\\?\\.'],
['const vidas = 0;\nconsole.log(vidas ?? 3);','0','\\?\\?'],
['const nome = "";\nconsole.log(nome || "Aventureiro");','Aventureiro','\\|\\|'],
['console.log("  JavaScript  ".trim().toUpperCase());','JAVASCRIPT','trim'],
['// Em um projeto: export em um arquivo e import em outro.\n// Aqui simulamos um módulo com import dinâmico.\nconst modulo = await import("data:text/javascript,export const pontos = 50;");\nconsole.log(modulo.pontos);','50','import'],
['const data = new Date("2026-01-01T00:00:00Z");\nconsole.log(data.getUTCFullYear());','2026','Date'],
['const unicos = new Set([1, 1, 2, 3]);\nconsole.log(unicos.size);','3','Set'],
],
[
['class Jogador { constructor(nome) { this.nome = nome; } }\nconsole.log(new Jogador("Neto").nome);','Neto','class'],
['class Moeda { valor = 10; }\nconsole.log(new Moeda().valor);','10','class'],
['class Jogador { constructor(vidas) { this.vidas = vidas; } }\nconsole.log(new Jogador(3).vidas);','3','constructor'],
['class Jogador { vidas = 3; ganharVida() { this.vidas++; } }\nconst jogador = new Jogador();\njogador.ganharVida();\nconsole.log(jogador.vidas);','4','class'],
['const jogador = { nome: "Neto", saudar() { return this.nome; } };\nconsole.log(jogador.saudar());','Neto','this'],
['class Cofre { #moedas = 50; saldo() { return this.#moedas; } }\nconsole.log(new Cofre().saldo());','50','#'],
['class Jogador { get nivel() { return 1; } }\nconsole.log(new Jogador().nivel);','1','get'],
['class Personagem { poder() { return 10; } }\nclass Mago extends Personagem { poder() { return super.poder() + 20; } }\nconsole.log(new Mago().poder());','30','extends'],
['class Personagem { falar() { return "Olá"; } }\nclass Mago extends Personagem { falar() { return "Abracadabra"; } }\nconsole.log(new Mago().falar());','Abracadabra','extends'],
['const espada = { dano: 20 };\nconst jogador = { arma: espada };\nconsole.log(jogador.arma.dano);','20','arma'],
],
[
['const titulo = document.createElement("h1");\ntitulo.textContent = "Minha aventura";\ndocument.body.append(titulo);\nconsole.log(titulo.textContent);','Minha aventura','document'],
['document.body.innerHTML = \'<h1 id="titulo">Olá, DOM!</h1>\';\nconsole.log(document.querySelector("#titulo").textContent);','Olá, DOM!','querySelector'],
['document.body.innerHTML = "<p>Antes</p>";\nconst texto = document.querySelector("p");\ntexto.textContent = "Depois";\nconsole.log(texto.textContent);','Depois','textContent'],
['document.body.innerHTML = "<h1>Aventura</h1>";\nconst titulo = document.querySelector("h1");\ntitulo.style.color = "purple";\nconsole.log(titulo.style.color);','purple','style'],
['const botao = document.createElement("button");\nbotao.textContent = "Ganhar moeda";\nbotao.onclick = () => console.log("+10 moedas");\ndocument.body.append(botao);\nbotao.click();','+10 moedas','click'],
['const botao = document.createElement("button");\nbotao.textContent = "Começar";\nbotao.addEventListener("click", () => console.log("Jogo iniciado"));\ndocument.body.append(botao);\nbotao.click();','Jogo iniciado','addEventListener'],
['const botao = document.createElement("button");\nbotao.addEventListener("click", evento => console.log(evento.type));\nbotao.click();','click','type'],
['const texto = JSON.stringify({ vidas: 3 });\nconsole.log(JSON.parse(texto).vidas);','3','JSON'],
['// Armazenamento bloqueado no navegador isolado.\n// No seu navegador: localStorage.setItem("vidas", "3");\n// Pratique a conversão do valor lido:\nconsole.log(Number("3") + 1);','4','Number'],
['// Em uma página real, sessionStorage dura a sessão da aba.\n// O ambiente de aula é isolado: simulamos o valor retornado.\nconst valorDaSessao = "Neto";\nconsole.log(valorDaSessao);','Neto','const'],
['try { throw new Error("Sem moedas"); }\ncatch (erro) { console.log(erro.message); }','Sem moedas','catch'],
['const pontos = [10, 20, 30];\n// Inspecione cada etapa e encontre a soma.\nconsole.log(pontos.reduce((a, b) => a + b, 0));','60','console.log'],
],
[
['console.log("Primeiro");\nconsole.log("Segundo");','Primeiro\nSegundo','console.log'],
['const resultado = await Promise.resolve("Pronto");\nconsole.log(resultado);','Pronto','await'],
['await new Promise(resolve => setTimeout(resolve, 100));\nconsole.log("Tempo esgotado");','Tempo esgotado','setTimeout'],
['const mensagens = [];\nsetTimeout(() => mensagens.push("timer"), 0);\nmensagens.push("síncrono");\nawait Promise.resolve().then(() => mensagens.push("promise"));\nawait new Promise(resolve => setTimeout(resolve, 20));\nconsole.log(mensagens.join(", "));','síncrono, promise, timer','setTimeout'],
['function terceiro() { return "Fim"; }\nfunction segundo() { return terceiro(); }\nfunction primeiro() { return segundo(); }\nconsole.log(primeiro());','Fim','function'],
['const recompensa = new Promise(resolve => resolve(50));\nconsole.log(await recompensa);','50','Promise'],
['await Promise.resolve(10).then(n => console.log(n * 2));','20','then'],
['async function buscar() { return 50; }\nconsole.log(await buscar());','50','async'],
['const resposta = await fetch(\'data:application/json,{"pontos":50}\');\nconst dados = await resposta.json();\nconsole.log(dados.pontos);','50','fetch'],
['// GET consulta; POST cria; PUT substitui; PATCH altera; DELETE remove.\nconst requisicao = { method: "GET", recurso: "/jogadores" };\nconsole.log(requisicao.method);','GET','GET'],
['try { await Promise.reject(new Error("Falha na busca")); }\ncatch (erro) { console.log(erro.message); }','Falha na busca','catch'],
['const resposta = await fetch(\'data:application/json,{"nome":"Neto"}\');\nconst jogador = await resposta.json();\nconsole.log(jogador.nome);','Neto','json'],
],
];
let nextId = 0;
export const levels = curriculum.map((level, index) => {
 const guideLevel = curriculumSource.levels.find((item) => item.id === level.id);
 if (!guideLevel) throw new Error(`O guia não contém o nível ${level.id}.`);
 if (guideLevel.lessons.length !== level.topics.length) {
  throw new Error(`O nível ${level.id} tem quantidades diferentes de aulas no guia e no currículo.`);
 }
 const lessons: Lesson[] = level.topics.map((topic, number) => {
  const guideLesson = guideLevel.lessons[number];
  if (!guideLesson) throw new Error(`O guia não contém a aula ${number + 1} do nível ${level.id}.`);
  const recipe = recipes[index]?.[number] ?? ['console.log("Pronto");','Pronto','console.log'];
  const firstExample = guideLesson.examples[0];
  if (!firstExample) throw new Error(`A aula "${guideLesson.title}" está sem exemplo prático.`);
  return {id: ++nextId, level: level.id, number: number + 1, title: guideLesson.title, detail: topic.detail, theory: guideLesson.theory, theorySections: guideLesson.theorySections, examples: guideLesson.examples, example: firstExample.code, expected: firstExample.expectedOutput, expectedOutput: guideLesson.expectedOutput, additionalTests: guideLesson.additionalTests, projectEnvironment: '', concept: recipe[2], challenge: guideLesson.challenge, hint: guideLesson.hint, starter: `// Missão: ${guideLesson.title}\n// Planeje os dados, o processamento e a saída.\n\n`, project: false};
 });
 const projects: [string,string,string][] = [
 ['const a = 12;\nconst b = 4;\nconsole.log(a + b, a - b, a * b, a / b);','16 8 48 3','\\+'],
 ['const notas = [7, 9, 5];\nlet soma = 0;\nfor (const nota of notas) soma += nota;\nconst media = soma / notas.length;\nconsole.log(media >= 7 ? "Aprovado" : "Recuperação");','Aprovado','for'],
 ['function media(notas) { return notas.reduce((a, b) => a + b, 0) / notas.length; }\nconsole.log(media([7, 8, 9]));','8','function'],
 ['const produtos = [{ nome: "Poção", preco: 20 }, { nome: "Espada", preco: 50 }];\nprodutos.push({ nome: "Chave", preco: 10 });\nconsole.log(produtos.filter(p => p.preco <= 20).map(p => p.nome).join(", "));','Poção, Chave','filter'],
 ['const tarefas = [{ nome: "Estudar", feita: true }, { nome: "Praticar", feita: false }];\nconsole.log(tarefas.filter(t => !t.feita).map(t => t.nome).join(", "));','Praticar','filter'],
 ['class Funcionario { constructor(nome) { this.nome = nome; } }\nclass Programador extends Funcionario { cargo() { return "Dev"; } }\nconst pessoa = new Programador("Neto");\nconsole.log(pessoa.nome, pessoa.cargo());','Neto Dev','extends'],
 ['const tarefas = ["Estudar JS", "Praticar"];\nconst lista = document.createElement("ul");\nfor (const tarefa of tarefas) { const item = document.createElement("li"); item.textContent = tarefa; lista.append(item); }\ndocument.body.append(lista);\nconsole.log(lista.children.length);','2','document'],
 ['async function buscarJogador() { const resposta = await fetch(\'data:application/json,{"nome":"Neto","pontos":100}\'); return resposta.json(); }\ntry { const jogador = await buscarJogador(); console.log(jogador.nome, jogador.pontos); } catch (erro) { console.log("Falha na busca"); }','Neto 100','async'],
 ];
 const recipe = projects[index] ?? ['console.log("Fim");','Fim','console.log'];
 const projectTheory = [guideLevel.overview, guideLevel.project.objective].filter(Boolean);
 lessons.push({ id: ++nextId, level: level.id, number: lessons.length + 1, title: 'Mini-projeto', detail: guideLevel.project.title, theory: projectTheory.join('\n\n'), theorySections: projectTheory, examples: [], example: guideLevel.project.starterCode, expected: guideLevel.project.expectedOutput, expectedOutput: guideLevel.project.expectedOutput, additionalTests: guideLevel.project.tests, projectEnvironment: guideLevel.project.environment, concept: recipe[2], challenge: [guideLevel.project.objective, guideLevel.project.environment, guideLevel.project.requirements].filter(Boolean).join('\n\n'), hint: guideLevel.project.hint, starter: guideLevel.project.starterCode || '// Seu mini-projeto começa aqui.\n\n', project: true });
 return { ...level, lessons };
});
const levelLessons = levels.flatMap(level => level.lessons);
export const megaProject: Lesson = {
 id: ++nextId,
 level: 8,
 number: (levels.at(-1)?.lessons.length ?? 0) + 1,
 title: 'Academia Interativa de Aprendizagem',
 detail: 'Projeto geral de revisão dos oito níveis.',
 theory: curriculumSource.finalProject.objective,
 theorySections: [curriculumSource.finalProject.objective],
 examples: [{
  title: 'Modelo inicial de uma fase',
  code: 'const fase = { id: "js-1-1", nivel: 1, titulo: "Primeiros passos", resposta: "7" };\nconsole.log(fase.titulo);',
  explanation: 'Um objeto pode reunir os dados de uma fase. A propriedade resposta pode guardar a resposta esperada para uma pergunta.',
  expectedOutput: 'Primeiros passos',
 }],
 example: 'const trilha = { niveis: 8, aulasConcluidas: 0 };\nconst progresso = Math.round(trilha.aulasConcluidas / 8 * 100);\nconsole.log(`Níveis: ${trilha.niveis} | Progresso: ${progresso}%`);',
 expected: 'Níveis: 8 | Progresso: 0%',
 expectedOutput: curriculumSource.finalProject.expectedOutput,
 additionalTests: curriculumSource.finalProject.tests,
 projectEnvironment: 'Navegador isolado com HTML, CSS, módulos ES e armazenamento em memória. A rede externa é bloqueada; use uma função simulada para buscar dados.',
 concept: 'niveis|progresso|console\\.log',
 challenge: curriculumSource.finalProject.specification,
 hint: curriculumSource.finalProject.hint,
 starter: '// Projeto geral: Academia Interativa de Aprendizagem\n// Comece modelando cursos, níveis, aulas e progresso.\n\n',
 project: true,
 megaProject: true,
};
export const lessons = [...levelLessons, megaProject];
export const totalLessons = lessons.length;
export function canOpenLesson(id: number, completed: number[]) { return id === 1 || completed.includes(id - 1) || completed.includes(id); }
export function levelProgress(level: number, completed: number[]) { const list = levels.find(l => l.id === level)?.lessons ?? []; return { done: list.filter(l => completed.includes(l.id)).length, total: list.length }; }
type AstNode = Node & {
 name?: string;
 operator?: string;
 kind?: string;
 computed?: boolean;
 optional?: boolean;
 value?: unknown;
 callee?: Node;
 property?: Node;
 object?: Node;
 arguments?: Node[];
 expressions?: Node[];
 declarations?: { id: Node }[];
 id?: Node;
 init?: Node | null;
 left?: Node;
 right?: Node;
 test?: Node | null;
 body?: Node;
 async?: boolean;
 superClass?: Node;
 discriminant?: Node;
 key?: Node;
 consequent?: Node;
};

function nodeNames(node: Node | null | undefined) {
 const names = new Set<string>();
 if (!node) return names;
 full(node, (child) => {
  if (child.type === 'Identifier') {
   const identifier = child as AstNode;
   if (identifier.name) names.add(identifier.name);
  }
 });
 return names;
}

function expressionName(node: Node | undefined): string {
 if (!node) return '';
 if (node.type === 'Identifier') return (node as AstNode).name ?? '';
 if (node.type === 'MemberExpression') {
  const member = node as AstNode;
  const objectName = expressionName(member.object);
  const property = member.property as AstNode | undefined;
  const propertyName = property?.name ?? (typeof property?.value === 'string' ? property.value : '');
  return objectName && propertyName ? `${objectName}.${propertyName}` : '';
 }
 return '';
}

function hasDynamicValue(node: Node) {
 let dynamic = false;
 full(node, (child) => {
  const candidate = child as AstNode;
  if (
   child.type === 'Identifier' ||
   child.type === 'BinaryExpression' ||
   child.type === 'UnaryExpression' ||
   child.type === 'UpdateExpression' ||
   child.type === 'CallExpression' ||
   child.type === 'MemberExpression' ||
   child.type === 'ConditionalExpression' ||
   (child.type === 'TemplateLiteral' && (candidate.expressions?.length ?? 0) > 0)
  ) dynamic = true;
 });
 return dynamic;
}

function containsArithmetic(node: Node) {
 let arithmetic = false;
 full(node, (child) => {
  const candidate = child as AstNode;
  if (
   child.type === 'BinaryExpression' ||
   (child.type === 'AssignmentExpression' && ['+=', '-=', '*=', '/=', '%='].includes(candidate.operator ?? ''))
  ) arithmetic = true;
 });
 return arithmetic;
}

function loopUsesItsVariable(loop: Node) {
 const candidate = loop as AstNode;
 const body = candidate.body;
 if (!body) return false;
 let variables = new Set<string>();
 if (loop.type === 'ForStatement' && candidate.init?.type === 'VariableDeclaration') {
  const declarations = (candidate.init as AstNode).declarations ?? [];
  variables = new Set(declarations.flatMap(({ id }) => [...nodeNames(id)]));
 } else if (loop.type === 'ForInStatement' || loop.type === 'ForOfStatement') {
  variables = nodeNames(candidate.left);
 } else if (loop.type === 'WhileStatement' || loop.type === 'DoWhileStatement') {
  variables = nodeNames(candidate.test);
 }
 if (!variables.size) return false;
 const bodyNames = nodeNames(body);
 return [...variables].some((name) => bodyNames.has(name));
}

function requiredTechniqueIsPresent(concept: string, nodeTypes: Set<string>, operators: Set<string>, calls: Set<string>, members: Set<string>, kinds: Set<string>, strings: Set<string>, properties: Set<string>, identifiers: Set<string>) {
 const normalized = concept.replaceAll('\\', '');
 if (normalized.includes('console.log')) return calls.has('console.log');
 if (normalized === 'const|let') return kinds.has('const') || kinds.has('let');
 if (normalized === 'const') return kinds.has('const');
 if (normalized === 'let') return kinds.has('let');
 if (normalized === 'typeof') return operators.has('typeof');
 if (normalized === '%') return operators.has('%');
 if (normalized === '+=') return operators.has('+=');
 if (normalized === '>=') return operators.has('>=');
 if (normalized === '&&') return operators.has('&&');
 if (normalized === 'Number') return calls.has('Number');
 if (normalized === '`') return nodeTypes.has('TemplateLiteral');
 if (normalized === 'if') return nodeTypes.has('IfStatement');
 if (normalized === 'switch') return nodeTypes.has('SwitchStatement');
 if (normalized === '?') return nodeTypes.has('ConditionalExpression');
 if (normalized === 'Boolean') return calls.has('Boolean');
 if (normalized === 'while') return nodeTypes.has('WhileStatement');
 if (normalized === 'do') return nodeTypes.has('DoWhileStatement');
 if (normalized === 'for') return nodeTypes.has('ForStatement') || nodeTypes.has('ForOfStatement');
 if (normalized === 'continue') return nodeTypes.has('ContinueStatement') && nodeTypes.has('BreakStatement');
 if (normalized === 'function') return nodeTypes.has('FunctionDeclaration') || nodeTypes.has('FunctionExpression');
 if (normalized === 'somar') return identifiers.has('somar');
 if (normalized === 'return') return nodeTypes.has('ReturnStatement');
 if (normalized === '=') return nodeTypes.has('AssignmentPattern');
 if (normalized === '=>') return nodeTypes.has('ArrowFunctionExpression');
 if (normalized === '[') return nodeTypes.has('ArrayExpression') || nodeTypes.has('ArrayPattern') || nodeTypes.has('MemberExpression');
 if (normalized === 'length') return members.has('length');
 if (normalized === 'push') return members.has('push');
 if (normalized === 'includes') return members.has('includes');
 if (normalized === 'map') return members.has('map');
 if (normalized === 'filter') return members.has('filter');
 if (normalized === 'find') return members.has('find') || members.has('findIndex');
 if (normalized === 'reduce') return members.has('reduce');
 if (normalized === 'nome') return members.has('nome') || properties.has('nome');
 if (normalized === 'vidas') return members.has('vidas') || properties.has('vidas');
 if (normalized === 'Object.keys') return calls.has('Object.keys');
 if (normalized === '...') return nodeTypes.has('SpreadElement') || nodeTypes.has('RestElement');
 if (normalized === '?.') return [...nodeTypes].some((type) => type === 'MemberExpression') && kinds.has('optional-member');
 if (normalized === '??') return operators.has('??');
 if (normalized === '||') return operators.has('||');
 if (normalized === 'trim') return members.has('trim');
 if (normalized === 'import') return nodeTypes.has('ImportExpression');
 if (normalized === 'Date') return calls.has('Date') || calls.has('new Date');
 if (normalized === 'Set') return calls.has('Set') || calls.has('new Set');
 if (normalized === 'Promise') return calls.has('new Promise') || calls.has('Promise.resolve');
 if (normalized === 'class') return nodeTypes.has('ClassDeclaration') || nodeTypes.has('ClassExpression');
 if (normalized === 'constructor') return properties.has('constructor');
 if (normalized === 'this') return nodeTypes.has('ThisExpression');
 if (normalized === '#') return nodeTypes.has('PrivateIdentifier');
 if (normalized === 'get') return kinds.has('get');
 if (normalized === 'extends') return nodeTypes.has('ClassDeclaration') && kinds.has('class-extends');
 if (normalized === 'arma') return members.has('arma') || properties.has('arma');
 if (normalized === 'document') return calls.has('document.createElement') || calls.has('document.querySelector') || properties.has('document');
 if (normalized === 'querySelector') return members.has('querySelector');
 if (normalized === 'textContent') return members.has('textContent');
 if (normalized === 'style') return members.has('style');
 if (normalized === 'click') return members.has('click') || members.has('onclick');
 if (normalized === 'addEventListener') return members.has('addEventListener');
 if (normalized === 'type') return members.has('type') || properties.has('type');
 if (normalized === 'JSON') return calls.has('JSON.parse') || calls.has('JSON.stringify');
 if (normalized === 'catch') return nodeTypes.has('CatchClause');
 if (normalized === 'await') return nodeTypes.has('AwaitExpression');
 if (normalized === 'setTimeout') return calls.has('setTimeout');
 if (normalized === 'then') return members.has('then');
 if (normalized === 'async') return kinds.has('async');
 if (normalized === 'fetch') return calls.has('fetch');
 if (normalized === 'GET') return properties.has('GET') || (calls.has('fetch') && strings.has('GET'));
 if (normalized === 'json') return members.has('json');
 if (normalized === '+') return operators.has('+');
 return false;
}

export function validateResult(lesson: Lesson, code: string, output: string) {
 const normalizeOutput = (value: string) => value.replace(/\r\n/g, '\n').replace(/\n+$/, '');
 if (!lesson.megaProject && normalizeOutput(output) !== normalizeOutput(lesson.expectedOutput)) return false;

 let program: Node;
 try {
  program = parse(code, { ecmaVersion: 'latest', sourceType: 'module', allowAwaitOutsideFunction: true }) as Node;
 } catch {
  return false;
 }

 const nodeTypes = new Set<string>();
 const operators = new Set<string>();
 const calls = new Set<string>();
 const members = new Set<string>();
 const kinds = new Set<string>();
 const strings = new Set<string>();
 const properties = new Set<string>();
 const identifiers = new Set<string>();
 const computedVariables = new Set<string>();
 const consoleOutputIdentifiers = new Set<string>();
 const declaredFunctions = new Set<string>();
 const computedFunctions = new Set<string>();
 let dynamicConsoleOutput = false;
 let computedConsoleOutput = false;
 let consoleLogCount = 0;
 let meaningfulConditional = false;
 let meaningfulSwitch = false;
 let loopWithUsedVariable = false;
 let nestedLoops = false;
 let nestedIfs = false;

 full(program, (node) => {
  nodeTypes.add(node.type);
  const candidate = node as AstNode;
  if (node.type === 'Identifier' && candidate.name) identifiers.add(candidate.name);
  if (node.type === 'FunctionDeclaration' && candidate.id) {
   const name = (candidate.id as AstNode).name;
   if (name) {
    declaredFunctions.add(name);
    if (candidate.body && containsArithmetic(candidate.body)) computedFunctions.add(name);
   }
  }
  if (node.type === 'VariableDeclarator' && candidate.id && candidate.init &&
   ['ArrowFunctionExpression', 'FunctionExpression'].includes(candidate.init.type)) {
   const name = (candidate.id as AstNode).name;
   if (name) {
    declaredFunctions.add(name);
    if (containsArithmetic(candidate.init)) computedFunctions.add(name);
   }
  }
  if (node.type === 'VariableDeclarator' && candidate.id && candidate.init && containsArithmetic(candidate.init)) {
   for (const name of nodeNames(candidate.id)) computedVariables.add(name);
  }
  if (node.type === 'AssignmentExpression' && candidate.left && candidate.operator && (
   ['+=', '-=', '*=', '/=', '%='].includes(candidate.operator) ||
   (candidate.operator === '=' && candidate.right && containsArithmetic(candidate.right))
  )) {
   for (const name of nodeNames(candidate.left)) computedVariables.add(name);
  }
  if (candidate.operator) operators.add(candidate.operator);
  if (node.type === 'VariableDeclaration' && candidate.kind) kinds.add(candidate.kind);
  if (node.type === 'FunctionDeclaration' || node.type === 'FunctionExpression' || node.type === 'ArrowFunctionExpression') {
   if (candidate.async) kinds.add('async');
  }
  if (node.type === 'MemberExpression') {
   const property = candidate.property as AstNode | undefined;
   if (property?.name) members.add(property.name);
   if (candidate.optional) kinds.add('optional-member');
  }
  if (node.type === 'Property' || node.type === 'MethodDefinition') {
   const key = candidate.key as AstNode | undefined;
   if (key?.name) properties.add(key.name);
   if (typeof key?.value === 'string') properties.add(key.value);
   if (node.type === 'MethodDefinition' && key?.name === 'constructor') properties.add('constructor');
   if (node.type === 'Property' && key?.name === 'method' && (candidate.value as AstNode | undefined)?.value === 'GET') properties.add('GET');
   if (node.type === 'MethodDefinition' && candidate.kind) kinds.add(candidate.kind);
  }
  if (node.type === 'ClassDeclaration' || node.type === 'ClassExpression') {
   if (candidate.superClass) kinds.add('class-extends');
  }
  if (node.type === 'Literal' && typeof candidate.value === 'string') strings.add(candidate.value);
  if (node.type === 'CallExpression' || node.type === 'NewExpression') {
   const name = expressionName(candidate.callee);
   if (name) calls.add(node.type === 'NewExpression' ? `new ${name}` : name);
   if (name === 'console.log') {
    consoleLogCount += 1;
    for (const argument of candidate.arguments ?? []) {
     if (hasDynamicValue(argument)) dynamicConsoleOutput = true;
     if (containsArithmetic(argument)) computedConsoleOutput = true;
     for (const name of nodeNames(argument)) consoleOutputIdentifiers.add(name);
    }
   }
  }
  if (node.type === 'IfStatement' && candidate.test && nodeNames(candidate.test).size > 0) meaningfulConditional = true;
  if (node.type === 'IfStatement' && candidate.consequent) {
   full(candidate.consequent, (nested) => {
    if (nested.type === 'IfStatement') nestedIfs = true;
   });
  }
  if (node.type === 'SwitchStatement' && candidate.discriminant && nodeNames(candidate.discriminant).size > 0) meaningfulSwitch = true;
  if (['ForStatement', 'ForInStatement', 'ForOfStatement', 'WhileStatement', 'DoWhileStatement'].includes(node.type)) {
   if (loopUsesItsVariable(node)) loopWithUsedVariable = true;
   const body = candidate.body;
   if (body) full(body, (nested) => {
    if (['ForStatement', 'ForInStatement', 'ForOfStatement', 'WhileStatement', 'DoWhileStatement'].includes(nested.type)) nestedLoops = true;
   });
  }
 });

  const allowsForEach = /itera/i.test(lesson.title);
  const title = lesson.title.toLowerCase();
  const isLocalStorageLesson = lesson.level === 7 && title === "localstorage";
  const isSessionStorageLesson = lesson.level === 7 && title === "sessionstorage";
  const isTimerLesson = lesson.level === 8 && title === "settimeout e setinterval";
  const isAsyncOrderLesson = lesson.level === 8 && title === "código assíncrono";
  const isEventLoopLesson = lesson.level === 8 && title === "event loop";
  const isSynchronousLesson = lesson.level === 8 && title === "código síncrono";
  const isCallStackLesson = lesson.level === 8 && title === "call stack";
  const isPromiseLesson = lesson.level === 8 && title === "promises";
  const isThenChainLesson = lesson.level === 8 && title === "then, catch e finally";
  const isAsyncAwaitLesson = lesson.level === 8 && title === "async e await";
  const isFetchLesson = lesson.level === 8 && title === "fetch api";
  const isRestApiLesson = lesson.level === 8 && title === "apis rest";
  const isAsyncErrorLesson =
    lesson.level === 8 && title === "tratamento de erros assíncronos";
  const isResponseLesson = lesson.level === 8 && title === "manipulação de respostas";
  const isDebuggingLesson = lesson.level === 7 && title === "debugging";
  const required =
    requiredTechniqueIsPresent(
      lesson.concept,
      nodeTypes,
      operators,
      calls,
      members,
      kinds,
      strings,
      properties,
      identifiers,
    ) ||
    (allowsForEach && members.has("forEach")) ||
    (isLocalStorageLesson &&
      calls.has("localStorage.setItem") &&
      calls.has("localStorage.getItem") &&
      declaredFunctions.size >= 2) ||
    (isSessionStorageLesson &&
      calls.has("sessionStorage.setItem") &&
      calls.has("sessionStorage.getItem") &&
      calls.has("Number") &&
      declaredFunctions.size >= 2) ||
    (isTimerLesson &&
      calls.has("setInterval") &&
      calls.has("clearInterval")) ||
    (isAsyncOrderLesson && calls.has("setTimeout")) ||
    (isEventLoopLesson &&
      calls.has("setTimeout") &&
      calls.has("queueMicrotask")) ||
    (isSynchronousLesson &&
      declaredFunctions.size > 0 &&
      [...declaredFunctions].some((name) => calls.has(name))) ||
    (isCallStackLesson &&
      declaredFunctions.size >= 3 &&
      [...declaredFunctions].some((name) => calls.has(name))) ||
    (isPromiseLesson &&
      calls.has("new Promise") &&
      calls.has("setTimeout")) ||
    (isThenChainLesson &&
      members.has("then") &&
      members.has("catch") &&
      members.has("finally")) ||
    (isAsyncAwaitLesson &&
      nodeTypes.has("AwaitExpression") &&
      kinds.has("async")) ||
    (isFetchLesson &&
      calls.has("fetch") &&
      nodeTypes.has("AwaitExpression") &&
      members.has("json")) ||
    (isRestApiLesson &&
      properties.has("method") &&
      [...strings].some((method) =>
        ["GET", "POST", "PUT", "PATCH", "DELETE"].includes(method),
      )) ||
    (isAsyncErrorLesson &&
      nodeTypes.has("AwaitExpression") &&
      nodeTypes.has("CatchClause")) ||
    (isResponseLesson &&
      calls.has("Array.isArray") &&
      members.has("map") &&
      members.has("filter")) ||
    (isDebuggingLesson &&
      operators.has("+") &&
      operators.has("/") &&
      [...computedFunctions].some((name) => calls.has(name)));
  const enoughStaticPrints =
    lesson.concept === "console.log" &&
    consoleLogCount >= normalizeOutput(lesson.expectedOutput).split("\n").length;
  const calledFunctionWithOutput =
    [...declaredFunctions].some((name) => calls.has(name)) && consoleLogCount > 0;
  const meaningfulSolution =
    dynamicConsoleOutput ||
    meaningfulConditional ||
    meaningfulSwitch ||
    loopWithUsedVariable ||
    enoughStaticPrints ||
    calledFunctionWithOutput ||
    ((isTimerLesson ||
      isAsyncOrderLesson ||
      isEventLoopLesson ||
      isPromiseLesson ||
      isThenChainLesson) &&
      consoleLogCount > 0);
  const usesComputedOutput =
    computedConsoleOutput ||
    [...computedVariables].some((name) => consoleOutputIdentifiers.has(name)) ||
    [...computedFunctions].some((name) => consoleOutputIdentifiers.has(name));
  const requiresComputedOutput =
    /n[aã]o.{0,80}(?:diretamente|fix[oa]|no c[oó]digo)/i.test(
      lesson.challenge,
    );
  const topicStructure = !(
    (lesson.level === 1 &&
      title === "operadores aritméticos" &&
      !["*", "%", "/"].every((operator) => operators.has(operator))) ||
    (lesson.level === 1 &&
      title === "operadores de atribuição" &&
      !["+=", "-=", "*="].every((operator) => operators.has(operator))) ||
    (lesson.level === 1 &&
      title === "entrada e saída" &&
      !(
        calls.has("Number") &&
        calls.has("Number.isFinite") &&
        operators.has("&&") &&
        operators.has(">") &&
        usesComputedOutput
      )) ||
    (lesson.level === 2 && title === "condicional composta" && !nestedIfs) ||
    (isLocalStorageLesson &&
      !(calls.has("localStorage.setItem") && calls.has("localStorage.getItem"))) ||
    (isSessionStorageLesson &&
      !(
        calls.has("sessionStorage.setItem") &&
        calls.has("sessionStorage.getItem") &&
        calls.has("Number")
      )) ||
    (isTimerLesson &&
      !(calls.has("setInterval") && calls.has("clearInterval"))) ||
    (isAsyncOrderLesson && !calls.has("setTimeout")) ||
    (isEventLoopLesson &&
      !(calls.has("setTimeout") && calls.has("queueMicrotask"))) ||
    (isSynchronousLesson &&
      !(
        declaredFunctions.size > 0 &&
        [...declaredFunctions].some((name) => calls.has(name))
      )) ||
    (isCallStackLesson &&
      !(
        declaredFunctions.size >= 3 &&
        [...declaredFunctions].some((name) => calls.has(name))
      )) ||
    (isPromiseLesson &&
      !(calls.has("new Promise") && calls.has("setTimeout"))) ||
    (isThenChainLesson &&
      !(members.has("then") && members.has("catch") && members.has("finally"))) ||
    (isAsyncAwaitLesson &&
      !(nodeTypes.has("AwaitExpression") && kinds.has("async"))) ||
    (isFetchLesson &&
      !(
        calls.has("fetch") &&
        nodeTypes.has("AwaitExpression") &&
        members.has("json")
      )) ||
    (isRestApiLesson &&
      !(
        properties.has("method") &&
        [...strings].some((method) =>
          ["GET", "POST", "PUT", "PATCH", "DELETE"].includes(method),
        )
      )) ||
    (isAsyncErrorLesson &&
      !(nodeTypes.has("AwaitExpression") && nodeTypes.has("CatchClause"))) ||
    (isResponseLesson &&
      !(
        calls.has("Array.isArray") &&
        members.has("map") &&
        members.has("filter")
      )) ||
    (isDebuggingLesson &&
      !(
        operators.has("+") &&
        operators.has("/") &&
        [...computedFunctions].some((name) => calls.has(name))
      ))
  );
  if (lesson.megaProject) {
    const hasCatalogAndProgress =
      nodeTypes.has("ArrayExpression") && nodeTypes.has("ObjectExpression");
    const hasDomInterface =
      (calls.has("document.createElement") ||
        calls.has("document.querySelector")) &&
      calls.has("addEventListener");
    const hasPersistence =
      calls.has("localStorage.setItem") &&
      calls.has("JSON.stringify") &&
      calls.has("JSON.parse");
    const hasAsyncData =
      (calls.has("fetch") ||
        calls.has("requisitarTeste") ||
        calls.has("requisitar")) &&
      (nodeTypes.has("AwaitExpression") || kinds.has("async"));
    const hasSearchAndFunctions =
      members.has("filter") &&
      (nodeTypes.has("FunctionDeclaration") ||
        nodeTypes.has("ArrowFunctionExpression"));
    return (
      hasCatalogAndProgress &&
      hasDomInterface &&
      hasPersistence &&
      hasAsyncData &&
      hasSearchAndFunctions
    );
  }
  if (lesson.project) {
    const hasLoop =
      [
        "ForStatement",
        "ForInStatement",
        "ForOfStatement",
        "WhileStatement",
        "DoWhileStatement",
      ].some((type) => nodeTypes.has(type)) && loopWithUsedVariable;
    const hasFunction =
      nodeTypes.has("FunctionDeclaration") ||
      nodeTypes.has("FunctionExpression") ||
      nodeTypes.has("ArrowFunctionExpression");
    const hasNumberConversion = [...calls].some(
      (name) => name === "Number" || name.startsWith("Number."),
    );
    const projectStructure = {
      1:
        hasNumberConversion &&
        operators.has("&&") &&
        nodeTypes.has("TemplateLiteral") &&
        [...operators].some((operator) =>
          ["===", "!==", ">", "<", ">=", "<="].includes(operator),
        ),
      2:
        nodeTypes.has("ArrayExpression") &&
        nodeTypes.has("IfStatement") &&
        hasLoop,
      3: hasFunction && nodeTypes.has("ReturnStatement"),
      4:
        nodeTypes.has("ArrayExpression") &&
        nodeTypes.has("ObjectExpression") &&
        members.has("filter") &&
        (members.has("find") || members.has("includes")),
      5: nodeTypes.has("ImportExpression") && members.has("filter"),
      6:
        nodeTypes.has("ClassDeclaration") &&
        kinds.has("class-extends") &&
        nodeTypes.has("PrivateIdentifier"),
      7:
        (calls.has("document.createElement") ||
          calls.has("document.querySelector")) &&
        members.has("addEventListener") &&
        calls.has("localStorage.setItem"),
      8:
        (calls.has("fetch") ||
          calls.has("requisitarTeste") ||
          calls.has("requisitar")) &&
        (nodeTypes.has("AwaitExpression") || kinds.has("async")) &&
        nodeTypes.has("CatchClause") &&
        members.has("json"),
    }[lesson.level as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8];
    if (!projectStructure) return false;
  }
  const requiresLoop =
    lesson.concept.replaceAll("\\", "") === "for" ||
    lesson.concept === "while" ||
    lesson.concept === "do";
  const requiresNestedLoops = /laços aninhados|loops aninhados/i.test(
    lesson.title,
  );
  const usesRequiredLoop =
    loopWithUsedVariable ||
    (allowsForEach && members.has("forEach") && dynamicConsoleOutput);
  return (
    required &&
    topicStructure &&
    meaningfulSolution &&
    (!requiresComputedOutput ||
      usesComputedOutput ||
      usesRequiredLoop ||
      meaningfulConditional ||
      meaningfulSwitch) &&
    (!requiresLoop || usesRequiredLoop) &&
    (!requiresNestedLoops || nestedLoops)
  );
}
