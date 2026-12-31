---
inclusion: always
---
# Tecnologia

## Versão atual (`formulario/`)
- HTML, CSS e JavaScript puros, sem instalação, sem compilação e sem bibliotecas.
- Os arquivos de `formulario/js/` são scripts comuns, carregados em ordem e com variáveis compartilhadas. Não são módulos: a ordem em `index.html` importa.
- Aberto como arquivo, salva em IndexedDB no navegador da pessoa e exporta um `.json`.
- O código também tem um modo online que só existe dentro do Claude (`window.claude`: `db`, `assets`, `downloads`). Fora dele, esse trecho fica desligado. Está em `02-base.js`, `06-partes-resultado-word.js` e `07-eventos-e-inicio.js`.
- O Word (.docx) é gerado no próprio navegador, em `06-partes-resultado-word.js`.
- A fonte Public Sans vem do Google Fonts. Sem internet, a página usa a fonte do sistema.

## Cuidados
- Não leia por inteiro `formulario/js/imagens-2025.js` (7,5 MB) nem o HTML de `referencia/` (8,5 MB).
- `formulario/js/03-dados-2025.js` usa nomes curtos. Para entender os dados, use a pasta `dados/`.
- `formulario/` não lê a pasta `dados/`: são duas cópias dos mesmos dados. Se mudar uma, avise que a outra ficou diferente.
- Todo texto vindo de respostas ou arquivos deve ser tratado como texto, nunca como HTML.
- Para a versão online, a tecnologia ainda não foi escolhida. Veja `design.md`.
