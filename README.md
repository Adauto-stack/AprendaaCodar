# Arcade Code Academy

Eu quero que você construa um website chamado AprendeaCodar, basicamente o nome do site já diz o que ele vai ser, é um site educacional sobre aprender a programação. Esse site é para fins pessoais mas pretendo fazer grandes melhorias, de inicio quero que ele só ensine a linguagem de programação Javascript, mas que deixe espaços para futuras linguagens. Sobre o ensino da linguagem javascript, comece com a parte teórica(Lógica de programação com JS) e vai até a parte avançada. Essas partes seráo dividas em níveis(Coloquei em arquivo TXT). Em relação ao estilo, deixe mais arcade, como se fosse um jogo, deixe igual o site Codedex, que é o site que eu estou me inspirando para criar esse, com o cursor do mouse com a mão do mickey mouse, deixe no estilo de jogo mesmo, para chamar a atenção. Essa imagem png, observa-se que tem um boneco nela, esse boneco é eu, ele vai ser o mascote que vai acompanhar o usuário, dando dicas e ajudando. É de extrema importância, que tenha um editor de código e caso precise um mini navegador dentro que vai funcionar como espécie de vizualização do que o usuário fez. Sobre as lições, tem que ser lições que usem muita lógica, tem que ser teórica > como é na prática > lição > próxima fase. Concluiu todas as fases > próximo nível. Tente fazer um protótipo inicial(tem que ter cadastro, login, progressão de nível)

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/1a9b61e4-1662-419b-b92e-e6eb574844fe).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Conteúdo da trilha

Teorias, páginas de leitura, demonstrações práticas, saídas esperadas, testes,
dicas e especificações dos projetos são carregados de
[`Instrucoes/guia_javascript_8_niveis_completo.txt`](./Instrucoes/guia_javascript_8_niveis_completo.txt).
Nas fases e nos mini-projetos, a conclusão exige a saída do guia e a técnica
ensinada na estrutura do código. A teoria longa é dividida em páginas, e cada
demonstração aparece separadamente na etapa de prática. O mega projeto é
interativo; seu roteiro de saída serve para comparação visual, e a conclusão
confere os recursos principais do código. Projetos com DOM usam armazenamento
temporário em memória no editor isolado; requisições externas devem ser
simuladas.

## Cadastro e login

Antes de habilitar login por nome de usuário, execute uma vez
[`supabase/alter_profiles_add_username.sql`](./supabase/alter_profiles_add_username.sql)
no SQL Editor do Supabase. A alteração adiciona um nome de usuário único; contas
existentes continuam podendo entrar com e-mail.

O cadastro usa a confirmação de e-mail do Supabase com código de seis dígitos.
Mantenha **Confirm email** ativo e o template de confirmação usando `{{ .Token }}`
para que o código chegue pelo SMTP configurado. O login não envia código.

A página inicial apresenta a plataforma; **Vamos aprender** abre o painel da
jornada. As lições exigem uma conta confirmada. O Laboratório permanece aberto
para visitantes, sem login.

O navegador mantém a sessão do Supabase e renova a marca de atividade do
usuário. Se ele voltar após 14 dias sem atividade, será solicitado novo login.

Para reiniciar o progresso do único perfil atual, confira e execute
[`supabase/reset_single_profile_progress.sql`](./supabase/reset_single_profile_progress.sql)
no SQL Editor do Supabase. O script interrompe a execução se encontrar mais de
um perfil.

## Deploy: Vercel + Render

O app usa TanStack Start com SSR: a Vercel hospeda o app (incluindo as funções
de renderização), o Render hospeda a API de login por nome de usuário, e o
Supabase continua sendo o serviço de Auth e banco de dados. A chave
`service_role` fica somente no Render.

### 1. Render (API)

Crie um projeto no Vercel primeiro para saber o domínio de produção. Depois, no
Render, escolha **New > Blueprint**, conecte este repositório e use o arquivo
[`render.yaml`](./render.yaml). O Blueprint pedirá estas variáveis em **Environment**:

- `SUPABASE_URL`: URL do projeto em **Supabase > Project Settings > API**.
- `SUPABASE_PUBLISHABLE_KEY`: chave publicável (ou a chave `anon` legada), no
  mesmo painel.
- `SUPABASE_SERVICE_ROLE_KEY`: chave `secret`/`service_role` do Supabase. Este
  valor é secreto: digite-o somente no Render, nunca no Vercel ou no navegador.
- `WEB_ORIGINS`: origens autorizadas separadas por vírgula, sem barra final,
  configure `https://aprendea-codar.vercel.app,http://localhost:5173`.

O endereço HTTPS criado pelo Render será usado como `VITE_BACKEND_URL`.

### 2. Vercel (app)

Importe o repositório na Vercel, mantenha o diretório raiz do app e o preset
**TanStack Start**. Adicione estas variáveis em **Project Settings > Environment
Variables** para Production, Preview e Development:

- `VITE_SUPABASE_URL`: a mesma URL do projeto Supabase.
- `VITE_SUPABASE_PUBLISHABLE_KEY`: a mesma chave publicável do Supabase.
- `VITE_BACKEND_URL`: URL HTTPS do serviço Render, sem barra final.

Depois de alterar variáveis, faça um novo deploy. As variáveis com prefixo
`VITE_` são públicas e não podem conter chaves secretas.

### 3. URLs de autenticação no Supabase

Em **Authentication > URL Configuration**, defina **Site URL** como
`https://aprendea-codar.vercel.app` e adicione em **Redirect URLs**
`https://aprendea-codar.vercel.app/**`, os domínios Vercel usados em preview e
`http://localhost:5173/**` para desenvolvimento.
Confirme também que **Confirm email** está ativo e que o template de cadastro
usa `{{ .Token }}`.

O botão Google agora usa o OAuth do próprio Supabase. Para habilitá-lo, configure
Google em **Authentication > Sign In / Providers > Google** e informe o Client ID
e o Client Secret do Google Cloud. O Supabase mostra nessa tela a URL de callback
que também deve ser cadastrada no Google Cloud. O login por e-mail/senha e o
código de confirmação não dependem dessa configuração.

Por fim, execute uma vez o SQL de username indicado acima no SQL Editor do
Supabase. No Render, inclua em `WEB_ORIGINS` cada domínio Vercel de preview que
precisar fazer login; a API valida as origens exatamente.
