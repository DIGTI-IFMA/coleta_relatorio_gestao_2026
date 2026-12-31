/**
 * Coleta Relatório de Gestão 2026: recebe e entrega as respostas do formulário.
 * Script vinculado à planilha (Extensões > Apps Script). Veja LEIAME.md.
 *
 * Colunas da aba "respostas":
 *   A id | B setor | C por (nome) | D em (data/hora) | E st | F texto | G apagado | H.. JSON em pedaços
 */
const CHAVE = 'TROQUE-ESTA-CHAVE'; // a mesma chave vai no HTML (REMOTE.chave)
const ABA = 'respostas';
const PEDACO = 45000;  // limite de uma célula é 50.000 caracteres
const N_PEDACOS = 12;  // até 540.000 caracteres por resposta (cabe imagem de ~400 KB)
const FIXAS = 7;
const TOTAL = FIXAS + N_PEDACOS;

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const q = JSON.parse(e.postData.contents);
    if (q.chave !== CHAVE) return saida({ ok: false, erro: 'chave' });
    lock.waitLock(25000);
    const sh = aba();
    if (q.acao === 'meta') return saida({ ok: true, meta: meta(sh) });
    if (q.acao === 'obter') return saida({ ok: true, respostas: obter(sh, q.ids || []) });
    if (q.acao === 'gravar') return saida({ ok: true, rejeitados: gravar(sh, q.ops || []) });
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
    try { o[r[0]] = JSON.parse(r.slice(FIXAS).join('')); } catch (_) {}
  });
  return o;
}

function linha(op) {
  const r = new Array(TOTAL).fill('');
  r[0] = op.id;
  if (op.del) { r[3] = op.del; r[6] = 'sim'; return r; }
  const d = op.d || {};
  r[1] = d.setor || '';
  r[2] = d.por || '';
  r[3] = d.em || '';
  r[4] = d.st || '';
  r[5] = String(d.v || d.nome || d.obs || '').slice(0, 2000);
  let j = JSON.stringify(d);
  if (j.length > PEDACO * N_PEDACOS) { // grande demais: guarda sem a imagem
    const c = Object.assign({}, d); delete c.img; j = JSON.stringify(c);
    if (j.length > PEDACO * N_PEDACOS) return null;
  }
  for (let i = 0; i < N_PEDACOS; i++) r[FIXAS + i] = j.substr(i * PEDACO, PEDACO);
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
