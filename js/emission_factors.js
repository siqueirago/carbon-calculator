
// Fatores de emissão de CO2 em kg por km para diferentes meios de transporte.

export const FATORES_EMISSAO = Object.freeze({

  bicicleta: 0.0, // Bicicletas não emitem CO2 diretamente.
  carro: 0.192,  //Este valor é realista para um carro a gasolina médio
  onibus: 0.105, //Este fator costuma representar a emissão por passageiro. É um valor padrão aceitável para cálculos de pegada de carbono individual.
  caminhao: 0.96 //Valor adequado para um caminhão semipesado/pesado a diesel.
});