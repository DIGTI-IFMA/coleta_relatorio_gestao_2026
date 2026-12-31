---
inclusion: always
---
# Organização da pasta

```
formulario/                 versão atual, funcionando
  index.html
  css/estilo.css
  css/identidade.css                 cores da PROPLADI, cartões, barra superior, temas (sobrepõe estilo.css)
  img/                               logotipo e ícones da PROPLADI
  js/01-identificacao-e-setores.js   itens da Identificação, unidades gestoras, responsáveis
  js/02-base.js                      respostas, gravação, permissões por setor
  js/03-dados-2025.js                textos, tabelas e lista das partes
  js/04-tabelas.js                   tópico novo, cálculos, tabelas, conflitos
  js/05-graficos.js                  gráficos
  js/06-partes-resultado-word.js     menu, partes, resultado, Word, imagens, recebimento
  js/planilha.js                     envio e recebimento das respostas pela planilha do Google
  js/painel.js                       painel de acompanhamento (andamento por setor e por parte), só admin
  js/login.js                        login com Google, perfil (admin e setores), foco no próprio setor
  js/acesso.js                       tela Acesso: admin libera e-mails e setores
  js/aparencia.js                    tema, texto maior, identificação compacta, próximo pendente
  js/07-eventos-e-inicio.js          cliques, digitação, início
apps-script/                código do Google Apps Script que a planilha usa (Codigo.gs)
  js/imagens-2025.js                 figuras embutidas (não ler)
dados/                      dados em JSON legível (veja dados/LEIA-ME.md)
imagens/                    figuras do Relatório 2025
referencia/                 formulário em um arquivo só (não ler inteiro)
assets/                     logotipo e ícone originais da PROPLADI, em alta resolução
```

- Nomes de arquivos, telas e mensagens em português.
- Os `id` de textos, tabelas, linhas e figuras são permanentes: as respostas são ligadas a eles. Não renomeie.
