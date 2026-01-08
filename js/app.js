

let transporteSelecionado = null;

document.querySelectorAll(".transportes button").forEach(botao => {
  botao.addEventListener("click", () => {
    transporteSelecionado = botao.dataset.transporte;
    ativarBotaoSelecionado(botao);
  });
});

document.getElementById("manualDistancia").addEventListener("change", (e) => {
  const manual = e.target.checked;
  document.getElementById("distancia").disabled = !manual;

  // UX: opcional, mas recomendado
  document.getElementById("origem").disabled = manual;
  document.getElementById("destino").disabled = manual;
});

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
    // 🧮 MODO MANUAL
    if (usarManual) {
      distanciaKm = Number(inputDistancia.value);
      if (!distanciaKm || distanciaKm <= 0) {
        alert("Informe uma distância válida.");
        return;
      }

    // 🌍 MODO AUTOMÁTICO (API)
    } else {
      if (!origem || !destino) {
        alert("Preencha origem e destino.");
        return;
      }

      inputDistancia.value = "Calculando...";
      const result = await calcularDistancia(origem, destino, transporteSelecionado);

      if (typeof result === "number") {
        distanciaKm = result;
      } else if (result && typeof result.km === "number") {
        distanciaKm = result.km;
        if (result.method === "haversine") {
          note = "Distância estimada por linha reta (fallback) — pode diferir da rota real.";
        }
      } else {
        throw new Error("Resposta inválida ao calcular distância");
      }

      inputDistancia.value = distanciaKm.toFixed(2);
    }

    const { kgCO2, gramasCO2 } = calcularEmissaoCO2(distanciaKm, transporteSelecionado);

    if (gramasCO2 < 1) {
      note = "Emissões muito baixas, menos de 1 grama de CO₂.";
    }

    mostrarResultado(kgCO2, distanciaKm, note);

  } catch (error) {
    alert("Erro ao calcular: " + error.message);
    console.error(error);
    inputDistancia.value = "";
  }
});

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

      if (typeof result === "number") {
        distanciaKm = result;
      } else if (result && typeof result.km === "number") {
        distanciaKm = result.km;
      } else {
        throw new Error("Resposta inválida ao calcular distância");
      }

      inputDistancia.value = distanciaKm.toFixed(2);
    }

    if (!distanciaKm || distanciaKm <= 0) {
      alert("Informe uma distância válida.");
      return;
    }

    const emissoes = {};
    for (const t in FATORES_EMISSAO) {
      const res = calcularEmissaoCO2(distanciaKm, t);
      emissoes[t] = res?.kgCO2 || 0;
    }

    mostrarComparacao(emissoes, distanciaKm);

  } catch (error) {
    alert("Erro ao comparar emissões: " + error.message);
    console.error(error);
    inputDistancia.value = "";
  }
});