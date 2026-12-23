import curriculum from './curriculum.json';
export type Lesson = { id: number; level: number; number: number; title: string; detail: string; theory: string; example: string; expected: string; challenge: string; starter: string; concept: string; project: boolean };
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
const contexts = [
'Um programa é uma sequência de instruções. Antes de escrever, identifique os dados de entrada, a transformação e o resultado esperado. JavaScript executa essas instruções no navegador ou em ambientes como o Node.js.',
'O fluxo de execução escolhe caminhos e repete ações. Pense primeiro na condição de parada e nos casos de borda: zero, um valor abaixo do limite e um valor exatamente no limite.',
'Funções dão um nome a uma tarefa. Separe entradas (parâmetros), processamento e saída (return). Uma função que retorna um valor pode ser combinada com outras sem repetir lógica.',
'Arrays guardam listas ordenadas; objetos representam entidades com propriedades. Escolha a operação de acordo com a pergunta: transformar, filtrar, localizar ou acumular.',
'JavaScript moderno reduz repetição sem mudar a lógica do programa. Observe referências, valores ausentes e a diferença entre criar uma cópia e alterar o objeto original.',
'Uma classe reúne estado e comportamento. Modele responsabilidades pequenas: quais dados pertencem ao objeto e quais operações podem modificá-los?',
'O DOM representa a página como uma árvore de elementos. Selecione o elemento, faça a alteração e conecte eventos. Dados recebidos precisam ser tratados antes de aparecer na interface.',
'Operações assíncronas podem terminar depois do restante do programa. Promises representam um resultado futuro; await espera esse resultado dentro de uma função async. Considere sempre o caminho de erro.',
];
let nextId = 0;
export const levels = curriculum.map((level, index) => {
 const lessons: Lesson[] = level.topics.map((topic, number) => {
  const recipe = recipes[index]?.[number] ?? ['console.log("Pronto");','Pronto','console.log'];
  return {id: ++nextId, level: level.id, number: number + 1, title: topic.title, detail: topic.detail, theory: `${contexts[index]}\n\nNesta fase: ${topic.detail} Leia o exemplo e preveja a saída antes de executar. Depois, escreva sua própria solução no editor.`, example: recipe[0], expected: recipe[1], concept: recipe[2], challenge: `Use ${topic.title.toLowerCase()} para reproduzir o resultado abaixo. Não basta imprimir o resultado pronto: aplique o conceito da fase e explique para si como os dados se transformam.`, starter: `// Missão: ${topic.title}\n// Planeje os dados, o processamento e a saída.\n\n`, project: false};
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
 lessons.push({ id: ++nextId, level: level.id, number: lessons.length + 1, title: 'Mini-projeto', detail: level.project, theory: `Hora de combinar os conceitos deste nível. ${level.project} Este protótipo traz uma missão reduzida para você praticar a lógica central do projeto. Planeje a solução e teste com outros dados.`, example: recipe[0], expected: recipe[1], concept: recipe[2], challenge: `Missão final: ${level.project} Implemente a parte demonstrada no exemplo e produza o resultado esperado.`, starter: '// Seu mini-projeto começa aqui.\n\n', project: true });
 return { ...level, lessons };
});
export const lessons = levels.flatMap(level => level.lessons);
export const totalLessons = lessons.length;
export function canOpenLesson(id: number, completed: number[]) { return id === 1 || completed.includes(id - 1) || completed.includes(id); }
export function levelProgress(level: number, completed: number[]) { const list = levels.find(l => l.id === level)?.lessons ?? []; return { done: list.filter(l => completed.includes(l.id)).length, total: list.length }; }
export function validateResult(lesson: Lesson, code: string, output: string) { return output.trim() === lesson.expected.trim() && new RegExp(lesson.concept).test(code.replace(/\/\/.*$/gm, '')); }
