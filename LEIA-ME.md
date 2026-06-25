# OddsMaster — Protótipo com dados ao vivo da Copa 2026

Site que puxa **tabela**, **artilharia** e **fases** da Copa do Mundo 2026 em tempo real,
direto da API-Football, com a chave protegida numa função serverless do Netlify.

---

## Como está organizado

```
oddsmaster-api/
├── index.html                      ← o site (front-end)
├── netlify.toml                    ← configuração do Netlify
└── netlify/
    └── functions/
        └── wc.js                   ← função que busca os dados (esconde a chave)
```

O site **nunca** vê sua chave. Ele chama `/api/wc?resource=standings`, que aciona a
função `wc.js`. A função usa a chave (guardada no Netlify) pra falar com a API-Football
e devolve só os dados. A chave nunca chega ao navegador.

---

## Passo a passo pra publicar (tudo pelo navegador, sem terminal)

### 1. Subir os arquivos pro GitHub
1. Crie conta em **github.com** (grátis)
2. Clique em **New repository** → dê um nome (ex: `oddsmaster`) → deixe **Public** ou **Private** → **Create**
3. Na página do repositório vazio, clique em **uploading an existing file**
4. Arraste os arquivos desta pasta **mantendo a estrutura** (inclusive a pasta `netlify/functions`)
5. Clique em **Commit changes**

### 2. Conectar no Netlify
1. Crie conta em **netlify.com** (pode entrar com o próprio GitHub — mais fácil)
2. Clique em **Add new site** → **Import an existing project**
3. Escolha **GitHub** e autorize → selecione o repositório `oddsmaster`
4. Nas configurações de build, deixe tudo como está (o `netlify.toml` já cuida disso) → **Deploy**

### 3. Configurar a chave (o passo de segurança)
1. No painel do site no Netlify, vá em **Site configuration** → **Environment variables**
2. Clique em **Add a variable** → **Add a single variable**
3. Em **Key**, digite exatamente: `API_FOOTBALL_KEY`
4. Em **Value**, cole a sua chave da API-Football
5. Salve e vá em **Deploys** → **Trigger deploy** → **Deploy site** (pra recarregar com a chave)

### 4. Pronto
Acesse a URL que o Netlify te deu (algo como `seu-site.netlify.app`).
A tabela e a artilharia vão carregar com dados reais.

---

## Sobre o consumo do plano grátis (100 req/dia)

A função tem **cache de 1 hora**: ela só consulta a API-Football uma vez por hora por tipo
de dado, e serve o resultado guardado pra todos os visitantes nesse intervalo.

- 3 tipos de dado (tabela, artilharia, fases) × 24 horas = no máximo ~72 requisições/dia
- Bem dentro do limite de 100, mesmo com muita gente acessando

Se quiser atualizar mais rápido (ex: a cada 15 min durante os jogos), dá pra ajustar o
`CACHE_MS` no arquivo `wc.js` — mas aí o consumo sobe.

---

## Próximos passos (depois que isso funcionar)

- Integrar essa tabela ao vivo no site principal (o OddsMaster completo)
- Montar o bracket do mata-mata automaticamente usando o endpoint `fixtures` por fase
- Gerar as dicas por etapa combinando estatísticas da API com a camada de análise
