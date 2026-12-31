# Dados do formulário

| Arquivo | Conteúdo |
|---|---|
| `indice.json` | As 36 partes, na ordem do relatório, com capítulo e setor |
| `partes/NN-nome.json` | Todo o conteúdo de cada parte |
| `setores.json` | Quem responde e quem valida cada item, e as dúvidas a confirmar |
| `ligacoes-de-conflito.json` | Pares de lugares que trazem a mesma informação |
| `conflitos-do-relatorio-2025.json` | Divergências que já existiam no relatório publicado |
| `exemplo-de-respostas.json` | Exemplo **fictício** do arquivo que um setor devolve |

## Partes

`topicos` está na ordem do relatório. Cada tópico tem `titulo_do_slide` e `blocos`, também em ordem. A Identificação (`03`) é diferente: tem `blocos` com itens, cada um com seu setor.

| `tipo` do bloco | O que é |
|---|---|
| `texto` | Texto com `relatorio_2024` e `relatorio_2025`. Recebe Mantém, Muda ou Retirar |
| `figura` | Imagem do relatório, em `imagens/`, que pode ser trocada |
| `tabela` | Tabela com histórico e coluna 2026 a preencher |
| `grafico` | Gráfico desenhado a partir da tabela indicada em `tabela` |
| `mensagem_word` | Só na Mensagem do Reitor: mensagem inteira, que aceita .docx |

### Tabelas

- `valores` traz um número por ano ou, se há várias colunas, um valor por coluna em cada ano. `null` = não consta no relatório.
- `unidade`: `R$ mil` quer dizer que 1.000 vale R$ 1 milhão. `null` = quantidade.
- `anos_opcionais`: anos em que o campo vazio pode ser preenchido, sem ser pendência.
- `papel` da linha: `subtotal_do_grupo` (soma das linhas seguintes, até o próximo subtotal), `valor_negativo_esperado` ou `depois_do_total`.
- `calculo`: o valor vem de outras linhas ou tabelas. Com `digitavel: true`, a soma aparece como sugestão e a pessoa pode digitar outro valor.
- `total`: em 2026 é calculado. O total publicado de 2024 e 2025 fica como está, mesmo quando não bate com a soma.
- `regras`: comportamento da tabela, como casas decimais, linhas em branco valendo zero e soma obrigatória de 100%.
- `formato`: `lista_de_contratos` e `lista_de_editais` recebem linhas novas a cada ano; `historico` traz as de anos anteriores.

### Gráficos

`forma` é o tipo usado no Relatório 2025. `eixo` e `series` mostram os dados no estado atual, com 2026 vazio. `config_original` é a configuração usada por `formulario/js/05-graficos.js`, onde estão também as cores.

## Arquivo de respostas

`{ "tipo": "coleta-rg2026-identificacao", "respostas": { "<id>": { ... } } }`. Apesar do nome, o tipo vale para todas as partes.

Campos comuns: `por` (nome), `setor`, `em` (data e hora em ISO 8601), `st` (`sim` = Mantém, `nao` = Muda, `fora` = Retirar), `v` (texto), `img` (imagem), `obs` (fonte ou observação), `cr` (criação, usada na ordem).

| Id da resposta | Significado |
|---|---|
| `f-…`, `ug-…` | Item ou unidade gestora da Identificação |
| `add-…` | Informação acrescentada na Identificação; `bloco` diz onde |
| `n-…` igual ao `id` de um texto ou figura | Resposta do texto ou da figura |
| `n-<tabela>-<linha>` | Valores de 2026: `c0`, `c1`… um por coluna, como texto (“1.234,56”) |
| `n-<tabela>-x…` | Linha acrescentada; `nome` é o título e `bloco`, o grupo |
| `n-<tabela>-h24`, `-h25` | Ano opcional preenchido: campos `h<linha>_<coluna>` |
| `n-<tabela>-obs` | Fonte e data da consulta |
| `n-<tabela>-nap` | “Não se aplica em 2026” |
| `n-<tabela>-p…` | Parágrafo, imagem (`fig`) ou tabela (`tab`, em JSON) acrescentados; `bloco` = antes ou depois da tabela |
| `n-<parte>-top…` | Tópico novo: `nome` = título, `de` = primeiro id do tópico depois do qual entra (`ini` = começo) |
| `n-fim-<parte>`, `fim-<setor>` | Parte ou setor concluído |
| `val-<item>-<setor>` | Validação de um setor (`ok` ou `div`) |
| `dec-<item>` | Decisão da PROPLADI sobre a divergência |
| `resp-<item>` | Mudança de responsável: `r` responde, `vs` validam |

`<parte>` é o `id` do arquivo em `partes/`. Em Dados contábeis o id é `cont`, mas o tópico novo usa só `con` (`n-con-top…`) e a conclusão usa `n-fim-cont`.

Ao receber arquivos, vale a resposta com `em` mais recente para cada id.
