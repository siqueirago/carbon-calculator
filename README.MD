# 🌱 Calculadora de Emissão de CO₂ por Transporte

## Visão Geral

Uma aplicação web interativa que calcula e compara a **emissão estimada de CO₂** entre diferentes meios de transporte, utilizando **rotas reais via OpenRouteService** e **fallback matemático inteligente** quando a API não está disponível.

## 🚀 Funcionalidades

- 📍 **Cálculo automático de distância** entre duas cidades
- 🗺️ Integração com **OpenRouteService (Directions + Geocoding)**
- 🧮 **Fallback por Haversine** (linha reta) quando a API falha
- 🌍 **Cálculo de emissão de CO₂** por tipo de transporte
- 🔄 **Comparação entre transportes** (bicicleta, carro, ônibus, caminhão)
- 🎯 Interface simples, responsiva e didática
- ⚠️ Aviso visual quando a distância for estimada

## Recursos implementados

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

## Estrutura do projeto

````
📁 projeto/
│
├── index.html
├── css/
│ └── style.css
│
├── js/
│ ├── config.js # API Key
│ ├── routes_data.js # Geocoding + rotas + fallback
│ ├── emissao.js # Cálculo de CO₂
│ └── ui.js # Interface e interações
│
└── README.md

````

- `index.html` — página principal
- `server.js` — servidor Express (serve arquivos estáticos e endpoints `/api/geocode` e `/api/directions`)
- `package.json` — dependências e scripts
- `css/style.css` — estilos e responsividade
- `js/`
  - `app.js` — bindings do front-end (eventos, chamadas a `routes_data`)
  - `calculator.js` — lógica de cálculo de emissões (`calcularEmissaoCO2`)
  - `config.js` — chave da API e fatores de emissão
  - `routes_data.js` — geocoding/directions + fallback por haversine
  - `ui.js` — renderização do resultado e comparação
  - `test_api.js` — exemplos/testes



## Uso

- Preencha `Origem` e `Destino` e escolha um transporte.
- Clique em `Calcular Emissão` para ver o resultado principal.
- Clique em `Comparar Transportes` para ver os cartões com emissões por modo, percentual vs `carro` e barras coloridas.

## Design e acessibilidade

- Layout mobile-first com media queries para tablet e desktop.
- Controles acessíveis (foco, labels), e cores com contraste razoável.

## Desenvolvimento

- Para adicionar novos transportes, ajuste `FATORES_EMISSAO` em `js/config.js` e garanta que `routes_data.getPerfil()` suporte o perfil desejado.
- Mantenha `calculator.js` com funções puras para facilitar testes.

## Testes

- Use `test_api.js` para chamadas de teste e validação básica.


## Licença

- Defina a licença desejada (ex.: MIT) no repositório.

## Contato

- Abra uma issue para dúvidas ou sugestões.

---

Atualizado com novas funcionalidades: comparação, barras color-coded e melhoria da UI.
