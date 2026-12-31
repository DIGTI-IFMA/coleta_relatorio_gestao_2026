/**
 * Coleta Relatório de Gestão 2026: recebe e entrega as respostas do formulário.
 * Script vinculado à planilha (Extensões > Apps Script). Veja LEIAME.md.
 *
 * Colunas da aba "respostas":
 *   A id | B setor | C por (nome) | D em (data/hora) | E st | F texto | G apagado | H.. JSON em pedaços
 * Cada pedaço do JSON começa com "j", para o Sheets nunca tratar o conteúdo como fórmula.
 */
const CHAVE = 'TROQUE-ESTA-CHAVE'; // a mesma chave vai no HTML (REMOTE.chave)
const ABA = 'respostas';
const PEDACO = 45000;  // limite de uma célula é 50.000 caracteres (mais o prefixo "j")
const N_PEDACOS = 12;  // até 540.000 caracteres por resposta (cabe imagem de ~400 KB)
const FIXAS = 7;
const TOTAL = FIXAS + N_PEDACOS;

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const q = JSON.parse(e.postData.contents);
    if (q.chave !== CHAVE) return saida({ ok: false, erro: 'chave' });
    // leitura não precisa esperar a vez; só a gravação usa a trava
    if (q.acao === 'meta') return saida({ ok: true, meta: meta(aba()) });
    if (q.acao === 'obter') return saida({ ok: true, respostas: obter(aba(), q.ids || []) });
    lock.waitLock(25000);
    if (q.acao === 'gravar') return saida({ ok: true, rejeitados: gravar(aba(), q.ops || []) });
    return saida({ ok: false, erro: 'acao' });
  } catch (x) {
    return saida({ ok: false, erro: String(x) });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

// abrir o endereço no navegador só confirma que está no ar
function doGet() { return saida({ ok: true, msg: 'Coleta RG 2026 no ar' }); }

function saida(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function aba() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(ABA);
  if (!sh) {
    sh = ss.insertSheet(ABA);
    if (sh.getMaxColumns() < TOTAL) sh.insertColumnsAfter(sh.getMaxColumns(), TOTAL - sh.getMaxColumns());
    // texto puro: evita que o Sheets converta datas ISO e números
    sh.getRange(1, 1, sh.getMaxRows(), sh.getMaxColumns()).setNumberFormat('@');
    const cab = ['id', 'setor', 'por', 'em', 'st', 'texto', 'apagado'];
    for (let i = 1; i <= N_PEDACOS; i++) cab.push('json' + i);
    sh.getRange(1, 1, 1, TOTAL).setValues([cab]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.setColumnWidth(6, 420);
  }
  return sh;
}

function meta(sh) {
  const n = sh.getLastRow();
  const m = {};
  if (n < 2) return m;
  sh.getRange(2, 1, n - 1, FIXAS).getValues().forEach(function (r) {
    if (r[0]) m[r[0]] = r[6] === 'sim' ? { em: String(r[3]), del: 1 } : { em: String(r[3]) };
  });
  return m;
}

function obter(sh, ids) {
  const n = sh.getLastRow();
  const o = {};
  if (n < 2 || !ids.length) return o;
  const quero = {};
  ids.forEach(function (i) { quero[i] = 1; });
  sh.getRange(2, 1, n - 1, TOTAL).getValues().forEach(function (r) {
    if (!quero[r[0]] || r[6] === 'sim') return;
    const p = r.slice(FIXAS).map(String);
    // formato novo: cada pedaço começa com "j"; formato antigo: pedaços sem prefixo
    const j = p[0].charAt(0) === 'j' ? p.map(function (x) { return x.slice(1); }).join('') : p.join('');
    try { o[r[0]] = JSON.parse(j); } catch (_) {}
  });
  return o;
}

// texto que o Sheets poderia ler como fórmula ou número ganha um apóstrofo (fica só como texto)
function txt(v) {
  v = String(v == null ? '' : v);
  return /^[=+\-@']/.test(v) ? "'" + v : v;
}

function linha(op) {
  const r = new Array(TOTAL).fill('');
  r[0] = txt(op.id);
  if (op.del) { r[3] = txt(op.del); r[6] = 'sim'; return r; }
  const d = op.d || {};
  r[1] = txt(d.setor);
  r[2] = txt(d.por);
  r[3] = txt(d.em);
  r[4] = txt(d.st);
  r[5] = txt(String(d.v || d.nome || d.obs || '').slice(0, 2000));
  let j = JSON.stringify(d);
  if (j.length > PEDACO * N_PEDACOS) { // grande demais: guarda sem a imagem
    const c = Object.assign({}, d); delete c.img; j = JSON.stringify(c);
    if (j.length > PEDACO * N_PEDACOS) return null;
  }
  for (let i = 0; i * PEDACO < j.length; i++) r[FIXAS + i] = 'j' + j.substr(i * PEDACO, PEDACO);
  return r;
}

function gravar(sh, ops) {
  const n = sh.getLastRow();
  const pos = {};
  if (n >= 2) sh.getRange(2, 1, n - 1, 1).getValues().forEach(function (r, i) { pos[r[0]] = i + 2; });
  let prox = Math.max(n, 1) + 1;
  const novas = [], rejeitados = [];
  ops.forEach(function (op) {
    if (!op || typeof op.id !== 'string') return;
    const r = linha(op);
    if (!r) { rejeitados.push(op.id); return; }
    if (pos[op.id]) sh.getRange(pos[op.id], 1, 1, TOTAL).setValues([r]);
    else { pos[op.id] = prox + novas.length; novas.push(r); }
  });
  if (novas.length) {
    if (prox + novas.length - 1 > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), prox + novas.length - sh.getMaxRows());
    sh.getRange(prox, 1, novas.length, TOTAL).setNumberFormat('@').setValues(novas);
  }
  return rejeitados;
}

// ---------- painel na planilha
// Menu "Coleta RG 2026" aparece ao abrir a planilha. O painel usa fórmulas e se atualiza sozinho.
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Coleta RG 2026').addItem('Criar ou refazer o painel', 'criarPainel').addToUi();
}

function criarPainel() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  aba();
  let p = ss.getSheetByName('painel');
  if (p) p.clear(); else p = ss.insertSheet('painel', 0);
  const R = "respostas!A2:G";
  // data no horário do Maranhão (UTC-3), a partir do texto ISO gravado em UTC
  const dia = "ARRAYFORMULA(IF(respostas!D2:D=\"\",\"\",TEXT(DATEVALUE(LEFT(respostas!D2:D,10))+TIMEVALUE(MID(respostas!D2:D,12,8))-3/24,\"yyyy-mm-dd\")))";
  const quando = "ARRAYFORMULA(IF(respostas!D2:D=\"\",\"\",DATEVALUE(LEFT(respostas!D2:D,10))+TIMEVALUE(MID(respostas!D2:D,12,8))-3/24))";
  const blocos = [
    ['A1', 'Resumo', null],
    ['A2', 'Respostas gravadas', '=COUNTIFS(respostas!A2:A,"<>",respostas!G2:G,"<>sim")'],
    ['A3', 'Pessoas que responderam', '=IFERROR(ROWS(UNIQUE(FILTER(respostas!B2:B&" | "&LOWER(TRIM(respostas!C2:C)),respostas!C2:C<>"",respostas!G2:G<>"sim"))),0)'],
    ['A4', 'Partes concluídas', '=COUNTIFS(respostas!A2:A,"n-fim-*",respostas!G2:G,"<>sim")'],
    ['A5', 'Setores que concluíram a Identificação', '=COUNTIFS(respostas!A2:A,"fim-*",respostas!G2:G,"<>sim")'],
    ['A6', 'Última resposta', '=IFERROR(MAX(' + quando + '),"")'],
    ['A8', 'Respostas por setor', '=QUERY(' + R + ',"select B, count(A), max(D) where A <> \'\' and G <> \'sim\' and B <> \'\' group by B order by count(A) desc label B \'Setor\', count(A) \'Respostas\', max(D) \'Última (UTC)\'",0)'],
    ['E8', 'Mantém / Muda / Retirar por setor', '=QUERY(' + R + ',"select B, count(A) where A <> \'\' and G <> \'sim\' and E <> \'\' group by B pivot E label B \'Setor\'",0)'],
    ['J8', 'Pessoas', '=QUERY(' + R + ',"select B, C, count(A), max(D) where A <> \'\' and G <> \'sim\' and C <> \'\' group by B, C order by B label B \'Setor\', C \'Nome\', count(A) \'Respostas\', max(D) \'Última (UTC)\'",0)'],
    ['O8', 'Respostas alteradas por dia', '=QUERY({' + dia + ',respostas!A2:A,respostas!G2:G},"select Col1, count(Col2) where Col2 <> \'\' and Col3 <> \'sim\' group by Col1 order by Col1 desc limit 60 label Col1 \'Dia\', count(Col2) \'Respostas\'",0)'],
    ['R8', 'Conclusões', '=QUERY(' + R + ',"select A, B, C, D where (A starts with \'n-fim-\' or A starts with \'fim-\') and G <> \'sim\' order by D desc label A \'Conclusão\', B \'Setor\', C \'Nome\', D \'Quando (UTC)\'",0)']
  ];
  blocos.forEach(function (b) {
    const c = p.getRange(b[0]);
    if (b[2] && b[0].charAt(0) === 'A' && Number(b[0].slice(1)) < 8) { c.setValue(b[1]); c.offset(0, 1).setFormula(b[2]); return; }
    c.setValue(b[1]).setFontWeight('bold');
    if (b[2]) c.offset(1, 0).setFormula(b[2]);
  });
  p.getRange('A1').setFontWeight('bold').setFontSize(14);
  p.getRange('B6').setNumberFormat('dd/mm/yyyy hh:mm');
  SpreadsheetApp.getActive().toast('Painel criado na aba "painel". Ele se atualiza sozinho.');
}
