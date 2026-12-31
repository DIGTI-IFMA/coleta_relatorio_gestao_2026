// Login com Google (contas @ifma.edu.br) e perfil da pessoa: admin, setores liberados, foco no próprio setor.
// Só funciona com REMOTE.cliente preenchido em planilha.js. Sem ele, o formulário segue como antes (chave).
let TOKEN=null,EU=null;
const LOGIN=()=>typeof REMOTE!=='undefined'&&!!REMOTE.cliente;
const isAdmin=()=>!LOGIN()||!!EU?.admin;
const jwtExp=t=>{try{return JSON.parse(atob(t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).exp*1000}catch{return 0}};
let espera=null,renovT;
function telaLogin(msg,bloq){const l=$('login');l.hidden=false;document.body.classList.add('semlogin');
 $('lmsg').textContent=msg||'';$('lmsg').hidden=!msg;$('lsair').hidden=!bloq;$('gbtn').hidden=!!bloq;
 if(!bloq)gis().then(g=>{g.accounts.id.renderButton($('gbtn'),{theme:'outline',size:'large',text:'signin_with',shape:'pill',locale:'pt-BR',width:280});g.accounts.id.prompt()}).catch(()=>{$('lmsg').hidden=false;$('lmsg').textContent='Não foi possível carregar o login do Google. Verifique a conexão e recarregue a página.'})}
function fechaLogin(){$('login').hidden=true;document.body.classList.remove('semlogin')}
let gisP=null;
function gis(){return gisP??=new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;
 s.onload=()=>{google.accounts.id.initialize({client_id:REMOTE.cliente,callback:r=>recebeToken(r.credential),auto_select:true,hd:REMOTE.dominio||'ifma.edu.br',
  use_fedcm_for_prompt:true,itp_support:true,cancel_on_tap_outside:false,context:'signin'});ok(google)};s.onerror=()=>{gisP=null;no()};document.head.append(s)})}
async function recebeToken(t){if(!t)return;TOKEN=t;try{sessionStorage.setItem('coleta-token',t)}catch{}
 clearTimeout(renovT);renovT=setTimeout(()=>gis().then(g=>g.accounts.id.prompt()),Math.max(60000,jwtExp(t)-Date.now()-5*60000));
 try{await confere()}catch{telaLogin('Não foi possível falar com a planilha. Verifique a conexão e tente de novo.')}}
// pergunta à planilha quem é a pessoa e o que ela pode fazer
async function confere(){const j=await rcall({acao:'eu'},false,true);
 if(j.erro==='dominio')return telaLogin('Use a sua conta @ifma.edu.br.');
 if(j.erro==='login'){TOKEN=null;return telaLogin('O login venceu. Entre de novo.')}
 if(!j.ok)throw 0;
 EU=j.eu;if(!EU.liberado)return telaLogin(`Você entrou como ${EU.email}, mas o seu acesso ainda não foi liberado. Peça à PROPLADI para liberar o seu e-mail.`,true);
 fechaLogin();aplicaEu();if(espera){espera();espera=null}else dispatchEvent(new Event('coleta-login'))}
// espera o login antes de sincronizar
function entrar(){return new Promise(ok=>{espera=ok;let t=null;try{t=sessionStorage.getItem('coleta-token')}catch{}
 if(t&&jwtExp(t)>Date.now()+60000){TOKEN=t;confere().catch(()=>telaLogin('Não foi possível falar com a planilha. Verifique a conexão e tente de novo.'))}else telaLogin()})}
// token vencido no meio do uso: pede login de novo sem perder nada (as respostas esperam na fila)
function renova(){TOKEN=null;try{sessionStorage.removeItem('coleta-token')}catch{}telaLogin('A sua sessão venceu. Entre de novo para continuar enviando. Nada do que você escreveu foi perdido.')}
function sair(){try{sessionStorage.removeItem('coleta-token')}catch{}try{google.accounts.id.disableAutoSelect()}catch{}location.reload()}

// ---------- perfil
const setoresEu=()=>isAdmin()?SET:(EU?.setores||[]).filter(s=>SET.includes(s));
function aplicaEu(){const n=$('nome'),s=$('setor');
 // outra pessoa neste navegador: descarta o que estava guardado aqui (o que já foi enviado volta da planilha)
 const ant=mem.get('coleta-email');if(ant&&ant!==EU.email){for(const k of Object.keys(R))put(k,null,1);rq.clear()}mem.set('coleta-email',EU.email);
 n.value=EU.nome||EU.email;n.readOnly=true;
 const l=setoresEu(),atual=l.includes(s.value)?s.value:isAdmin()&&l.includes(COORD)?COORD:l[0]||'';
 s.innerHTML=(isAdmin()?'<option value="">Escolha</option>':'')+l.map(x=>`<option>${e(x)}</option>`).join('');s.value=atual;s.disabled=l.length<2;
 const tr=document.querySelector('[data-ui=troca]');tr.hidden=l.length<2;tr.textContent='Trocar setor';
 n.dispatchEvent(new Event('input',{bubbles:true}));s.dispatchEvent(new Event('change',{bubbles:true}));
 document.body.classList.add('login','idok');document.body.classList.toggle('admin',!!EU.admin);
 $('euem').textContent=EU.email;foco()}

// ---------- foco: quem não é admin vê só o que o seu setor responde ou valida
const verTudo=()=>mem.get('coleta-tudo')==='1';
function partesDo(s){return ORD.filter(c=>{const o=own(PC[c]);return o.r===s||o.vs.includes(s)})}
const idDo=s=>ITENS.some(i=>{const o=own(i);return o.r===s||o.vs.includes(s)})||BLOCOS.some(b=>adds(b.id).some(a=>ownerOf(a.id)===s));
function foco(){if(!LOGIN())return;const ativo=!isAdmin()&&!verTudo(),s=me();
 document.body.classList.toggle('foco',ativo);$('vertudo').hidden=isAdmin();$('vertudo').textContent=verTudo()?'Ver só o meu setor':'Ver todo o relatório';
 $('t-pan').hidden=!isAdmin();$('t-acc').hidden=!isAdmin();
 const ok=new Set(partesDo(s).map(c=>CAP[c].h));if(idDo(s))ok.add('#identificacao');
 document.querySelectorAll('nav details a[href^="#"]:not(.sub a):not(.sm a)').forEach(a=>a.classList.toggle('fora',ativo&&!ok.has(a.getAttribute('href'))));
 document.querySelectorAll('nav .gl').forEach(g=>{const v=[...g.querySelectorAll(':scope>a')].some(a=>!a.classList.contains('fora'));g.classList.toggle('fora',!v);g.previousElementSibling?.classList.toggle('fora',!v)});
 document.querySelectorAll('nav details').forEach(d=>d.classList.toggle('fora',ativo&&![...d.querySelectorAll('a[href^="#"]')].some(a=>!a.classList.contains('fora')&&!a.closest('.sub,.sm'))));
 if(ativo){if(filt!=='meus'){filt='meus';if(view==='fill')redraw()}if(['res','own','pan','acc'].includes(view))show('fill')}
 else if(!isAdmin()&&['pan','acc'].includes(view))show('fill')}
let focoT;const focoDepois=()=>{clearTimeout(focoT);focoT=setTimeout(foco,150)};
addEventListener('change',ev=>{if(ev.target.id==='setor')focoDepois()});
addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;
 if(b.id==='vertudo'){mem.set('coleta-tudo',verTudo()?'0':'1');return foco()}
 if(b.id==='lsair'||b.dataset.ui==='sair')return sair();
 if(b.dataset.view||b.dataset.act==='filt')focoDepois()});
