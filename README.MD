# 🌱 Calculadora de Emissão de CO₂ por Transporte

## Visão Geral

Uma aplicação web interativa que calcula e compara a **emissão estimada de CO₂** entre diferentes meios de transporte, utilizando **rotas reais via OpenRouteService** e **fallback matemático inteligente** quando a API não está disponível.

Este projeto foi desenvolvido como parte do **Bootcamp da [DIO](https://web.dio.me/home) – GitHub Copilot: Código na Prática**, com foco em aplicar conceitos reais de desenvolvimento de software, integração com APIs externas e boas práticas de código, utilizando o GitHub Copilot como apoio no processo de criação.

A aplicação tem como **objetivo principal ajudar pessoas e organizações a estimarem as emissões de CO₂ geradas por diferentes meios de transporte**, promovendo maior conscientização ambiental e incentivando escolhas mais sustentáveis no dia a dia.

## 🚀 Funcionalidades

- 📍 **Cálculo automático de distância** entre duas cidades
- 🗺️ Integração com **OpenRouteService (Directions + Geocoding)**
- 🧮 **Fallback por Haversine** (linha reta) quando a API falha
- 🌍 **Cálculo de emissão de CO₂** por tipo de transporte
- 🔄 **Comparação entre transportes** (bicicleta, carro, ônibus, caminhão)
- 🎯 Interface simples, responsiva e didática
- ⚠️ Aviso visual quando a distância for estimada

## 🧰 Recursos implementados

- Comparação de emissões entre transportes com cartão visual para cada modo
- Barras de progresso color-coded (verde/amarelo/laranja/vermelho) mostrando percentual vs `carro` (carro = 100%)
- Animação das barras e legenda explicativa
- Switch estilizado para inserir distância manualmente
- Resultado principal formatado em cartão com destaque e nota

## 🛠️ Tecnologias Utilizadas

- **HTML5**
- **CSS3**
- **JavaScript (Vanilla)**
- **OpenRouteService API**
- **Fetch API**
- **Geocoding + Directions V2**
- **GitHub Copilot**

## 📦 Estrutura do Projeto

````
📁 projeto/
│
├── index.html
📁 css/
│  └── style.css
│
📁 images/
│  ├── img_01.png
│  └── img_02.png
│
📁 js/
│  ├── app.js
│  ├── calculator.js # Cálculo de CO₂
│  ├── config.js # API Key
│  ├── routes_data.js # Geocoding + rotas + fallback
│  ├── test_api.js
│  └── ui.js # Interface e interações
│
├── server.js
└── README.md
````

## 🧪 Uso

- Preencha `Origem` e `Destino` e escolha um transporte.
- Clique em `Calcular Emissão` para ver o resultado principal.
- Clique em `Comparar Transportes` para ver os cartões com emissões por modo, percentual vs `carro` e barras coloridas.

## 🎨 Design e acessibilidade

- Layout mobile-first com media queries para tablet e desktop.
- Controles acessíveis (foco, labels), e cores com contraste razoável.

## 🌱 Impacto Ambiental

Este projeto visa:

- Conscientização ambiental
- Educação sobre mobilidade sustentável
- Apoio à tomada de decisão baseada em dados

## 🧩 Desenvolvimento

- Para adicionar novos transportes, ajuste `FATORES_EMISSAO` em `js/config.js` e garanta que `routes_data.getPerfil()` suporte o perfil desejado.
- Mantenha `calculator.js` com funções puras para facilitar testes.

## 👨‍💻 Autor

Projeto desenvolvido com foco em engenharia, sustentabilidade e impacto real.
Se este projeto te ajudou ou inspirou, ⭐ deixe uma estrela no repositório!

## 📄 Licença

- Este projeto é livre para fins educacionais e de estudo.
