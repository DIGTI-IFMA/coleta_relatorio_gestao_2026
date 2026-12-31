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
