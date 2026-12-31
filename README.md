# AprendeaCodar

AprendeaCodar é uma plataforma educacional gamificada para aprender JavaScript
do básico ao avançado. A experiência foi inspirada em jogos e plataformas de
programação: teoria dividida em páginas, exemplos, editor de código, desafios
automáticos, mini-projetos, mega projeto final e acompanhamento de progresso.

O projeto foi iniciado no Lovable e pode ser desenvolvido localmente ou a partir
do editor da Lovable. O currículo principal fica em um arquivo de texto separado,
o que facilita a manutenção e a atualização das lições.

## Funcionalidades

- Cadastro com nome, nome de usuário, e-mail e senha.
- Confirmação de cadastro com código de seis dígitos enviado por e-mail.
- Login por e-mail ou nome de usuário.
- Sessão persistente com expiração após 14 dias sem atividade.
- Laboratório público para testes JavaScript sem necessidade de cadastro.
- Lições separadas em teoria, prática e desafio.
- Teoria longa dividida em várias páginas.
- Editor com arquivos JavaScript, HTML e CSS editáveis no laboratório e modelos de página prontos para estudo nas fases.
- Rascunhos dos desafios salvos por usuário e fase neste navegador.
- Execução isolada de JavaScript no navegador.
- Desafios com validação da saída e das técnicas aprendidas.
- Opção de saída esperada e dicas nos desafios e projetos.
- Oito níveis de JavaScript, mini-projetos e um mega projeto final.
- Mascote Neto com animações.
- Interface visual com estilo arcade e pixel art.

## Estrutura da trilha

A trilha usa oito níveis e termina em um projeto que revisa os conceitos
aprendidos em toda a jornada:

1. Fundamentos e primeiros códigos.
2. Entrada e saída, variáveis e operadores.
3. Condicionais, repetições e organização do código.
4. Funções e estruturas de dados.
5. DOM e interatividade.
6. Orientação a objetos e recursos modernos.
7. Armazenamento, depuração e boas práticas.
8. Assincronismo, APIs e JavaScript avançado.

Ao final de cada nível existe um mini-projeto. Depois dos oito níveis, o usuário
faz o mega projeto final.

## Tecnologias

- **React 19**
- **TanStack Start**
- **TanStack Router**
- **TypeScript**
- **Vite 8**
- **Tailwind CSS 4**
- **Supabase Auth e Postgres**
- **Acorn** para análise da estrutura dos desafios
- **Vitest** para testes
- **ESLint** e **Prettier**
- **Vercel** para o frontend
- **Render** para a API auxiliar de login por nome de usuário
- **Resend** para o envio de e-mails

## Estrutura do projeto

```text
Instrucoes/
  guia_javascript_8_niveis_completo.txt  Conteúdo completo da trilha
backend/
  server.mjs                             API de login por nome de usuário
public/                                  Imagens e arquivos estáticos
src/
  components/learning/                   Interface das páginas e componentes
  lib/                                   Currículo, validação e autenticação
  routes/                                Páginas do TanStack Start
  test/                                  Testes automatizados
supabase/
  alter_profiles_add_username.sql        Adiciona username ao perfil
  reset_single_profile_progress.sql      Reinicia o progresso de um perfil
render.yaml                              Configuração do serviço no Render
```

## Pré-requisitos

- Node.js 20 ou superior.
- npm 10 ou superior.
- Conta no Supabase.
- Conta na Vercel, caso vá publicar o frontend.
- Conta no Render, caso vá publicar a API de login por nome de usuário.

## Executar localmente

1. Instale as dependências:

```bash
npm ci
```

2. Configure o arquivo `.env` na raiz do projeto:

```dotenv
VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=SUA_CHAVE_PUBLICAVEL
VITE_BACKEND_URL=http://localhost:10000
```

O arquivo real pode usar `SUPABASE_URL` e `SUPABASE_PUBLISHABLE_KEY` além das
variáveis `VITE_*`. O navegador utiliza as variáveis iniciadas por `VITE_`.
Nunca coloque a chave `service_role` ou outra chave secreta no frontend.

3. Inicie a API local:

