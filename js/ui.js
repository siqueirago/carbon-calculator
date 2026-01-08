
// js/ui.js

// Função para mostrar o resultado da emissão de CO2 e distância.


const TRANSPORT_LABELS = {
  bicicleta: "🚲 Bicicleta",
  carro: "🚗 Carro",
  onibus: "🚌 Ônibus",
  caminhao: "🚚 Caminhão"
};

// Resultado principal
function mostrarResultado(emissaoKg, distanciaKm, note) {
  const div = document.getElementById("resultado");
  const e = Number(emissaoKg || 0).toFixed(2);
  const d = distanciaKm != null ? Number(distanciaKm).toFixed(2) : null;

  let html = `
    <div class="resultado-card">
      <div class="resultado-valor">${e} <span>kg CO₂</span></div>
      ${d ? `<div class="resultado-distancia">📏Distancia: ${d} km</div>` : ""}
      ${note ? `<div class="resultado-note">⚠️ ${note}</div>` : ""}
    </div>
  `;
  div.innerHTML = html;
}

// Comparação visual entre transportes
function mostrarComparacao(emissoesMap, distanciaKm) {
  const container = document.getElementById("comparacao");
  if (!container) return;

  const entries = Object.entries(emissoesMap)
    .map(([tipo, valor]) => ({ tipo, valor: Number(valor) }))
    .sort((a, b) => a.valor - b.valor);
  const menorEmissao = entries[0]?.valor;
  // capture carro baseline value for percent calculations
  const emissoesCarro = emissoesMap['carro'] ?? emissoesMap['carro'] === 0 ? emissoesMap['carro'] : null;

  let legendHtml = `
    <div class="comparacao-legend">
      <div class="legend-item"><span class="dot p-green"></span> Baixa (0-25%)</div>
      <div class="legend-item"><span class="dot p-yellow"></span> Média (25-75%)</div>
      <div class="legend-item"><span class="dot p-orange"></span> Alta (75-100%)</div>
      <div class="legend-item"><span class="dot p-red"></span> Muito alta (&gt;100%)</div>
    </div>
  `;

  let html = `
    <h3>🌱 Comparação de emissões</h3>
    ${legendHtml}
    <div class="comparacao-grid">
  `;

  entries.forEach(({ tipo, valor }) => {
    const destaque = valor === menorEmissao ? "melhor" : "";
    // percent vs carro baseline (carro = 100%)
    const carroValor = Number(emissoesCarro);
    let percent = null;
    if (!isNaN(carroValor) && carroValor > 0) {
      percent = (valor / carroValor) * 100;
    } else {
      percent = null; // carro inválido
    }
    const pctDisplay = percent === null ? '—' : '0%'; // start at 0% for animation
    const pctClass = (p) => {
      if (p === null) return 'p-green';
      if (p <= 25) return 'p-green';
      if (p <= 75) return 'p-yellow';
      if (p <= 100) return 'p-orange';
      return 'p-red';
    };
    const fill = percent === null ? 0 : Math.min(percent, 300); // cap visual fill

    html += `
      <div class="comparacao-card ${destaque}">
        <div class="comparacao-titulo">${TRANSPORT_LABELS[tipo] || tipo}</div>
        <div class="comparacao-valor">${valor.toFixed(2)} kg CO₂</div>
        <div class="comparacao-info">📏 ${Number(distanciaKm).toFixed(2)} km</div>
        <div class="comparacao-percentual"><span class="percent-number" data-target="${percent === null ? 0 : Math.round(percent)}">${pctDisplay}</span> vs carro</div>
        <div class="progress" role="progressbar" aria-valuenow="${percent === null ? 0 : Math.round(percent)}" aria-valuemin="0" aria-valuemax="200">
          <div class="progress-fill ${pctClass(percent)}" data-target="${fill}" style="width:0%"></div>
        </div>
        ${destaque ? `<div class="badge">Menor impacto</div>` : ""}
      </div>
    `;
  });

  html += `</div>`;
  container.innerHTML = html;
  // start animations for progress bars and percent numbers
  animateComparacao();
}

function animateComparacao() {
  const cards = document.querySelectorAll('.comparacao-card');
  cards.forEach(card => {
    const fillEl = card.querySelector('.progress-fill');
    const pctEl = card.querySelector('.percent-number');
    const targetFill = fillEl ? Number(fillEl.dataset.target) || 0 : 0;
    const targetPct = pctEl ? Number(pctEl.dataset.target) || 0 : 0;
    const duration = 700;
    let start = null;
    function step(ts) {
      if (!start) start = ts;
      const elapsed = ts - start;
      const t = Math.min(1, elapsed / duration);
      if (fillEl) fillEl.style.width = (targetFill * t) + '%';
      if (pctEl) pctEl.textContent = Math.round(targetPct * t) + '%';
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  });
}

//sobre
function mostrarSobre() {
  const div = document.getElementById("sobre");
  let html = `
    <div class="sobre-card">
      <h2>Sobre o Carbon Calculator</h2>
      <p>O Carbon Calculator é uma ferramenta desenvolvida para ajudar usuários a estimar as emissões de CO₂ associadas às suas viagens utilizando diferentes meios de transporte. Nosso objetivo é promover a conscientização sobre o impacto ambiental do transporte e incentivar escolhas mais sustentáveis.</p>
      <p>Desenvolvido por Júlio Siqueira, este projeto é open-source e está disponível no GitHub. Sinta-se à vontade para contribuir ou sugerir melhorias!</p>
      <p>Para mais informações, visite nossa página no <a href="https://github.com/juliosiqueira/carbon-calculator" target="_blank" rel="noopener">GitHub</a>.</p>
    </div>
  `;
  div.innerHTML = html;
}

// adiciona listener para o link "Sobre" e trata hash na URL
document.addEventListener('DOMContentLoaded', () => {
  const link = document.getElementById('link-sobre') || document.querySelector('a[href="#sobre"]') || document.querySelector('a[href="sobre"]');
  if (link) {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      mostrarSobre();
      const div = document.getElementById('sobre');
      if (div) div.scrollIntoView({ behavior: 'smooth' });
      try { history.replaceState(null, '', '#sobre'); } catch (err) { /* ignore */ }
    });
  }

  if (location.hash === '#sobre') {
    mostrarSobre();
    const div = document.getElementById('sobre');
    if (div) div.scrollIntoView();
  }
});

