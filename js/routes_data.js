

/**
 * Serviço de rotas e geocoding usando OpenRouteService
 * Fallback matemático via Haversine quando a API falha
 * Projeto: Calculadora de Emissão de CO₂
 */

/* ===========================
   UTILIDADES
=========================== */

// Função de espera (delay)

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function toRad(deg) {
  return deg * Math.PI / 180;
}

/* ===========================
   PERFIS DE ROTA POR TRANSPORTE
=========================== */

// Mapear tipos de transporte para perfis OpenRouteService

function getPerfil(transporte) {
  switch (transporte) {
    case "bicicleta":
      return "cycling-regular";
    case "onibus":
      return "driving-car";
    case "caminhao":
      return "driving-hgv";
    case "carro":
    default:
      return "driving-car";
  }
}

/* ===========================
   AJUSTES DE DISTÂNCIA
=========================== */

// Fatores de ajuste baseados em estudos de rotas reais

function fatorAjustePorTransporte(transporte) {
  switch (transporte) {
    case "bicicleta": return 1.05;
    case "carro":     return 1.25;
    case "onibus":    return 1.30;
    case "caminhao":  return 1.35;
    default:          return 1.25;
  }
}

function distanciaEfetivaParaEmissao(km, transporte) {
  if (km < 3 && (transporte === "carro" || transporte === "onibus")) {
    return km * 1.25;
  }

  if (km > 300 && transporte === "caminhao") {
    return km * 0.95;
  }

  return km;
}

/* ===========================
   GEOCODING
=========================== */
// Obter coordenadas (lat, lon) de uma cidade usando OpenRouteService

async function obterCoordenadas(cidade) {
  if (!cidade) {
    throw new Error("Cidade vazia para busca de coordenadas.");
  }

  if (!OPENROUTE_API_KEY) {
    throw new Error("OPENROUTE_API_KEY não definida em js/config.js");
  }

  const query = encodeURIComponent(cidade.trim());
  const url = `https://api.openrouteservice.org/geocode/search?api_key=${OPENROUTE_API_KEY}&text=${query}`;

  let response;
  try {
    response = await fetch(url);
  } catch (err) {
    throw new Error("Falha na requisição de geocoding: " + err.message);
  }

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(`Geocoding API retornou erro: ${response.status} ${text}`);
  }

  const data = await response.json();

  if (!data.features || !data.features.length) {
    throw new Error("Cidade não encontrada");
  }

  const coords = data.features[0]?.geometry?.coordinates;

  if (!coords || coords.length < 2) {
    throw new Error("Coordenadas inválidas recebidas da API");
  }

  const [lon, lat] = coords;
  return { lat, lon };
}

/* ===========================
   CÁLCULO DE DISTÂNCIA
=========================== */
// Calcular distância entre duas cidades usando OpenRouteService

async function calcularDistancia(origem, destino, transporte) {
  if (!OPENROUTE_API_KEY) {
    throw new Error("OPENROUTE_API_KEY não definida em js/config.js");
  }

  const coordOrigem = await obterCoordenadas(origem);
  const coordDestino = await obterCoordenadas(destino);

  const perfil = getPerfil(transporte);
  const url = `https://api.openrouteservice.org/v2/directions/${perfil}`;

  const maxAttempts = 3;
  let lastError = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const resp = await fetch(url, {
        method: "POST",
        headers: {
          "Authorization": OPENROUTE_API_KEY,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          coordinates: [
            [coordOrigem.lon, coordOrigem.lat],
            [coordDestino.lon, coordDestino.lat]
          ]
        })
      });

      if (!resp.ok) {
        const text = await resp.text().catch(() => "");
        throw new Error(`Directions API retornou erro: ${resp.status} ${text}`);
      }

      const data = await resp.json();
      const metros = data?.features?.[0]?.properties?.summary?.distance;

      if (!metros) {
        throw new Error("Resposta inválida da Directions API");
      }

      const km = metros / 1000;

      return {
        km: Number(km.toFixed(2)),
        kmEfetivo: Number(
          distanciaEfetivaParaEmissao(km, transporte).toFixed(2)
        ),
        method: "api"
      };

    } catch (err) {
      lastError = err;
      await sleep(500 * Math.pow(2, attempt - 1));
    }
  }

  /* ===========================
     FALLBACK HAVERSINE
  =========================== */
  // Calcular distância em linha reta (Haversine) como fallback

  const R = 6371; // raio da Terra (km)

  const dLat = toRad(coordDestino.lat - coordOrigem.lat);
  const dLon = toRad(coordDestino.lon - coordOrigem.lon);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(coordOrigem.lat)) *
    Math.cos(toRad(coordDestino.lat)) *
    Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distanciaLinhaReta = R * c;

  const kmEstimado =
    distanciaLinhaReta * fatorAjustePorTransporte(transporte);

  return {
    km: Number(kmEstimado.toFixed(2)),
    kmEfetivo: Number(
      distanciaEfetivaParaEmissao(kmEstimado, transporte).toFixed(2)
    ),
    method: "haversine",
    error: lastError?.message
  };
}