```bash
SUPABASE_URL=https://SEU-PROJETO.supabase.co \
SUPABASE_PUBLISHABLE_KEY=SUA_CHAVE_PUBLICAVEL \
SUPABASE_SERVICE_ROLE_KEY=SUA_CHAVE_SERVICE_ROLE \
WEB_ORIGINS=http://localhost:5173 \
node backend/server.mjs
```

A API responderá em `http://localhost:10000` e terá o health check em
`/healthz`.

4. Em outro terminal, inicie o frontend:

```bash
npm run dev
```

## Comandos disponíveis

```bash
npm run dev       # inicia o servidor de desenvolvimento
npm run build     # gera o build de produção
npm run preview   # inicia o preview do build
npm run lint      # executa o ESLint
npm run format    # formata os arquivos com Prettier
npm test          # executa os testes uma vez
npm run test:watch
                  # executa os testes em modo de observação
```

## Conteúdo educacional

Todo o conteúdo da trilha é carregado do arquivo:

[`Instrucoes/guia_javascript_8_niveis_completo.txt`](./Instrucoes/guia_javascript_8_niveis_completo.txt)

O parser em `src/lib/curriculum-source.ts` transforma as seções do guia em:

- títulos e objetivos;
- teoria paginada;
- exemplos e suas saídas;
- desafios;
- saídas esperadas;
- testes adicionais;
- dicas;
- ambientes e códigos iniciais dos projetos;
- requisitos dos mini-projetos;
- especificações do mega projeto.

Para substituir ou atualizar o currículo, edite o arquivo TXT e mantenha os
cabeçalhos das seções reconhecidos pelo parser. Os detalhes dos marcadores
e da geração das lições são definidos em `src/lib/curriculum-source.ts` e
`src/lib/learning.ts`.

## Validação dos desafios

Um desafio só é concluído quando são atendidos todos estes requisitos:

1. A saída exibida pelo código corresponde à saída esperada.
2. O código usa a estrutura ou técnica exigida pela lição.
3. A solução contém lógica significativa, não apenas texto fixo.
4. Quando necessário, o código usa laços com variáveis realmente utilizadas.

A validação usa a saída do editor e uma análise sintática feita com Acorn.
Dessa forma, duas soluções que imprimem o mesmo texto nem sempre são aceitadas:
o aluno precisa demonstrar o conceito ensinado pela fase.

Os projetos com DOM usam armazenamento temporário na sessão do editor e um
navegador isolado. Requisições externas em exercícios podem usar dados simulados.

## Configuração do Supabase

### 1. Criar o projeto

No Supabase:

1. Abra **Project Settings > API**.
2. Copie a URL do projeto.
3. Copie a chave publicável atual.
4. Guarde o secret `service_role` apenas para o backend.

### 2. Adicionar o campo de nome de usuário

Execute uma vez no **SQL Editor** do Supabase:

[`supabase/alter_profiles_add_username.sql`](./supabase/alter_profiles_add_username.sql)

Esse script cria o campo `username`, adiciona a validação de formato e garante
que nomes sejam únicos sem distinguir maiúsculas de minúsculas. Contas já
existentes podem continuar entrando por e-mail.

### 3. Confirmar e-mails

Em **Authentication > Providers**, mantenha o login por e-mail ativo.

Em **Authentication > URL Configuration**:

- Configure a URL principal do site.
- Adicione URLs de desenvolvimento e produção.
- Inclua os domínios Vercel de preview que devem redirecionar corretamente.

Em **Authentication > Email Templates**, configure o template de confirmação
para usar o código de seis dígitos fornecido pelo Supabase. A aplicação espera
um processo de confirmação por código, não apenas por link.

O SMTP responsável pela entrega dos códigos deve estar configurado no Supabase.

### 4. Reiniciar o progresso

Para reiniciar a progressão do único perfil existente, execute no SQL Editor:

[`supabase/reset_single_profile_progress.sql`](./supabase/reset_single_profile_progress.sql)

O script só executa quando existe exatamente uma linha em `profiles`. Se houver
mais de um perfil, a operação é interrompida e nenhuma conclusão é apagada.

## API de login por nome de usuário

