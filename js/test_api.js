#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

async function main() {
  const args = process.argv.slice(2);
  const origem = args[0] || 'São Paulo';
  const destino = args[1] || 'Rio de Janeiro';

  const cfgPath = path.join(__dirname, 'config.js');
  if (!fs.existsSync(cfgPath)) {
    console.error('Arquivo js/config.js não encontrado');
    process.exit(2);
  }

  const cfg = fs.readFileSync(cfgPath, 'utf8');
  const m = cfg.match(/OPENROUTE_API_KEY\s*=\s*['\"]([^'\"]+)['\"]/);
  if (!m) {
    console.error('OPENROUTE_API_KEY não encontrada em js/config.js');
    process.exit(2);
  }
  const OPENROUTE_API_KEY = m[1];

  async function geocode(city) {
    const url = `https://api.openrouteservice.org/geocode/search?api_key=${OPENROUTE_API_KEY}&text=${encodeURIComponent(city)}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Geocoding falhou: ${res.status}`);
    const data = await res.json();
    if (!data.features || !data.features.length) throw new Error('Cidade não encontrada: ' + city);
    const [lon, lat] = data.features[0].geometry.coordinates;
    return { lat, lon };
  }

  async function directions(a, b, profile = 'driving-car') {
    const url = `https://api.openrouteservice.org/v2/directions/${profile}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': OPENROUTE_API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ coordinates: [[a.lon, a.lat], [b.lon, b.lat]] })
    });
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new Error(`Directions falhou: ${res.status} ${text}`);
    }
    const data = await res.json();
    if (!data.features || !data.features.length) throw new Error('Resposta inválida de directions');
    const meters = data.features[0].properties.summary.distance;
    return (meters / 1000).toFixed(2);
  }

  try {
    console.log('Origens:', origem, '→', destino);
    const coo1 = await geocode(origem);
    console.log('Origem coords:', coo1);
    const coo2 = await geocode(destino);
    console.log('Destino coords:', coo2);
    const km = await directions(coo1, coo2, 'driving-car');
    console.log(`Distância (km): ${km}`);
  } catch (err) {
    console.error('Erro:', err && err.message ? err.message : err);
    process.exit(1);
  }
}

main();
