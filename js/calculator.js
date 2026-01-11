import { FATORES_EMISSAO } from "./emission_factors.js";

export function calcularEmissaoCO2(distanciaKm, transporte) {
  const fator = FATORES_EMISSAO[transporte];

  if (fator === undefined) {
    throw new Error("Transporte inválido");
  }

  if (typeof distanciaKm !== "number" || distanciaKm <= 0) {
    return { kgCO2: 0, gramasCO2: 0 };
  }

  const kgCO2 = distanciaKm * fator;
  const gramasCO2 = kgCO2 * 1000;

  return { kgCO2, gramasCO2 };
}
