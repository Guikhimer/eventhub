# EventHub

Aplicacao web monolitica para criacao de eventos e inscricoes, renderizada no servidor. Organizadores criam e administram seus eventos; participantes encontram eventos, confirmam inscricoes e as cancelam quando necessario.

> Status de publicacao: o codigo esta preparado para Railway, mas uma URL publica depende de uma conta Railway e de um banco gerenciado configurados pelo proprietario do projeto. Preencha a URL gerada pelo Railway aqui apos o deploy: `https://SEU-PROJETO.up.railway.app`.

## Arquitetura e tecnologias

O projeto aplica MVC: **routes** direcionam a requisicao, **controllers** tratam o fluxo, **models** executam consultas parametrizadas e as **views EJS** renderizam HTML no servidor. A base escolhida foi **MySQL 8**, pois ja esta disponivel no ambiente local e e compativel com Aiven e Railway.

- Node.js 20+ e Express 4
- EJS (SSR)
- MySQL 8 com `mysql2` e prepared statements (`?`)
- `express-session`, `bcryptjs` (12 salt rounds), `express-validator`, Helmet e rate limiting no login

## Estrutura

```text
eventhub/
├── database/schema.sql
├── public/css/style.css
├── src/
│   ├── app.js
│   ├── config/database.js
│   ├── controllers/       # autenticacao, eventos e inscricoes
│   ├── middlewares/       # autorizacao, validacao e erros
│   ├── models/            # acesso parametrizado ao MySQL
│   ├── routes/
│   └── views/             # EJS: parciais, auth, eventos e inscricoes
├── .env.example
├── package.json
└── server.js
```

## Instalacao local

```bash
git clone <URL_DO_REPOSITORIO>
cd -MVC-Sistema-de-Gest-o-de-Eventos-e-Inscri-es-EventHub-
npm install
cp .env.example .env
```

No Windows PowerShell, use `Copy-Item .env.example .env`. Edite o `.env` e aplique o esquema:

```bash
mysql -h localhost -u root -p < database/schema.sql
npm run dev
```

Abra `http://localhost:3000`. Para execucao sem reinicio automatico, use `npm start`.

## Variaveis de ambiente

| Variavel | Descricao | Exemplo |
| --- | --- | --- |
| `PORT` | Porta HTTP do servidor | `3000` |
| `NODE_ENV` | Ambiente de execucao | `development` ou `production` |
| `DATABASE_URL` | String completa do MySQL; tem precedencia quando definida | `mysql://user:senha@host:3306/eventhub` |
| `DB_HOST` | Host do banco, se `DATABASE_URL` nao for usada | `localhost` |
| `DB_PORT` | Porta do MySQL | `3306` |
| `DB_USER` | Usuario do banco | `eventhub_user` |
| `DB_PASSWORD` | Senha do banco | `uma-senha-forte` |
| `DB_NAME` | Nome do banco | `eventhub` |
| `DB_SSL` | Habilita TLS para conexao com o banco | `true` |
| `DB_SSL_REJECT_UNAUTHORIZED` | Valida o certificado TLS; mantenha `true` quando o provedor fornecer cadeia valida | `true` |
| `SESSION_SECRET` | Segredo aleatorio com ao menos 24 caracteres para assinar a sessao | `gere-um-segredo-longo-e-unico` |

Nunca versione o arquivo `.env`. O `.env.example` so contem chaves e valores seguros de exemplo.

## Fluxo de uso e teste manual

1. Registre uma conta como **Organizador**, entre e acesse **Meu painel**.
2. Crie um evento e confirme que ele aparece na lista publica.
3. Registre uma segunda conta como **Participante** (ou saia e troque de conta).
4. Abra o evento e clique em **Inscrever-me**; consulte **Minhas inscricoes**.
5. Cancele a inscricao e confirme que o status muda para `cancelada`.
6. Tente editar ou excluir, com outro organizador, um evento que nao lhe pertence: a aplicacao deve retornar acesso negado.

As credenciais de demonstracao sao criadas localmente pelo proprio fluxo de cadastro; nenhuma senha fixa ou conta de producao vem no repositorio.

## Seguranca implementada

- Credenciais e configuracoes apenas por `process.env`.
- Todas as consultas usam parametros do driver `mysql2`; nenhuma query concatena entrada do usuario.
- Senhas recebem hash `bcryptjs` com 12 rounds e jamais sao retornadas para a view.
- Cookie de sessao `httpOnly`, `sameSite=lax`, com `secure` habilitado automaticamente em producao; a sessao e regenerada depois de login/cadastro.
- Helmet, limite de 10 tentativas malsucedidas de login por IP em 15 minutos, limite de corpo e validacao no servidor em todos os formularios.
- Validacao de papel e propriedade do evento em cada rota sensivel; a exclusao/edicao tambem inclui `organizador_id` na query SQL.
- A criacao da inscricao usa transacao e bloqueio `FOR UPDATE`, impedindo exceder vagas sob concorrencia e bloqueando duplicidades junto da constraint unica.
- O handler central evita expor stack trace quando `NODE_ENV=production`.

## Deploy: Railway + Aiven (MySQL com TLS)

1. No [Aiven](https://aiven.io), crie um servico MySQL e copie host, porta, usuario, senha e os certificados TLS. Alternativamente, crie um MySQL no Railway.
2. Execute `database/schema.sql` no banco remoto. Pelo console SQL do provedor, cole o conteudo do arquivo; ou use `mysql -h <host> -u <usuario> -p < database/schema.sql` no seu terminal.
3. Envie este repositorio para GitHub. No [Railway](https://railway.app), escolha **New Project → Deploy from GitHub repo** e selecione-o.
4. Em **Variables** no servico Railway, configure: `NODE_ENV=production`, `PORT` (Railway tambem a injeta automaticamente), `DATABASE_URL` (a do MySQL), `DB_SSL=true`, `DB_SSL_REJECT_UNAUTHORIZED=true` e um `SESSION_SECRET` aleatorio longo. Se optar pelos campos separados, preencha todos os `DB_*` em vez de `DATABASE_URL`.
5. O Railway executa automaticamente `npm start`, que chama `node server.js` e le `process.env.PORT`. Aguarde o deploy terminar sem erros.
6. Em **Settings → Networking**, gere um dominio publico. Abra `https://<dominio>.up.railway.app/eventos`, crie uma conta e valide cadastro, login, criacao e inscricao persistindo no banco remoto.
7. Copie a URL publicada para o topo deste README.

Para uma aplicacao com multiplas instancias em producao, substitua o `MemoryStore` padrao do `express-session` por um store persistente compartilhado (por exemplo, `express-mysql-session`), antes de escalar horizontalmente.
