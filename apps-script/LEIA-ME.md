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

## Ao mudar o script
Depois de qualquer mudança em `Codigo.gs`, use **Implantar > Gerenciar implantações > editar > Nova versão**. O endereço continua o mesmo.

## Limites e cuidados
- A chave fica visível para quem abrir o código da página. Ela evita envio por engano, mas não impede alguém que queira atrapalhar. Não é login.
- Quem tem o endereço e a chave pode ler e gravar respostas. Não use para dados pessoais ou sigilosos.
- Se duas pessoas editam o mesmo item ao mesmo tempo, vale a gravação mais recente.
- Respostas muito grandes (acima de cerca de 500 mil caracteres) são gravadas sem a imagem.
- O botão **Baixar respostas** continua existindo e serve de cópia de segurança.
