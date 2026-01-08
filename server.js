/**
 * Backend proxy para OpenRouteService
 * Protege a API Key
 * Projeto: Calculadora de Emissão de CO₂
 */

require("dotenv").config();
const express = require("express");
const path = require("path");
const fetch = require("node-fetch");


const app = express();
const PORT = process.env.PORT || 3000;
const OPENROUTE_API_KEY = process.env.OPENROUTE_API_KEY;

/* ===========================
   VERIFICAÇÃO DE CONFIGURAÇÃO
=========================== */

if (!OPENROUTE_API_KEY) {
  console.warn(
    "⚠️  OPENROUTE_API_KEY não definida no .env. As rotas não funcionarão."
  );
}

/* ===========================
   MIDDLEWARES
=========================== */

app.use(express.json());
app.use(express.static(path.join(__dirname))); // serve index.html e assets

/* ===========================
   GEOCODING
=========================== */
/**
 * GET /api/geocode?cidade=São%20Paulo
 */
app.get("/api/geocode", async (req, res) => {
  const cidade = req.query.cidade;

  if (!cidade) {
    return res.status(400).json({ error: "Parâmetro 'cidade' é obrigatório" });
  }

  if (!OPENROUTE_API_KEY) {
    return res.status(500).json({ error: "API Key não configurada no servidor" });
  }

  const url = `https://api.openrouteservice.org/geocode/search?text=${encodeURIComponent(
    cidade
  )}`;

  try {
    const response = await fetch(url, {
      headers: {
        Authorization: OPENROUTE_API_KEY
      }
    });

    const body = await response.text();
    res.status(response.status).type("application/json").send(body);

  } catch (error) {
    res.status(502).json({
      error: "Erro ao acessar serviço de geocoding",
      detail: error.message
    });
  }
});

/* ===========================
   DIRECTIONS
=========================== */
/**
 * POST /api/directions
 * body: { profile, coordinates }
 */
app.post("/api/directions", async (req, res) => {
  const { profile, coordinates } = req.body;

  if (!coordinates || !Array.isArray(coordinates)) {
    return res
      .status(400)
      .json({ error: "Campo 'coordinates' inválido ou ausente" });
  }

  if (!OPENROUTE_API_KEY) {
    return res.status(500).json({ error: "API Key não configurada no servidor" });
  }

  const routeProfile = profile || "driving-car";
  const url = `https://api.openrouteservice.org/v2/directions/${routeProfile}`;

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: OPENROUTE_API_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ coordinates })
    });

    const body = await response.text();
    res.status(response.status).type("application/json").send(body);

  } catch (error) {
    res.status(502).json({
      error: "Erro ao acessar serviço de rotas",
      detail: error.message
    });
  }
});

/* ===========================
   START SERVER
=========================== */

app.listen(PORT, () => {
  console.log(`🚀 Server rodando em http://localhost:${PORT}`);
});
