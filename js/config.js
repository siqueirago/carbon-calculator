// js/config.js

// Chave da API do OpenRouteService (substitua pela sua própria chave).
const OPENROUTE_API_KEY = "eyJvcmciOiI1YjNjZTM1OTc4NTExMTAwMDFjZjYyNDgiLCJpZCI6IjQ5YzE4ZjZiYzNkYTRlODBiZjk0OTcxNzg0MmZmMTQ0IiwiaCI6Im11cm11cjY0In0=";

// Fatores de emissão de CO2 em kg por km para diferentes meios de transporte.
const FATORES_EMISSAO = {
  bicicleta: 0.0,        // zero emissão direta 
  carro: 0.12,          // carro médio a combustão (≈ 120 g/km)
  onibus: 0.089,         // ônibus urbano por passageiro (≈ 89 g/km)
  caminhao: 0.96         // caminhão pesado (carga) (≈ 960 g/km)
};