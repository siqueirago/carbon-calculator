/**
 * Backend proxy para OpenRouteService
 * Protege a API Key
 * Projeto: Calculadora de Emissão de CO₂
 */

require("dotenv").config();
const express = require("express");
const path = require("path");
const cors = require("cors");
const fetch = require("node-fetch");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
// Serve o front-end da pasta raiz (ou mude para 'public')
app.use(express.static(path.join(__dirname))); 

app.post("/api/directions", async (req, res) => {
  const { coordinates, profile = "driving-car" } = req.body;
  const apiKey = process.env.OPENROUTE_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: "API Key não configurada" });
  }

  // Usando a URL que retorna JSON detalhado
  const url = `https://api.openrouteservice.org/v2/directions/${profile}/json`;

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Authorization": apiKey,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ 
        coordinates,
        units: "km" // Já pede a distância em quilômetros
      })
    });

    const data = await response.json();
    
    if (!response.ok) {
      console.error("Erro na ORS:", data);
      return res.status(response.status).json(data);
    }

    res.json(data);
  } catch (error) {
    res.status(500).json({ error: "Erro interno no servidor" });
  }
});

/* ===========================
   GEOCODING (Busca de coordenadas)
=========================== */
app.get("/api/geocode", async (req, res) => {
  const { cidade } = req.query;

  if (!cidade) {
    return res.status(400).json({ error: "Cidade não informada" });
  }

  try {
    // Usamos o endpoint de 'search' do OpenRouteService
    const url = `https://api.openrouteservice.org/geocode/search?api_key=${process.env.OPENROUTE_API_KEY}&text=${encodeURIComponent(cidade)}&size=1`;
    
    console.log(`Buscando coordenadas para: ${cidade}`); // Log para depuração

    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok) {
      console.error("Erro na API do ORS:", data); // Isso aparecerá no seu terminal do VS Code
      return res.status(response.status).json({ error: "Erro na API externa", detail: data });
    }

    res.json(data);
  } catch (error) {
    // Esse log ajuda a identificar se o erro é no código (ex: fetch não instalado)
    console.error("Erro interno no servidor:", error.message);
    res.status(500).json({ error: "Erro ao buscar coordenadas", details: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor pronto em http://localhost:${PORT}`);
});