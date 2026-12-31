# Ligar o formulário à planilha do Google

## 1. Criar a planilha e o script
1. No Google Drive conta institucional, crie uma planilha nova. Nome sugerido: `Coleta RG 2026 – respostas`.
2. Na planilha, abra **Extensões > Apps Script**.
3. Apague o que estiver no editor e cole o conteúdo de `Codigo.gs`.
4. Na primeira linha de código, troque `TROQUE-ESTA-CHAVE` por uma senha longa inventada por você. Exemplo: 30 letras e números sem sentido.
5. Salve (ícone do disquete).

## 2. Publicar
1. Clique em **Implantar > Nova implantação**.
2. Em "Selecionar tipo", escolha **App da Web**.
3. Configure:
   - **Executar como:** Eu (sua conta)
   - **Quem pode acessar:** Qualquer pessoa
4. Clique em **Implantar** e autorize quando o Google pedir. Se aparecer "app não verificado", clique em *Avançado > Acessar (não seguro)*. O script é seu.
5. Copie o endereço que termina em `/exec`.

Se a opção "Qualquer pessoa" não existir, o administrador do Google Workspace do IFMA bloqueou. Use uma conta Gmail comum para a planilha, ou peça à DIGTI para liberar.

## 3. Ligar o formulário
Abra `formulario/js/planilha.js` e preencha a primeira linha de código:

```js
const REMOTE={url:'https://script.google.com/macros/s/XXXX/exec',chave:'a mesma senha do passo 1.4'};
```

Abra o formulário, escolha o setor e escreva uma resposta. Em alguns segundos, a aba `respostas` da planilha mostra uma linha nova.

## O que aparece na planilha
Uma linha por resposta. Colunas A a F são para leitura: `id`, `setor`, `por` (nome), `em` (data e hora), `st` e `texto`. Os pedaços `json1`, `json2`... guardam a resposta completa, com tabelas e imagens. **Não edite nem apague estas colunas**, nem o `id`: o formulário lê delas.
Filtros e ordenação funcionam normalmente. Para análise, copie a aba para outra planilha.

## Painel na planilha
1. Recarregue a planilha. Aparece o menu **Coleta RG 2026** ao lado de "Ajuda".
2. Clique em **Coleta RG 2026 > Criar ou refazer o painel**. Na primeira vez, o Google pede autorização de novo.
3. A aba **painel** mostra o total de respostas e de pessoas, as respostas por setor, Mantém/Muda/Retirar por setor, quem respondeu, as respostas por dia e as conclusões. As fórmulas se atualizam sozinhas.

A planilha não sabe quantos itens faltam: isso só o formulário calcula. Para ver pendências e percentual, use a aba **Painel** do formulário.

Só vê a planilha quem você compartilhar nela (botão Compartilhar). Ela continua privada mesmo com o script publicado.

## Ao mudar o script
Depois de qualquer mudança em `Codigo.gs`: cole o arquivo novo no editor, **mantendo a sua chave na linha `const CHAVE`**, salve e use **Implantar > Gerenciar implantações**, clique no lápis, escolha **Nova versão** em "Versão" e clique em **Implantar**. O endereço continua o mesmo. Sem a nova versão, o site continua usando o código antigo.

## Limites e cuidados
- A chave fica visível para quem abrir o código da página. Ela evita envio por engano, mas não impede alguém que queira atrapalhar. Não é login.
- Quem tem o endereço e a chave pode ler e gravar respostas. Não use para dados pessoais ou sigilosos.
- Se duas pessoas editam o mesmo item ao mesmo tempo, vale a gravação mais recente.
- Respostas muito grandes (acima de cerca de 500 mil caracteres) são gravadas sem a imagem.
- O botão **Baixar respostas** continua existindo e serve de cópia de segurança.

---

# Login com Google (contas @ifma.edu.br)

