# Carbon Calculator

## Visão Geral

Aplicação simples (HTML/CSS/JS + Node.js) para estimar a emissão de CO₂ por viagem e comparar modos de transporte.

Principais características:

- Cálculo de emissões baseado em km e fatores por transporte
- UI responsiva com visualizações e comparações
- Proxy de rotas/geocoding via `server.js` (OpenRouteService)

## Novos recursos implementados

- Comparação de emissões entre transportes com cartão visual para cada modo
- Barras de progresso color-coded (verde/amarelo/laranja/vermelho) mostrando percentual vs `carro` (carro = 100%)
- Animação das barras e legenda explicativa
- Switch estilizado para inserir distância manualmente
- Resultado principal formatado em cartão com destaque e nota

## Estrutura do projeto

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

## Instalação e execução (local)

1. Instale dependências:

```bash
npm install
```

2. Inicie o servidor (usa porta `3000` por padrão):

```bash
node server.js
# ou, para um servidor estático rápido (sem proxy):
npx http-server -c-1 .
```

3. Abra no navegador: `http://localhost:3000`

> Observação: para o proxy de rotas/geocoding funcionar, defina a variável de ambiente `OPENROUTE_API_KEY` ou atualize `js/config.js` com sua chave.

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

## Contribuição

- Fork → branch com feature → pull request. Documente alterações e atualize este README.

## Licença

- Defina a licença desejada (ex.: MIT) no repositório.

## Contato

- Abra uma issue para dúvidas ou sugestões.

---

Atualizado com novas funcionalidades: comparação, barras color-coded e melhoria da UI.
