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
