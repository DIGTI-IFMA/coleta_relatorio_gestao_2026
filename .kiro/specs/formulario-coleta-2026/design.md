# Projeto técnico

## Visão geral

Há dois caminhos. A **Fase 1** mantém o formulário como arquivo. A **Fase 2** cria o sistema online. A Fase 2 só começa depois das decisões em aberto.

## Como funciona hoje

- `formulario/` roda inteiro no navegador. As respostas são um mapa `id → resposta`, descrito em `dados/LEIA-ME.md`.
- Aberto como arquivo, salva em IndexedDB. O setor baixa um `.json` e envia à PROPLADI, que recebe vários de uma vez em **Resultado 2026**.
- A versão publicada no Claude usa o banco de dados e o armazenamento de imagens do próprio Claude.

## O que muda fora do Claude

| Assunto | No Claude | No arquivo | No sistema online |
|---|---|---|---|
| Onde ficam as respostas | Banco do Claude | Navegador de cada pessoa | Banco de dados do IFMA |
| Imagens | Armazenamento do Claude | Dentro do arquivo de respostas | Armazenamento de arquivos do servidor |
| Entrada | Conta Claude com permissão | Sem login | Login com setor definido na conta |
| Nome e setor | Informados pela pessoa | Informados pela pessoa | Vêm da conta |
| Permissão por setor | Conferida só na tela | Conferida só na tela | Conferida no servidor |
| Ver respostas dos outros | Sim | Não | Conforme decisão da PROPLADI |
| Juntar as respostas | Automático | PROPLADI recebe os arquivos | Automático |

**Importante:** hoje a regra “só o setor responsável altera” é uma trava da tela. Ela organiza o trabalho, mas não é segurança. No sistema online, o servidor precisa conferir.

## Proposta para o sistema online

```
Navegador (telas atuais adaptadas)
   │ HTTPS
Servidor (login, permissões, gravação, recebimento de arquivos)
   ├── Banco de dados relacional (respostas, versões, setores, contas)
   └── Armazenamento de imagens
```

Recomendação a validar com a DIGTI: reaproveitar as telas de `formulario/` e trocar primeiro só a gravação. Isso reduz o risco de perder regras já testadas. A linguagem do servidor e o banco devem ser os que a DIGTI já mantém.

### Tabelas do banco

- `ciclo`: ano do relatório e situação (teste, aberto, encerrado).
- `conta`: identificação institucional, nome, setor e papel (`setor` ou `coordenacao`).
- `item_responsavel`: item, setor que responde e setores que validam. Carga: `dados/setores.json` e, na Identificação, `dados/partes/03-identificacao.json`.
- `resposta`: ciclo, id do item, conteúdo (JSON), autoria, data e número da versão. Única por ciclo e id.
- `resposta_versao`: cópia de cada versão anterior.
- `imagem`: arquivo, tipo, tamanho e quem enviou.

O conteúdo do relatório (`dados/partes`) é carregado como dado somente de leitura.

### Operações do servidor

| Operação | Regra |
|---|---|
| Ler respostas do ciclo | Conta com login |
| Gravar resposta | Setor que responde ou PROPLADI. Envia a versão que a pessoa viu; se mudou, o servidor avisa |
| Validar item | Só setor validador |
| Decidir divergência e mudar responsável | Só PROPLADI |
| Enviar imagem | PNG ou JPG, com limite de tamanho, conferindo o tipo real |
| Receber arquivo de respostas | Só PROPLADI. Conferir formato e ids; guardar o que for substituído |

### Onde mexer no código atual

- `put`, `flush` e `abreLocal`, em `02-base.js`: gravação.
- `can` e `own`: permissão na tela. Repetir a regra no servidor.
- `guardaI` e `srcI`: envio e endereço das imagens.
- `start`, em `07-eventos-e-inicio.js`: abertura, nome e setor.
- `receive`, em `06-partes-resultado-word.js`: recebimento de arquivos.

## Erros

- Falha ao salvar: manter o texto na tela, avisar e tentar de novo.
- Sessão vencida: pedir novo login sem perder o que foi digitado.
- Arquivo recebido inválido: dizer qual arquivo e não gravar nada dele.

## Testes

- Comparar cada parte com `formulario/index.html`: mesma ordem, mesmos textos e números.
- Digitação de números: `1234567,89` vira `1.234.567,89`; `19.5` é avisado, não adivinhado.
- Setor sem permissão recebe recusa do servidor, mesmo sem usar a tela.
- Dois setores preenchem, a PROPLADI recebe, e o Word sai na ordem certa.
- Tópico novo com texto, tabela e imagem aparece no menu, no resultado e no Word.

## Decisões em aberto

1. O objetivo é só editar o formulário ou ter um sistema online?
2. Onde o sistema será hospedado e quem vai mantê-lo?
3. Como será o login? Verificar com a DIGTI se é possível usar a conta institucional.
4. Os setores podem ver as respostas uns dos outros?
5. Quem responde os itens com `a_confirmar` em `dados/setores.json`?
6. Qual é o prazo da coleta? Se for curto, use a versão em arquivo neste ano e deixe o sistema online para o próximo ciclo.
