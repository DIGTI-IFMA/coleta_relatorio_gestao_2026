# Requisitos – Formulário de coleta do Relatório de Gestão 2026

## Introdução

O sistema coleta nos setores do IFMA os dados de 2026 a partir do Relatório de Gestão 2025. Os requisitos 1 a 11 já são atendidos pela versão atual (`formulario/`) e devem continuar valendo. Os requisitos 12 a 15 são só do sistema online.

## Requisitos

### Requisito 1 – Identificar quem responde
**História:** Como PROPLADI, quero saber quem preencheu cada informação, para não perder a autoria.
1. ENQUANTO nome ou setor estiverem vazios, O SISTEMA DEVE manter os campos de resposta bloqueados e explicar o motivo.
2. QUANDO uma resposta for salva, O SISTEMA DEVE registrar nome, setor, data e hora.

### Requisito 2 – Responder textos
**História:** Como setor, quero dizer o que acontece com cada texto de 2025.
1. O SISTEMA DEVE oferecer Mantém, Muda e Retirar em cada texto.
2. QUANDO a pessoa escolher Muda, O SISTEMA DEVE abrir o campo com espaço para o texto de 2026.
3. QUANDO a pessoa escolher Retirar, O SISTEMA DEVE tirar o item do resultado de 2026 e preservar o histórico.
4. O SISTEMA NÃO DEVE oferecer botão que responda vários itens de uma vez.

### Requisito 3 – Preencher tabelas
**História:** Como setor, quero digitar 2026 ao lado dos anos anteriores.
1. O SISTEMA DEVE mostrar o histórico e a coluna 2026 aberta em todas as linhas que não sejam calculadas pela própria página.
2. ENQUANTO a pessoa digita um número, O SISTEMA DEVE pôr o ponto de milhar e aceitar vírgula decimal.
3. SE o valor não for um número válido, ENTÃO O SISTEMA DEVE avisar sem apagar o que foi digitado.
4. QUANDO os valores mudarem, O SISTEMA DEVE recalcular totais, subtotais, percentuais e variação.
5. ENQUANTO faltarem valores, O SISTEMA DEVE indicar que o total é parcial.
6. ONDE um dado de 2024 não constar, O SISTEMA DEVE deixar o campo aberto e opcional, sem contar como pendência.
7. O SISTEMA DEVE permitir acrescentar linhas onde `regras.acrescentar_linha` permitir e marcar “Não se aplica em 2026”.

### Requisito 4 – Seguir o Relatório 2025
1. O SISTEMA DEVE apresentar tópicos e blocos na ordem dos arquivos de `dados/partes`.
2. O SISTEMA DEVE usar os títulos dos slides do Relatório 2025.

### Requisito 5 – Gráficos
1. QUANDO os dados de uma tabela mudarem, O SISTEMA DEVE redesenhar os gráficos dela.
2. O SISTEMA DEVE usar o tipo e as cores do Relatório 2025.

### Requisito 6 – Imagens
1. O SISTEMA DEVE permitir trocar qualquer figura e acrescentar novas.
2. SE a imagem tiver baixa resolução, ENTÃO O SISTEMA DEVE avisar e aceitar mesmo assim.

### Requisito 7 – Mensagem do Reitor
1. O SISTEMA DEVE exigir uma escolha única (Mantém, Muda ou Retirar) para a mensagem inteira.
2. O SISTEMA DEVE aceitar arquivo .docx somente nesta parte e mostrar o texto lido para conferência.
3. ONDE a pessoa preferir, O SISTEMA DEVE permitir editar por parágrafo.

### Requisito 8 – Tópico novo
**História:** Como setor, quero acrescentar um assunto que não existia em 2025.
1. O SISTEMA DEVE oferecer Acrescentar tópico novo no fim de cada parte, exceto na Identificação, que tem inclusão própria.
2. O SISTEMA DEVE pedir título e posição e aceitar texto, tabela e imagem.
3. O SISTEMA DEVE mostrar o tópico no menu, no resultado e no Word, na posição escolhida.

### Requisito 9 – Conflitos de informação
1. SE dois lugares ligados em `dados/ligacoes-de-conflito.json` tiverem valores diferentes além do arredondamento, ENTÃO O SISTEMA DEVE avisar nas duas tabelas e no resultado.
2. O SISTEMA NÃO DEVE corrigir o valor sozinho.

### Requisito 10 – Setores, validação e conclusão
1. O SISTEMA DEVE permitir resposta somente ao setor que responde e à PROPLADI.
2. O SISTEMA DEVE permitir que setores validadores concordem ou apontem divergência.
3. QUANDO houver divergência, O SISTEMA DEVE deixar a decisão para a PROPLADI.
4. QUANDO uma parte concluída for alterada, O SISTEMA DEVE reabri-la; validações feitas sobre o conteúdo anterior deixam de valer.
5. O SISTEMA DEVE mostrar as pendências antes de concluir.

### Requisito 11 – Salvar, continuar e obter o resultado
1. O SISTEMA DEVE salvar durante o preenchimento e informar se algo não foi salvo.
2. O SISTEMA DEVE permitir sair e continuar depois.
3. O SISTEMA DEVE mostrar à PROPLADI o Resultado 2026 e gerar Word editável por parte e completo.
4. QUANDO a PROPLADI receber arquivos de respostas, O SISTEMA DEVE juntar todos e manter, por item, a resposta mais recente.

### Requisito 12 – Entrada por setor (online)
1. O SISTEMA DEVE exigir login e obter nome e setor da conta, e não da escolha da pessoa.
2. O SISTEMA DEVE conferir a permissão no servidor a cada gravação.
3. SE a conta não tiver setor, ENTÃO O SISTEMA DEVE permitir só leitura ou negar o acesso, conforme decisão da PROPLADI.

### Requisito 13 – Respostas no servidor (online)
1. O SISTEMA DEVE guardar as respostas em banco de dados e as imagens em armazenamento próprio.
2. O SISTEMA DEVE guardar as versões anteriores de cada resposta, com autoria.
3. SE duas pessoas alterarem o mesmo item, ENTÃO O SISTEMA DEVE avisar antes de substituir.

### Requisito 14 – Convivência com o arquivo (online)
1. O SISTEMA DEVE receber os arquivos `.json` da versão atual, conforme `dados/LEIA-ME.md`.

### Requisito 15 – Segurança e continuidade (online)
1. O SISTEMA DEVE usar HTTPS e ter cópia de segurança diária com restauração testada.
2. O SISTEMA DEVE separar ambiente de teste e de uso real.
3. O SISTEMA DEVE funcionar em celular e com teclado.
