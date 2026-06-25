// ============================================================
// OddsMaster — Função serverless (Netlify)
// Busca dados da API-Football SEM expor sua chave.
// A chave fica numa variável de ambiente protegida (API_FOOTBALL_KEY).
// Cache em memória de 1h para economizar requisições do plano grátis.
// ============================================================

const API_BASE = "https://v3.football.api-sports.io";
const LEAGUE_ID = 1;       // World Cup
const SEASON = 2026;       // edição 2026

// Cache simples em memória. Dura enquanto a função fica "quente".
// chave -> { data, expires }
const cache = {};
const CACHE_MS = 60 * 60 * 1000; // 1 hora

async function apiGet(path) {
  const key = process.env.API_FOOTBALL_KEY;
  if (!key) {
    throw new Error("API key não configurada. Defina API_FOOTBALL_KEY nas variáveis de ambiente do Netlify.");
  }
  const url = `${API_BASE}${path}`;
  const res = await fetch(url, {
    headers: {
      "x-apisports-key": key,
    },
  });
  if (!res.ok) {
    throw new Error(`API respondeu ${res.status}`);
  }
  const json = await res.json();
  return json.response;
}

// Busca com cache: se tiver em cache e não expirou, devolve o cacheado.
async function cachedGet(cacheKey, path) {
  const now = Date.now();
  if (cache[cacheKey] && cache[cacheKey].expires > now) {
    return cache[cacheKey].data;
  }
  const data = await apiGet(path);
  cache[cacheKey] = { data, expires: now + CACHE_MS };
  return data;
}

exports.handler = async (event) => {
  // qual recurso o front-end está pedindo? (?resource=standings, etc.)
  const resource = (event.queryStringParameters && event.queryStringParameters.resource) || "standings";

  const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Cache-Control": "public, max-age=1800", // navegador também cacheia 30min
  };

  try {
    let data;
    switch (resource) {
      case "standings":
        // tabela dos 12 grupos
        data = await cachedGet("standings", `/standings?league=${LEAGUE_ID}&season=${SEASON}`);
        break;

      case "topscorers":
        // artilharia
        data = await cachedGet("topscorers", `/players/topscorers?league=${LEAGUE_ID}&season=${SEASON}`);
        break;

      case "rounds":
        // lista de fases (Group stage, Round of 32, Quarter-finals, ...)
        data = await cachedGet("rounds", `/fixtures/rounds?league=${LEAGUE_ID}&season=${SEASON}`);
        break;

      case "fixtures": {
        // jogos — opcionalmente filtrados por fase (?round=Round of 16)
        const round = event.queryStringParameters && event.queryStringParameters.round;
        const path = round
          ? `/fixtures?league=${LEAGUE_ID}&season=${SEASON}&round=${encodeURIComponent(round)}`
          : `/fixtures?league=${LEAGUE_ID}&season=${SEASON}`;
        data = await cachedGet(`fixtures:${round || "all"}`, path);
        break;
      }

      default:
        return {
          statusCode: 400,
          headers,
          body: JSON.stringify({ error: "resource inválido. Use: standings, topscorers, rounds ou fixtures." }),
        };
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ resource, data }),
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: err.message }),
    };
  }
};