O frontend pode autenticar diretamente por e-mail pelo Supabase. O backend em
`backend/server.mjs` existe para permitir login por nome de usuário:

- recebe `username` e `password`;
- procura o usuário na tabela `profiles`;
- resolve o e-mail associado no Supabase Auth;
- autentica com esse e-mail;
- devolve os tokens da sessão ao frontend.

Endpoints:

- `GET /healthz`: verifica se a API está ativa;
- `POST /api/auth/username-login`: autentica por nome de usuário;
- `OPTIONS /api/auth/username-login`: verifica CORS.

Variáveis obrigatórias no Render:

| Variável | Descrição |
| --- | --- |
| `SUPABASE_URL` | URL do projeto Supabase |
| `SUPABASE_PUBLISHABLE_KEY` | Chave publicável do Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Chave secreta `service_role` |
| `WEB_ORIGINS` | Origens permitidas separadas por vírgula |
| `PORT` | Porta opcional; o padrão é `10000` |

Nunca adicione `SUPABASE_SERVICE_ROLE_KEY` ao frontend ou ao arquivo `.env`
que será enviado para a Vercel.

## Deploy no Render

O arquivo `render.yaml` cria o serviço do backend.

1. Acesse o Render.
2. Escolha **New > Blueprint**.
3. Conecte o repositório.
4. Selecione `render.yaml`.
5. Informe as quatro variáveis obrigatórias.
6. Em `WEB_ORIGINS`, informe os domínios sem barra final, por exemplo:

```text
https://seu-projeto.vercel.app,http://localhost:5173
```

Depois do deploy, copie a URL HTTPS fornecida pelo Render. Ela será usada como
`VITE_BACKEND_URL` no frontend.

O endpoint de saúde pode ser aberto em:

```text
https://SEU-SERVICO.onrender.com/healthz
```

## Deploy na Vercel

1. Importe o repositório na Vercel.
2. Mantenha o diretório raiz como raiz do projeto.
3. Configure o preset TanStack Start, caso não seja detectado.
4. Em **Project Settings > Environment Variables**, adicione:

| Variável | Ambiente |
| --- | --- |
| `VITE_SUPABASE_URL` | Production, Preview e Development |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Production, Preview e Development |
| `VITE_BACKEND_URL` | Production, Preview e Development |

`VITE_BACKEND_URL` deve ser a URL HTTPS do Render sem barra final.

Depois de alterar variáveis, faça um novo deploy.

## Segurança

- Apenas chaves publicáveis devem aparecer no frontend.
- A chave `service_role` existe somente no backend.
- O backend aceita apenas origens configuradas em `WEB_ORIGINS`.
- O corpo das requisições de login é limitado a 2 KB.
- Os scripts SQL são administradores e devem ser executados manualmente no
  Supabase.
- O progresso e os dados do perfil devem continuar protegidos por políticas RLS.
- O código enviado pelo usuário é executado em uma área isolada e não deve
  acessar o objeto global da aplicação.

## Testes

Os testes ficam em `src/test/`.

```bash
npm test
npm run lint
npm run build
```

Execute essa sequência antes de publicar alterações no currículo, autenticação,
validação de desafios ou sessões.

## Solução de problemas

### O guia não abre ou aparece um erro de seção

Verifique se os marcadores usados pelo arquivo TXT existem e estão escritos
corretamente. O parser lança uma mensagem indicando a seção ausente para facilitar
a identificação do problema.

### Login por nome de usuário não funciona

- Confirme que o SQL de username foi executado.
- Confirme que o perfil possui o nome de usuário informado.
- Confirme que `VITE_BACKEND_URL` aponta para o serviço Render.
- Inclua o domínio da Vercel em `WEB_ORIGINS`, sem barra final.
- Confirme que as três variáveis do Supabase estão configuradas no Render.

### O código de verificação não chega

- Confira o template de confirmação por código.
- Confirme que o provedor de e-mail e o SMTP estão ativos.
- Confira a pasta de spam.
- Verifique as URLs permitidas no Supabase.

### Sessão expirada antes de duas semanas

O prazo é calculado pela última atividade registrada. Verifique se a data da
última atividade está sendo atualizada e se o navegador não está removendo
dados locais entre acessos.
