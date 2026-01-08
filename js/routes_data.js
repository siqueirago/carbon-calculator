/**
 * Serviço de rotas e geocoding
 * Comunicação EXCLUSIVA com o backend (/api)
 * Fallback matemático via Haversine
 * Projeto: Calculadora de Emissão de CO₂
 */

/* ===========================
   UTILIDADES
=========================== */

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function toRad(deg) {
  return deg * Math.PI / 180;
}

/* ===========================
   PERFIS POR TRANSPORTE
=========================== */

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
   GEOCODING (BACKEND)
=========================== */

async function obterCoordenadas(cidade) {
  if (!cidade) {
    throw new Error("Cidade não informada");
  }

  const resp = await fetch(
    `/api/geocode?cidade=${encodeURIComponent(cidade)}`
  );

  if (!resp.ok) {
    const text = await resp.text();
    throw new Error("Erro no geocoding: " + text);
  }

  const data = await resp.json();
  const coords = data.features?.[0]?.geometry?.coordinates;

  if (!coords || coords.length < 2) {
    throw new Error("Cidade não encontrada");
  }

  const [lon, lat] = coords;
  return { lat, lon };
}

/* ===========================
   CÁLCULO DE DISTÂNCIA
=========================== */

export async function calcularDistancia(origem, destino, transporte) {
  const coordOrigem = await obterCoordenadas(origem);
  const coordDestino = await obterCoordenadas(destino);

  const perfil = getPerfil(transporte);
  const maxAttempts = 3;
  let lastError = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const resp = await fetch("/api/directions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          profile: perfil,
          coordinates: [
            [coordOrigem.lon, coordOrigem.lat],
            [coordDestino.lon, coordDestino.lat]
          ]
        })
      });

      if (!resp.ok) {
        const text = await resp.text();
        throw new Error(text);
      }

      const data = await resp.json();
      const metros = data?.features?.[0]?.properties?.summary?.distance;

      if (!metros) {
        throw new Error("Resposta inválida da API de rotas");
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
      await sleep(500 * attempt);
    }
  }

  /* ===========================
     FALLBACK HAVERSINE
  =========================== */

  const R = 6371; // raio da Terra (km)

  const dLat = toRad(coordDestino.lat - coordOrigem.lat);
  const dLon = toRad(coordDestino.lon - coordOrigem.lon);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(coordOrigem.lat)) *
    Math.cos(toRad(coordDestino.lat)) *
    Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const linhaRetaKm = R * c;

  const kmEstimado =
    linhaRetaKm * fatorAjustePorTransporte(transporte);

  return {
    km: Number(kmEstimado.toFixed(2)),
    kmEfetivo: Number(
      distanciaEfetivaParaEmissao(kmEstimado, transporte).toFixed(2)
    ),
    method: "haversine",
    error: lastError?.message
  };
}
