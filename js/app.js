/* ===========================
   IMPORTAÇÕES
=========================== */

import { calcularEmissaoCO2 } from "./calculator.js";
import { FATORES_EMISSAO } from "./emission_factors.js";
import { calcularDistancia } from "./routes_data.js";
import {
  ativarBotaoSelecionado,
  mostrarResultado,
  mostrarComparacao,
  mostrarSobre
} from "./ui.js";

/* ===========================
   ESTADO GLOBAL DO APP
=========================== */

let transporteSelecionado = null;

/* ===========================
   SELEÇÃO DE TRANSPORTE
=========================== */

document.querySelectorAll(".transportes button").forEach(botao => {
  botao.addEventListener("click", () => {
    transporteSelecionado = botao.dataset.transporte;
    ativarBotaoSelecionado(botao);
  });
});

/* ===========================
   DISTÂNCIA MANUAL
=========================== */

document
  .getElementById("manualDistancia")
  .addEventListener("change", e => {
    const manual = e.target.checked;
    const inputDistancia = document.getElementById("distancia");

    inputDistancia.disabled = !manual;
    inputDistancia.value = "";

    document.getElementById("origem").disabled = manual;
    document.getElementById("destino").disabled = manual;
  });

/* ===========================
   CALCULAR EMISSÃO
=========================== */

document.getElementById("calcular").addEventListener("click", async () => {
  const origem = document.getElementById("origem").value.trim();
  const destino = document.getElementById("destino").value.trim();
  const inputDistancia = document.getElementById("distancia");
  const usarManual = document.getElementById("manualDistancia").checked;

  if (!transporteSelecionado) {
    alert("Selecione um meio de transporte.");
    return;
  }

  let distanciaKm = 0;
  let note = null;

  try {
    if (usarManual) {
      distanciaKm = Number(inputDistancia.value);
      if (!distanciaKm || distanciaKm <= 0) {
        alert("Informe uma distância válida.");
        return;
      }
    } else {
      if (!origem || !destino) {
        alert("Preencha origem e destino.");
        return;
      }

      inputDistancia.placeholder = "Calculando...";
      inputDistancia.value = "";

      const result = await calcularDistancia(
        origem,
        destino,
        transporteSelecionado
      );

      if (typeof result === "number") {
        distanciaKm = result;
      } else if (result?.km) {
        distanciaKm = result.km;

        if (result.method === "haversine") {
          note =
            "Distância estimada por linha reta (fallback). Pode diferir da rota real.";
        }
      } else {
        throw new Error("Resposta inválida ao calcular distância.");
      }

      inputDistancia.value = distanciaKm.toFixed(2);
    }

    const { kgCO2, gramasCO2 } = calcularEmissaoCO2(
      distanciaKm,
      transporteSelecionado
    );

    if (gramasCO2 < 1 && !note) {
      note = "Emissões muito baixas, menores que 1 grama de CO₂.";
    }

    mostrarResultado(kgCO2, distanciaKm, note);
  } catch (error) {
    alert("Erro ao calcular: " + error.message);
    console.error(error);
    inputDistancia.value = "";
  }
});

/* ===========================
   COMPARAR TRANSPORTES
=========================== */

document.getElementById("comparar").addEventListener("click", async () => {
  const origem = document.getElementById("origem").value.trim();
  const destino = document.getElementById("destino").value.trim();
  const inputDistancia = document.getElementById("distancia");
  const usarManual = document.getElementById("manualDistancia").checked;

  let distanciaKm = Number(inputDistancia.value) || 0;

  try {
    if (!usarManual && !distanciaKm) {
      if (!origem || !destino) {
        alert("Preencha origem e destino para comparar.");
        return;
      }

      inputDistancia.value = "Calculando...";

      const profile = transporteSelecionado || "carro";
      const result = await calcularDistancia(origem, destino, profile);

      distanciaKm = result?.km ?? result;

      if (!distanciaKm) {
        throw new Error("Resposta inválida ao calcular distância.");
      }

      inputDistancia.value = distanciaKm.toFixed(2);
    }

    if (!distanciaKm || distanciaKm <= 0) {
      alert("Informe uma distância válida.");
      return;
    }

    const emissoes = {};
    for (const tipo in FATORES_EMISSAO) {
      emissoes[tipo] = calcularEmissaoCO2(distanciaKm, tipo).kgCO2;
    }

    mostrarComparacao(emissoes, distanciaKm);
  } catch (error) {
    alert("Erro ao comparar emissões: " + error.message);
    console.error(error);
    inputDistancia.value = "";
  }
});

/* ===========================
   NAVEGAÇÃO RODAPÉ
=========================== */

document.getElementById("link-inicio")?.addEventListener("click", e => {
  e.preventDefault();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

/* ===========================
   BOOT DO APP
=========================== */

document.addEventListener("DOMContentLoaded", () => {
  console.info("🌱 Carbon Calculator iniciado");
});