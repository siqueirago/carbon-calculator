function calcularEmissaoCO2(kmEfetivo, transporte) {
  const fator = FATORES_EMISSAO[transporte];

  if (fator === undefined) {
    throw new Error("Fator de emissão não definido para: " + transporte);
  }

  const kgCO2 = kmEfetivo * fator;

  return {
    kgCO2: Number(kgCO2.toFixed(2)),
    gramasCO2: Number((kgCO2 * 1000).toFixed(0))
  };
}

