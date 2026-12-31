/**
 * Coleta Relatório de Gestão 2026: recebe e entrega as respostas do formulário.
 * Script vinculado à planilha (Extensões > Apps Script). Veja LEIA-ME.md.
 *
 * Colunas da aba "respostas":
 *   A id | B setor | C por (nome) | D em (data/hora) | E st | F texto | G apagado | H..S JSON em pedaços | T email
 * Cada pedaço do JSON começa com "j", para o Sheets nunca tratar o conteúdo como fórmula.
 * Aba "usuarios": A email | B nome | C setores | D admin | E atualizado em | F atualizado por
 */
// ---------- configuração
// Login com Google: cole aqui o "ID do cliente" OAuth (termina em .apps.googleusercontent.com).
// Enquanto estiver vazio, o script aceita a CHAVE antiga, como antes.
const CLIENTE_ID = '';
const DOMINIO = 'ifma.edu.br';
// Administradores fixos (podem ser vários). Eles liberam os demais na tela "Acesso" do formulário.
const ADMINS = ['seu.email@ifma.edu.br'];
const CHAVE = 'TROQUE-ESTA-CHAVE'; // só vale enquanto CLIENTE_ID estiver vazio
// ----------
const ABA = 'respostas';
const ABA_U = 'usuarios';
const PEDACO = 45000;  // limite de uma célula é 50.000 caracteres (mais o prefixo "j")
const N_PEDACOS = 12;  // até 540.000 caracteres por resposta (cabe imagem de ~400 KB)
const FIXAS = 7;
const COL_EMAIL = FIXAS + N_PEDACOS; // índice (base 0) da coluna T
const TOTAL = COL_EMAIL + 1;

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const q = JSON.parse(e.postData.contents);
    const u = quem(q);
    if (u.erro) return saida({ ok: false, erro: u.erro });
    if (q.acao === 'eu') return saida({ ok: true, eu: { email: u.email, nome: u.nome, admin: u.admin, setores: u.setores, liberado: u.liberado }, login: !!CLIENTE_ID });
    if (!u.liberado) return saida({ ok: false, erro: 'sem_acesso', email: u.email });
    // leitura não precisa esperar a vez; só a gravação usa a trava
    if (q.acao === 'meta') return saida({ ok: true, meta: meta(aba()) });
    if (q.acao === 'obter') return saida({ ok: true, respostas: obter(aba(), q.ids || []) });
    if (q.acao === 'usuarios') return u.admin ? saida({ ok: true, usuarios: listaU(), fixos: ADMINS.map(normaliza) }) : saida({ ok: false, erro: 'so_admin' });
    lock.waitLock(25000);
    if (q.acao === 'gravar') return saida({ ok: true, rejeitados: gravar(aba(true), q.ops || [], u) });
    if (q.acao === 'usuario_salvar') return u.admin ? saida(salvaU(q.usuario || {}, u)) : saida({ ok: false, erro: 'so_admin' });
    if (q.acao === 'usuario_remover') return u.admin ? saida(removeU(q.email, u)) : saida({ ok: false, erro: 'so_admin' });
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

