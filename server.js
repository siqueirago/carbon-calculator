

const express = require('express');
const path = require('path');
const fetch = require('node-fetch');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Obter a chave da API do ambiente, fallback para js/config.js (não recomendado)

let OPENROUTE_API_KEY = process.env.OPENROUTE_API_KEY || null;
if (!OPENROUTE_API_KEY) {
  try {
    const cfg = fs.readFileSync(path.join(__dirname, 'js', 'config.js'), 'utf8');
    const m = cfg.match(/OPENROUTE_API_KEY\s*=\s*['\"]([^'\"]+)['\"]/);
    if (m) OPENROUTE_API_KEY = m[1];
  } catch (e) {
    // ignore
  }
}

if (!OPENROUTE_API_KEY) {
  console.warn('Warning: OPENROUTE_API_KEY not set. Proxy requests will fail without a valid key. Set env OPENROUTE_API_KEY.');
}

app.use(express.json());
app.use(express.static(path.join(__dirname)));

app.get('/api/geocode', async (req, res) => {
  const text = req.query.text;
  if (!text) return res.status(400).json({ error: 'text query required' });
  if (!OPENROUTE_API_KEY) return res.status(500).json({ error: 'OPENROUTE_API_KEY not configured on server' });
  const url = `https://api.openrouteservice.org/geocode/search?api_key=${OPENROUTE_API_KEY}&text=${encodeURIComponent(text)}`;
  try {
    const resp = await fetch(url);
    const body = await resp.text();
    res.status(resp.status).type('application/json').send(body);
  } catch (err) {
    res.status(502).json({ error: 'Bad gateway', detail: String(err) });
  }
});

app.post('/api/directions', async (req, res) => {
  const profile = req.query.profile || req.body.profile || 'driving-car';
  const coordinates = req.body.coordinates;
  if (!coordinates || !Array.isArray(coordinates)) return res.status(400).json({ error: 'coordinates array required in body' });
  if (!OPENROUTE_API_KEY) return res.status(500).json({ error: 'OPENROUTE_API_KEY not configured on server' });
  const url = `https://api.openrouteservice.org/v2/directions/${profile}`;
  try {
    const resp = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': OPENROUTE_API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ coordinates })
    });
    const body = await resp.text();
    res.status(resp.status).type('application/json').send(body);
  } catch (err) {
    res.status(502).json({ error: 'Bad gateway', detail: String(err) });
  }
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
