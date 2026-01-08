let transporteSelecionado = null;

document.querySelectorAll(".transportes button").forEach(botao => {
  botao.addEventListener("click", () => {
    transporteSelecionado = botao.dataset.transporte;
    ativarBotaoSelecionado(botao);
  });
});

document.getElementById("manualDistancia").addEventListener("change", (e) => {
  document.getElementById("distancia").disabled = !e.target.checked;
});

document.getElementById("calcular").addEventListener("click", async () => {
  const origem = document.getElementById("origem").value;
  const destino = document.getElementById("destino").value;
  const inputDistancia = document.getElementById("distancia");

  if (!origem || !destino || !transporteSelecionado) {
    alert("Preencha todos os campos.");
    return;
  }

  let distancia = Number(inputDistancia.value);

  try {
    let distanciaKm = Number(inputDistancia.value) || 0;
    let note = null;
    if (!distanciaKm) {
      inputDistancia.value = "Calculando...";
      const result = await calcularDistancia(origem, destino, transporteSelecionado);
      // result may be {km, method, error} or a plain number (backwards compatibility)
      if (typeof result === 'number') {
        distanciaKm = result;
      } else if (result && typeof result.km === 'number') {
        distanciaKm = result.km;
        if (result.method && result.method === 'haversine') {
          note = 'Distância estimada por linha reta (fallback) — pode diferir da rota real.';
        }
      } else {
        throw new Error('Resposta inválida ao calcular distância');
      }
      inputDistancia.value = Number(distanciaKm).toFixed(2);
    }

    const emissao = calcularEmissaoCO2(distanciaKm, transporteSelecionado);
    mostrarResultado(emissao.kgCO2, distanciaKm, note);

  } catch (error) {
    const msg = error && error.message ? error.message : String(error);
    alert("Erro ao calcular rota: " + msg);
    console.error("Erro ao calcular rota:", error);
    inputDistancia.value = "";
  }
  if (typeof atualizarMapa === 'function') {
    try { atualizarMapa(origem, destino); } catch (err) { console.warn('atualizarMapa falhou:', err); }
  }
  
  
});

document.getElementById("comparar").addEventListener("click", async () => {
  const origem = document.getElementById("origem").value;
  const destino = document.getElementById("destino").value;
  const inputDistancia = document.getElementById("distancia");

  if (!origem || !destino) {
    alert("Preencha origem e destino para comparar.");
    return;
  }

  try {
    let distanciaKm = Number(inputDistancia.value) || 0;
    if (!distanciaKm) {
      inputDistancia.value = "Calculando...";
      // use selected transport as profile if available, otherwise carro
      const profile = transporteSelecionado || 'carro';
      const result = await calcularDistancia(origem, destino, profile);
      if (typeof result === 'number') {
        distanciaKm = result;
      } else if (result && typeof result.km === 'number') {
        distanciaKm = result.km;
      } else {
        throw new Error('Resposta inválida ao calcular distância');
      }
      inputDistancia.value = Number(distanciaKm).toFixed(2);
    }

    const emissoes = {};
    for (const t in FATORES_EMISSAO) {
      const res = calcularEmissaoCO2(distanciaKm, t);
      emissoes[t] = res && typeof res.kgCO2 === 'number' ? res.kgCO2 : Number(res) || 0;
    }
    mostrarComparacao(emissoes, distanciaKm);

  } catch (error) {
    const msg = error && error.message ? error.message : String(error);
    alert("Erro ao calcular rota: " + msg);
    console.error("Erro ao comparar emissões:", error);
    inputDistancia.value = "";
  }
});