function aba(conferir) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(ABA);
  if (!sh) {
    sh = ss.insertSheet(ABA);
    if (sh.getMaxColumns() < TOTAL) sh.insertColumnsAfter(sh.getMaxColumns(), TOTAL - sh.getMaxColumns());
    // texto puro: evita que o Sheets converta datas ISO e números
    sh.getRange(1, 1, sh.getMaxRows(), sh.getMaxColumns()).setNumberFormat('@');
    const cab = ['id', 'setor', 'por', 'em', 'st', 'texto', 'apagado'];
    for (let i = 1; i <= N_PEDACOS; i++) cab.push('json' + i);
    cab.push('email');
    sh.getRange(1, 1, 1, TOTAL).setValues([cab]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.setColumnWidth(6, 420);
  } else if (conferir && sh.getRange(1, TOTAL).getValue() !== 'email') {
    // planilha criada pela versão anterior: acrescenta a coluna email
    if (sh.getMaxColumns() < TOTAL) sh.insertColumnsAfter(sh.getMaxColumns(), TOTAL - sh.getMaxColumns());
    sh.getRange(1, TOTAL).setValue('email').setFontWeight('bold');
    sh.getRange(1, TOTAL, sh.getMaxRows(), 1).setNumberFormat('@');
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
    const p = r.slice(FIXAS, FIXAS + N_PEDACOS).map(String);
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

function linha(op, email) {
  const r = new Array(TOTAL).fill('');
  r[0] = txt(op.id);
  r[COL_EMAIL] = txt(email || '');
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

function gravar(sh, ops, u) {
  const n = sh.getLastRow();
  const pos = {}, setorDe = {};
  if (n >= 2) sh.getRange(2, 1, n - 1, 2).getValues().forEach(function (r, i) { pos[r[0]] = i + 2; setorDe[r[0]] = String(r[1]).replace(/^'/, ''); });
  let prox = Math.max(n, 1) + 1;
  const novas = [], rejeitados = [];
  ops.forEach(function (op) {
    if (!op || typeof op.id !== 'string') return;
    // quem não é admin só grava em nome dos próprios setores
    if (!u.admin) {
      const s = op.del ? setorDe[op.id] : (op.d || {}).setor;
      if (s && u.setores.indexOf(s) < 0) { rejeitados.push(op.id); return; }
      if (!op.del && !s) { rejeitados.push(op.id); return; }
      if (!op.del && u.nome) op.d.por = u.nome;
    }
    const r = linha(op, u.email);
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

// ---------- quem está chamando
function normaliza(e) { return String(e || '').trim().toLowerCase(); }

function quem(q) {
  if (!CLIENTE_ID) { // modo antigo, sem login
    if (q.chave !== CHAVE) return { erro: 'chave' };
    return { email: '', nome: '', admin: true, setores: [], liberado: true };
  }
  const t = verificaToken(q.token);
  if (t.erro) return t;
  const email = t.email, adm = ADMINS.map(normaliza).indexOf(email) >= 0;
  const reg = acharU(email);
  if (reg && t.nome && reg.nome !== t.nome) atualizaNome(reg, t.nome);
  const admin = adm || !!(reg && reg.admin);
  const setores = reg ? reg.setores : [];
  return { email: email, nome: t.nome || (reg && reg.nome) || email, admin: admin, setores: setores, liberado: admin || setores.length > 0 };
}

// confere o comprovante do Google (ID token); guarda o resultado até ele vencer
function verificaToken(tok) {
  if (typeof tok !== 'string' || tok.length < 100 || tok.length > 4000) return { erro: 'login' };
  const chave = 'tk' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, tok)).slice(0, 40);
  const cache = CacheService.getScriptCache();
  const c = cache.get(chave);
  if (c) return JSON.parse(c);
  let info;
  try {
    const r = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(tok), { muteHttpExceptions: true });
    if (r.getResponseCode() !== 200) return { erro: 'login' };
    info = JSON.parse(r.getContentText());
  } catch (x) { return { erro: 'login' }; }
  const email = normaliza(info.email), agora = Math.floor(Date.now() / 1000), exp = Number(info.exp) || 0;
  if (info.aud !== CLIENTE_ID) return { erro: 'login' };
  if (['accounts.google.com', 'https://accounts.google.com'].indexOf(info.iss) < 0) return { erro: 'login' };
  if (String(info.email_verified) !== 'true' || exp <= agora) return { erro: 'login' };
  if (info.hd !== DOMINIO || !email.endsWith('@' + DOMINIO)) return { erro: 'dominio' };
  const ok = { email: email, nome: String(info.name || '').slice(0, 120) };
  const dur = Math.min(exp - agora - 30, 21600);
  if (dur > 30) cache.put(chave, JSON.stringify(ok), dur);
  return ok;
}

// ---------- usuários liberados
function abaU() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(ABA_U);
  if (!sh) {
    sh = ss.insertSheet(ABA_U);
    sh.getRange(1, 1, sh.getMaxRows(), 6).setNumberFormat('@');
    sh.getRange(1, 1, 1, 6).setValues([['email', 'nome', 'setores', 'admin', 'atualizado em', 'atualizado por']]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

function listaU() {
  const sh = abaU(), n = sh.getLastRow();
  if (n < 2) return [];
  return sh.getRange(2, 1, n - 1, 6).getValues().map(function (r, i) {
    return { linha: i + 2, email: normaliza(r[0]), nome: String(r[1]), setores: String(r[2]).split(',').map(function (x) { return x.trim(); }).filter(String),
      admin: String(r[3]).toLowerCase() === 'sim', em: String(r[4]), por: String(r[5]) };
  }).filter(function (x) { return x.email; });
}

function acharU(email) {
  const l = listaU();
  for (let i = 0; i < l.length; i++) if (l[i].email === email) return l[i];
  return null;
}

function atualizaNome(reg, nome) {
  try { abaU().getRange(reg.linha, 2).setValue(txt(nome)); } catch (_) {}
}

function salvaU(x, u) {
  const email = normaliza(x.email);
  if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+$/.test(email) || !email.endsWith('@' + DOMINIO)) return { ok: false, erro: 'email' };
  const setores = (Array.isArray(x.setores) ? x.setores : []).map(String).map(function (s) { return s.trim(); })
    .filter(function (s) { return /^[A-Za-zÀ-ÿ ]{2,30}$/.test(s); });
  const sh = abaU(), reg = acharU(email);
  const nome = reg ? reg.nome : String(x.nome || '').slice(0, 120);
  const linhaV = [txt(email), txt(nome), txt(setores.join(', ')), x.admin ? 'sim' : 'não', new Date().toISOString(), txt(u.email)];
  if (reg) sh.getRange(reg.linha, 1, 1, 6).setValues([linhaV]);
  else sh.appendRow(linhaV);
  return { ok: true, usuarios: listaU(), fixos: ADMINS.map(normaliza) };
}

function removeU(email, u) {
  email = normaliza(email);
  if (email === u.email) return { ok: false, erro: 'proprio' };
  const reg = acharU(email);
  if (reg) abaU().deleteRow(reg.linha);
  return { ok: true, usuarios: listaU(), fixos: ADMINS.map(normaliza) };
}