Com o login ligado:
- Só entra quem tem conta **@ifma.edu.br** e foi **liberado** por um administrador.
- O nome vem da conta Google, e o setor vem da liberação. Ninguém responde por um setor que não é seu: a planilha recusa.
- Painel e Acesso aparecem só para administradores.
- Quem não é admin vê só as partes do seu setor. O botão "Ver todo o relatório" mostra o resto.
- A chave antiga deixa de valer.

## 1. Criar o ID do cliente no Google Cloud (uma vez, ~10 min)
1. Entre em https://console.cloud.google.com com o seu e-mail do IFMA.
2. No topo, clique no seletor de projeto > **Novo projeto**. Nome: `Coleta RG 2026`. Clique em **Criar** e depois selecione o projeto criado.
   - Se aparecer que você não tem permissão para criar projetos, o administrador do Google do IFMA bloqueou: peça à DIGTI para criar o projeto ou o ID do cliente com os dados abaixo.
3. No menu ☰, vá em **APIs e serviços > Tela de permissão OAuth** (em algumas contas aparece como **Google Auth Platform**). Clique em **Começar** e preencha:
   - Nome do app: `Coleta do Relatório de Gestão 2026`
   - E-mail de suporte: o seu
   - Público: **Interno** (só pessoas do IFMA)
   - Dados de contato: o seu e-mail
   - Não é preciso acrescentar escopos.
4. Vá em **Clientes** (ou **APIs e serviços > Credenciais > Criar credenciais > ID do cliente OAuth**):
   - Tipo de aplicativo: **Aplicativo da Web**
   - Nome: `Formulário GitHub Pages`
   - **Origens JavaScript autorizadas**: clique em Adicionar URI e cole `https://digti-ifma.github.io`
     (para testar no seu computador, acrescente também `http://localhost:8000`)
   - URIs de redirecionamento: deixe vazio.
5. Clique em **Criar** e copie o **ID do cliente**, que termina em `.apps.googleusercontent.com`. Ele não é segredo: pode ficar no código.

## 2. Atualizar o script da planilha
1. Abra a planilha > **Extensões > Apps Script**. Anote a sua chave atual (linha `const CHAVE`).
2. Apague tudo e cole o `Codigo.gs` novo. No topo, preencha:
   - `CLIENTE_ID`: o ID do cliente copiado no passo 1.5
   - `ADMINS`: os e-mails dos administradores, entre aspas e separados por vírgula. Exemplo: `['fulana@ifma.edu.br', 'ciclano@ifma.edu.br']`
   - `CHAVE`: a sua chave atual (só vale enquanto `CLIENTE_ID` estiver vazio)
3. Salve e use **Implantar > Gerenciar implantações > lápis > Nova versão > Implantar**.
4. O Google pede autorização de novo, porque o script agora confere o login com o Google ("conectar a um serviço externo"). Autorize.

## 3. Ligar no formulário
Em `formulario/js/planilha.js`, preencha `cliente` com o mesmo ID do cliente:
```js
const REMOTE={url:'...',chave:'...',cliente:'123-abc.apps.googleusercontent.com',dominio:'ifma.edu.br'};
```

## 4. Liberar as pessoas
1. Entre no formulário com um e-mail da lista `ADMINS`.
2. Abra a aba **Acesso**. Para cada pessoa: e-mail, setores que ela responde e, se for o caso, **Administrador**. A tela mostra as partes que cada setor responde.
3. A lista fica na aba **usuarios** da planilha. Pode editar por ali também (setores separados por vírgula; admin = `sim`), mas a tela de Acesso evita erros de digitação.

Quem entra sem ter sido liberado vê a mensagem para pedir acesso à PROPLADI.

## Ordem segura para ligar
O script novo funciona com a chave enquanto `CLIENTE_ID` estiver vazio. Então dá para atualizar o script primeiro (passo 2 sem `CLIENTE_ID`), conferir que tudo segue igual, e só depois preencher `CLIENTE_ID` no script e `cliente` no formulário **ao mesmo tempo**. Se só um dos dois estiver preenchido, o formulário não consegue falar com a planilha.
