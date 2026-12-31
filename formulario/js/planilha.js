// Sincronização com a planilha do Google (Sheets), via Apps Script. Veja apps-script/LEIA-ME.md.
// Depois de implantar o script, cole aqui o endereço terminado em /exec e a mesma chave definida no script.
// Com o endereço vazio, o formulário funciona como antes: só salva no navegador e baixa o .json.
// cliente: ID do cliente OAuth do Google. Preenchido, liga o login com Google e a chave deixa de ser usada.
const REMOTE={url:'https://script.google.com/macros/s/AKfycbzYjEsbD2aGevU6fqvaqV8RlfcM50DBn4mG7hj08_WaHrOhoLRNRbuYsWBxU7V82ISH/exec',chave:'tyK84sYG154PZxXOP',cliente:'',dominio:'ifma.edu.br'};
const rq=new Map();let rbusy=0,rtm,rerr=0,rok=null,rsy=0;
// cru: devolve a resposta mesmo com erro (usado por login.js)
async function rcall(b,ka,cru){if(LOGIN()&&!TOKEN&&!cru)throw new Error('login');
  const body=JSON.stringify(LOGIN()?{...b,token:TOKEN}:{...b,chave:REMOTE.chave});
  const r=await fetch(REMOTE.url,{method:'POST',body,keepalive:!!ka&&body.length<6e4,signal:AbortSignal.timeout?.(40000)});
  const j=await r.json();if(cru)return j;
  if(!j.ok){if(LOGIN()&&j.erro==='login')renova();if(LOGIN()&&j.erro==='sem_acesso')telaLogin('O seu acesso foi retirado. Fale com a PROPLADI.',true);throw new Error(j.erro||'erro')}
  return j}
function rstat(er){const m=$('mode');if(!m)return;
  m.textContent=er?'Sem conexão com a planilha. O que você preenche continua salvo neste computador e será enviado quando a conexão voltar.'
   :'Suas respostas são enviadas à planilha da PROPLADI e também ficam salvas neste computador.'+(rok?' Última sincronização às '+rok.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})+'.':'')}
function rsend(id,d){rq.set(id,d?{...d}:null);clearTimeout(rtm);rtm=setTimeout(rflush,rerr?Math.min(60000,5000*2**(rerr-1)):400)}
async function rflush(ka){if(rbusy||!rq.size)return;rbusy=1;const lote=[...rq].slice(0,20);for(const[id]of lote)rq.delete(id);
  try{const j=await rcall({acao:'gravar',ops:lote.map(([id,d])=>d?{id,d}:{id,del:new Date().toISOString()})},ka===true);rerr=0;rok=new Date();rstat();
   if(j.rejeitados?.length)toast(j.rejeitados.length===1?'Uma resposta não foi aceita pela planilha: ela é de um setor que não está liberado para você.':j.rejeitados.length+' respostas não foram aceitas pela planilha: são de setores que não estão liberados para você.')}
  catch{for(const[id,d]of lote)if(!rq.has(id))rq.set(id,d);rerr=Math.min(rerr+1,5);rstat(1)}
  rbusy=0;if(rq.size){clearTimeout(rtm);rtm=setTimeout(rflush,rerr?Math.min(60000,5000*2**(rerr-1)):0)}}
// compara a planilha com o que há aqui: vale o mais recente (campo em)
async function rsync(first){if(rsy)return;rsy=1;try{
  const{meta}=await rcall({acao:'meta'}),need=[],ch=[];
  for(const[id,x]of Object.entries(meta)){if(busy[id]||timers[id]||fail[id]||rq.has(id))continue;const l=R[id],le=l?.em||'';
   if(x.del){if(l&&le<x.em){put(id,null,1);ch.push(id)}else if(l&&le>x.em)rsend(id,l);continue}
   if(!l||le<x.em)need.push(id);else if(le>x.em)rsend(id,l)}
  for(const id of Object.keys(R))if(!(id in meta)&&!busy[id]&&!timers[id])rsend(id,R[id]);
  for(let i=0;i<need.length;i+=30){const ids=need.slice(i,i+30),{respostas}=await rcall({acao:'obter',ids});
   await receive({text:async()=>JSON.stringify({tipo:'coleta-rg2026-identificacao',respostas})},1);ch.push(...ids)}
  rok=new Date();rstat();
  if(ch.length)first?show(view==='cont'?cap:view):ch.forEach(patch)}
 catch{rstat(1)}finally{rsy=0}}
async function rinit(){if(LOGIN())await entrar();rstat();rsync(true);setInterval(()=>{if(!document.hidden)rsync()},45000);
  addEventListener('online',()=>rsync());addEventListener('coleta-login',()=>{rerr=0;rsync();rflush()});addEventListener('pagehide',()=>rflush(true))}
