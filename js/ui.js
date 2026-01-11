/* ===========================
   CONSTANTES
=========================== */

export const TRANSPORT_LABELS = {
  bicicleta: "🚲 Bicicleta",
  carro: "🚗 Carro",
  onibus: "🚌 Ônibus",
  caminhao: "🚚 Caminhão"
};

/* ===========================
   UI – BOTÕES
=========================== */

export function ativarBotaoSelecionado(botao) {
  document
    .querySelectorAll(".transportes button")
    .forEach(b => b.classList.remove("active"));

  botao.classList.add("active");
}

/* ===========================
   RESULTADO PRINCIPAL
=========================== */

export function mostrarResultado(emissaoKg, distanciaKm, note) {
  const div = document.getElementById("resultado");
  const e = Number(emissaoKg || 0).toFixed(2);
  const d = distanciaKm != null ? Number(distanciaKm).toFixed(2) : null;

  let html = `
    <div class="resultado-card">
      <div class="resultado-valor">
        ${e} <span>kg CO₂</span>
      </div>

      ${d ? `<div class="resultado-distancia">📏 Distância: ${d} km</div>` : ""}

      ${note ? `<div class="resultado-note">⚠️ ${note}</div>` : ""}
    </div>
  `;

  div.innerHTML = html;
}

/* ===========================
   COMPARAÇÃO VISUAL
=========================== */

export function mostrarComparacao(emissoesMap, distanciaKm) {
  const container = document.getElementById("comparacao");
  if (!container) return;

  const entries = Object.entries(emissoesMap)
    .map(([tipo, valor]) => ({ tipo, valor: Number(valor) }))
    .sort((a, b) => a.valor - b.valor);

  const menorEmissao = entries[0]?.valor;
  const carroBase = emissoesMap.carro;

  let html = `
    <h3>🌱 Comparação de emissões por Transportes</h3>

    <div class="comparacao-legend">
      <div><span class="dot p-green"></span> Baixa</div>
      <div><span class="dot p-yellow"></span> Média</div>
      <div><span class="dot p-orange"></span> Alta</div>
      <div><span class="dot p-red"></span> Muito alta</div>
    </div>

    <div class="comparacao-grid">
  `;

  entries.forEach(({ tipo, valor }) => {
    const destaque = valor === menorEmissao ? "melhor" : "";

    let percent = null;
    if (carroBase && carroBase > 0) {
      percent = (valor / carroBase) * 100;
    }

    const classe =
      percent === null ? "p-green" :
      percent <= 25 ? "p-green" :
      percent <= 75 ? "p-yellow" :
      percent <= 100 ? "p-orange" : "p-red";

    const fill = percent ? Math.min(percent, 300) : 0;

    html += `
      <div class="comparacao-card ${destaque}">
        <div class="comparacao-titulo">
          ${TRANSPORT_LABELS[tipo] || tipo}
        </div>

        <div class="comparacao-valor">
          ${valor.toFixed(2)} kg CO₂
        </div>

        <div class="comparacao-info">
          📏 ${Number(distanciaKm).toFixed(2)} km
        </div>

        <div class="comparacao-percentual">
          <span class="percent-number" data-target="${percent ? Math.round(percent) : 0}">
            0%
          </span> vs carro
        </div>

        <div class="progress">
          <div
            class="progress-fill ${classe}"
            data-target="${fill}"
            style="width:0%">
          </div>
        </div>

        ${destaque ? `<div class="badge">Menor impacto</div>` : ""}
      </div>
    `;
  });

  html += `</div>`;
  container.innerHTML = html;

  animarComparacao();
}

/* ===========================
   ANIMAÇÕES
=========================== */

function animarComparacao() {
  document.querySelectorAll(".comparacao-card").forEach(card => {
    const fill = card.querySelector(".progress-fill");
    const percentEl = card.querySelector(".percent-number");

    const targetFill = Number(fill?.dataset.target || 0);
    const targetPercent = Number(percentEl?.dataset.target || 0);

    const duration = 700;
    let start = null;

    function step(ts) {
      if (!start) start = ts;
      const t = Math.min(1, (ts - start) / duration);

      if (fill) fill.style.width = `${targetFill * t}%`;
      if (percentEl) percentEl.textContent = `${Math.round(targetPercent * t)}%`;

      if (t < 1) requestAnimationFrame(step);
    }

    requestAnimationFrame(step);
  });
}

/* ===========================
   SOBRE
=========================== */

export function mostrarSobre() {
  const div = document.getElementById("sobre");

  div.innerHTML = `
    <div class="sobre-card">
      <h2>Sobre o Carbon Calculator</h2>
      <p>
        O <strong>Carbon Calculator</strong> é uma aplicação desenvolvida durante
        o <strong>Bootcamp DIO – GitHub Copilot: Código na Prática</strong>,
        com o objetivo de estimar emissões de CO₂ associadas a viagens.
      </p>
      <p>
        A ferramenta incentiva escolhas mais sustentáveis ao permitir a
        comparação entre diferentes meios de transporte.
      </p>
      <p>
        Projeto open-source por <strong>Júlio Siqueira</strong>.
      </p>
    </div>
  `;
}

/* ===========================
   NAVEGAÇÃO (SOBRE)
=========================== */

document.addEventListener("DOMContentLoaded", () => {
  const link = document.getElementById("link-sobre");

  if (link) {
    link.addEventListener("click", e => {
      e.preventDefault();
      mostrarSobre();
      document.getElementById("sobre")?.scrollIntoView({ behavior: "smooth" });
      history.replaceState(null, "", "#sobre");
    });
  }

  if (location.hash === "#sobre") {
    mostrarSobre();
    document.getElementById("sobre")?.scrollIntoView();
  }
});

