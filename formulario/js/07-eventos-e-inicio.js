// Cliques, digitação e início da página
// ---------- eventos
const deHash=h=>Object.keys(CAP).find(k=>CAP[k].h===h);
const goTo=i=>(document.querySelector(`[data-item="${CSS.escape(i)}"]`)||$(i))?.scrollIntoView({block:i===UGB||BLOCOS.some(b=>b.id===i)?'start':'center'});
addEventListener('click',ev=>{if(ev.target.closest('[data-mn]')){const o=document.body.classList.toggle('mn');document.querySelector('.tn button').textContent=o?'Fechar menu':'Abrir menu';if(o)[...document.querySelectorAll('nav .at,nav a.on')].filter(x=>x.checkVisibility()).at(-1)?.scrollIntoView({block:'center'});return}if(ev.target.closest('nav a')){document.body.classList.remove('mn');document.querySelector('.tn button').textContent='Abrir menu'}const ir=ev.target.closest('[data-ir]');if(ir){ev.preventDefault();const el=$(ir.dataset.ir);if(el){el.scrollIntoView();el.tabIndex=-1;el.focus({preventScroll:true})}return}const tb=ev.target.closest('[data-tb]');if(tb){ev.preventDefault();const k=tb.dataset.tb;show(TAB.find(t=>t.id===k).c||'cont');const q=$('tab-'+k);q.scrollIntoView();q.tabIndex=-1;q.focus({preventScroll:true});return}const g=ev.target.closest('[data-go]');if(g){ev.preventDefault();filt=me()&&ITENS.includes(g.dataset.go)&&role(g.dataset.go)?filt:'todos';show('fill');goTo(g.dataset.go);return}
 const sec=ev.target.closest('nav a');if(sec){const k=deHash(sec.getAttribute('href'));if(k){show(k);scrollTo(0,0)}else if(view!=='fill')show('fill')}
 const b=ev.target.closest('button');if(!b)return;if(b.dataset.view)return show(b.dataset.view);
 const{act,id}=b.dataset;if(!act)return;
 if(act==='word')return prepI(ORD).then(()=>save('Coleta_Relatorio_2026.docx',word()));
 if(act==='wcap'){const c=b.dataset.cap||cap;return prepI([c]).then(()=>save((CAP[c].arq||(c==='lic'?'Licitacoes_e_contratos':'Dados_contabeis'))+'_2026.docx',wcap(c)))}
 if(act==='ver'){show(b.dataset.cap);return scrollTo(0,0)}
 if(act==='json')return expJ();
 if(act==='jsonp'){if(!ident())return toast('Escreva seu nome e escolha seu setor antes de baixar.');if(!Object.keys(R).length)return toast('Ainda não há respostas para baixar.');return idle().then(()=>expJ()).then(()=>toast('Arquivo baixado. Ele está na pasta Downloads. Envie à PROPLADI.'))}
 if(!ready)return toast('Aguarde: as respostas já salvas ainda estão carregando.');
 if(act==='imp')return $('file').click();
 if(act==='undo'){if(lote)return;const l=Object.entries(undo||{});undo=null;if(l.length<9){for(const[k,v]of l){put(k,v);patch(k)}return toast('Desfeito.')}lote=1;(async()=>{try{for(const[k,v]of l){put(k,v);while(Object.keys(busy).length>11)await wait(40)}while(Object.keys(busy).length)await wait(100)}finally{lote=0}redraw();sumN();toast('Desfeito.')})();return toast('Desfazendo…')}
 if(act==='filt'){filt=b.dataset.f;return show('fill')}
 if(act==='save')return doSave();
 if(!ident()){const n=!named();toast(n?'Escreva seu nome antes de responder.':'Escolha seu setor antes de responder.');$(n?'nome':'setor').focus();return}
 if(act==='fim')return doFim();
 const S=me(),I=b.dataset.i;
 if(act==='capfim')return fimCap();
 if(act==='ab24'){const k=b.dataset.t;ab24[ab24.has(k)?'delete':'add'](k);return redraw()}
 if(act==='nap'){const k='n-'+b.dataset.t+'-nap';if(!can(k))return toast(ident()?'Esta parte é de outro setor.':'Escreva seu nome e escolha seu setor no topo para responder.');const c=capDe(k);if(R['n-fim-'+c])put('n-fim-'+c,null);put(k,R[k]?null:stamp({st:'nap'}));return redraw()}
 if(act==='pok'||act==='pdiv'){if(!own(PC[cap]).vs.includes(S)||!fimC(cap))return;const k='val-'+PC[cap]+'-'+S,o=R[k],st=act==='pok'?'ok':'div',ig=o?.st===st&&o.ref===hashC(cap);put(k,ig?null:stamp({st,v:st==='div'?o?.v||'':'',ref:hashC(cap)}));redraw();if(st==='div')$(k+'--v')?.focus();return}
 if(act==='conf'){if(S!==COORD)return;const o=own(I);put('resp-'+I,stamp({r:o.r,vs:o.vs.join(',')}));return redraw()}
 if(id&&!can(id)||act==='add'&&!canAdd(b.dataset.b))return toast('Este item é de outro setor, ou a sua parte já foi concluída.');
 if((act==='vok'||act==='vdiv')&&(!own(I).vs.includes(S)||done(S)||!answered(I)))return;
 if(act!=='undo'&&act!=='addn'&&act!=='addp'&&!/^(n-|val-p-)/.test(id||'')&&R['fim-'+S])put('fim-'+S,null);
 if(act==='vok'||act==='vdiv'){const k=vid(I,S),o=val(I,S),st=act==='vok'?'ok':'div';put(k,o?.st===st?null:stamp({item:I,st,v:st==='div'?R[k]?.v||'':'',ref:hash(I)}));patch(k);if(st==='div')$(k+'--v')?.focus();return}
 if(act==='dec'){if(S!==COORD)return;put('dec-'+I,stamp({item:I,ref:hash(I)}));patch('dec-'+I);return toast('Resposta mantida. A divergência continua registrada.')}
 const r=R[id],one=(d)=>{put(id,d);patch(id)};
 if(id&&/^n-/.test(id)&&R['n-fim-'+capDe(id)])put('n-fim-'+capDe(id),null);
 if(act==='sim'){undo={[id]:r||null};r?.st==='sim'&&r.por?one(null):one(stamp({st:'sim'}));if(r&&r.st!=='sim')toast('Correção descartada.',1)}
 if(act==='nao'){if(r?.st==='nao'){undo={[id]:r};one(null);return toast('Resposta retirada.',1)}one(stamp(U[id]?{nome:U[id].n,cod:U[id].c,obs:'',...r,st:'nao'}:{v:base(F[id]||TX[id])??'',obs:'',...r,st:'nao'}));setTimeout(()=>{const i=$(id+(U[id]?'--nome':'--v'));i?.focus();i?.setSelectionRange(9e4,9e4)})}
 if(act==='fora'){undo={[id]:r||null};r?.st==='fora'?one(null):one(stamp({...r,st:'fora'}));if(r?.st==='nao')toast('Retirado do relatório de 2026.',1)}
 if(/^addn|^addp/.test(act)&&R['n-fim-'+cap]&&can(CAP[cap].x))put('n-fim-'+cap,null);
 if(act==='addt'){if(!can(CAP[cap].x))return toast(ident()?'Esta parte é de outro setor.':'Escreva seu nome e escolha seu setor no topo para responder.');const k=`n-${cap==='cont'?'con':cap}-top${Date.now().toString(36)}${Math.random().toString(36).slice(2,5)}`;if(R['n-fim-'+cap])put('n-fim-'+cap,null);put(k,stamp({nome:'',bloco:'top',de:grpT(cap).at(-1).a,cr:new Date().toISOString()}));redraw();const i=$(k+'--nome');i?.scrollIntoView({block:'center'});i?.focus({preventScroll:true});return}
 if(act==='topx'){const t=TAB.find(t=>t.doc===id),l=[id,...(t?[true,false].flatMap(a=>paras(t.id,a)):[])];undo=Object.fromEntries(l.map(k=>[k,R[k]]));l.forEach(k=>put(k,null));redraw();return toast('Tópico excluído.',1)}
 if(/^g[lc][+-]$/.test(act)){const g=lerG(id);if(!g||!can(id))return;if(act==='gl+')g.push(g[0].map(()=>''));if(act==='gl-')g.pop();if(act==='gc+')g.forEach(l=>l.push(''));if(act==='gc-')g.forEach(l=>l.pop());if(R['n-fim-'+capDe(id)])put('n-fim-'+capDe(id),null);undo={[id]:R[id]};put(id,stamp({...R[id],tab:JSON.stringify(g)}));redraw();return toast(act.endsWith('-')?'Tabela alterada.':'',act.endsWith('-'))}
 if(act==='addp'){if(!can(CAP[cap].x))return;const k='n-'+b.dataset.t+'-p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);put(k,stamp({v:'',...(b.dataset.grd?{tab:JSON.stringify([['Informação','2025','2026'],['','',''],['','','']])}:{}),...(b.dataset.fig?{fig:'1'}:{}),bloco:b.dataset.pos,cr:new Date().toISOString()}));redraw();$(k+'--v')?.focus();return}
 if(act==='addn'){if(!can(CAP[cap].x))return;const k='n-'+b.dataset.t+'-x'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);put(k,stamp({nome:'',...(b.dataset.g2?{bloco:b.dataset.g2}:{}),cr:new Date().toISOString()}));redraw();$(k+'--nome')?.focus();return}
 if(act==='docx'){$('arqw').value='';return $('arqw').click()}
 if(act==='docxx'){undo={[id]:r};put(id,stamp({...r,v:'',arq:'',aviso:''}));redraw();return toast('Arquivo retirado.',1)}
 if(act==='img'){alvo=id;$('arqi').value='';return $('arqi').click()}
 if(act==='imgx'){undo={[id]:r};const{img,...x}=r;put(id,stamp(x));redraw();return toast('Imagem retirada.',1)}
 if(act==='del'){undo={[id]:r};one(null);toast('Item excluído.',1)}
 if(act==='add'){const k='add-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);put(k,stamp({bloco:b.dataset.b,nome:b.dataset.n||'',cod:'',v:'',obs:'',cr:new Date().toISOString()}));patch(k);const i=$(k+(b.dataset.n?'--cod':b.dataset.b==='analise'?'--v':'--nome'));i?.focus();i?.scrollIntoView({block:'center'})}
});
const idle=async()=>{Object.keys(timers).forEach(flush);if(!shared&&REMOTE.url){clearTimeout(rtm);rflush()}for(let n=0;n<150&&(Object.keys(busy).length||rq.size||rbusy);n++)await wait(100);return !Object.keys(busy).length&&!Object.keys(fail).length&&!rq.size&&!rbusy};
async function doSave(){for(const k of Object.keys(fail)){delete fail[k];put(k,R[k])}const ok=await idle();if(ok)saved=new Date();foot();toast(!ok?'Nem tudo foi salvo. Verifique a conexão e tente de novo.':shared?'Tudo salvo. Pode fechar e voltar depois pelo mesmo link.':REMOTE.url?'Tudo salvo e enviado à planilha da PROPLADI.':'Tudo salvo neste computador. Para continuar, abra o mesmo arquivo no mesmo navegador.')}
async function doFim(){document.activeElement?.blur();const s=me(),k='fim-'+s;if(done(s)){put(k,null);redraw();return toast('Sua parte foi reaberta para edição.')}
 const q=pendS(s);if(q.length){show('fill');goTo(q[0][1]);return toast(`Ainda falta${q.length>1?'m '+q.length+' itens':' 1 item'}. O primeiro é: ${q[0][0]}.`)}
 
 put(k,stamp({}));const ok=await idle();redraw();toast(ok?`${s} concluiu a sua parte.`+(shared||REMOTE.url?'':' Agora clique em Baixar respostas e envie o arquivo à PROPLADI.'):'A conclusão não foi salva. Tente de novo.')}
async function fimCap(){const k='n-fim-'+cap,C=CAP[cap];if(!can(C.x))return toast('Esta parte é de outro setor.');if(fimC(cap)){put(k,null);redraw();return toast('Parte reaberta para edição.')}
 const q=pendC(cap);if(q.length){($(q[0][1])||document.querySelector(`[data-item="${CSS.escape(q[0][1])}"]`))?.scrollIntoView({block:'center'});return toast(`Ainda falta${q.length>1?'m '+q.length+' respostas':' 1 resposta'}. A primeira é: ${q[0][0]}.`)}
 put(k,stamp({}));const ok=await idle();redraw();toast(ok?`Parte concluída: ${C.t}.`:'A conclusão não foi salva. Tente de novo.')}
const flush=id=>{if(!timers[id])return;clearTimeout(timers[id]);delete timers[id];if(R[id])put(id,stamp(R[id]));if(!shared)saved=new Date()};
let was=null;
addEventListener('input',ev=>{if(ev.target.id==='nome'&&was!==named()){was=named();redraw()}
 const{in:id,k}=ev.target.dataset;if(!id||!(R[id]||id.startsWith('n-')&&can(id)))return;if(/^(c\d|h)/.test(k))mascara(ev.target,ev);if(view==='cont')$('contabeis')._h=null;for(const x of[ev.target.closest('[data-item]'),ev.target.closest('#ugval')])if(x){x._h=null;x._d=1}if(/^n-.*-h2\d$/.test(id));else if(id.startsWith('n-')){if(R['n-fim-'+capDe(id)])put('n-fim-'+capDe(id),null)}else if(!id.startsWith('val-p-')&&R['fim-'+me()])put('fim-'+me(),null);R[id]={...R[id],[k]:k==='tab'?(g=>{const[a,b]=ev.target.dataset.rc.split('|');g[a][b]=ev.target.value;return JSON.stringify(g)})(lerG(id)):ev.target.value};
 const w=document.querySelector(`[data-w="${CSS.escape(id)}"]`);if(w)w.hidden=id.startsWith('val-')?!!R[id].v.trim():F[id]||TX[id]?okF(F[id]||TX[id]):U[id]?okU(U[id]):okA(R[id]);
 clearTimeout(timers[id]);timers[id]=setTimeout(()=>flush(id),700);stale.add(id);if(view==='cont'){calc.i=1;calc();calc.i=0}count()});
addEventListener('focusout',ev=>{const id=ev.target.dataset?.in;if(!id)return;if(ev.target.dataset.rc&&R[id]){const v=pontoG(ev.target.value.trim());if(v!==ev.target.value){const g=lerG(id),[a,b]=ev.target.dataset.rc.split('|');ev.target.value=g[a][b]=v;R[id]={...R[id],tab:JSON.stringify(g)};timers[id]??=1}}if(/^n-/.test(id)&&/^(c\d|h)/.test(ev.target.dataset.k)){const v=num(ev.target.value);const q=nf(v,TAB.find(t=>id.startsWith('n-'+t.id+'-'))?.dec);if(v!=null&&ev.target.value!==q){ev.target.value=q;if(R[id])R[id]={...R[id],[ev.target.dataset.k]:q};calc()}}flush(id);if(id.startsWith('val-p-'))again=true;setTimeout(()=>{if(again)redraw();else if(!typing()&&view==='fill')patch(id)},400)});
addEventListener('pagehide',()=>Object.keys(timers).forEach(flush));
addEventListener('change',ev=>{if(ev.target.dataset.top){const k=ev.target.dataset.top;if(can(k)&&R[k]){if(R['n-fim-'+cap])put('n-fim-'+cap,null);ev.target.blur();put(k,stamp({...R[k],de:ev.target.value}));redraw();$('tab-'+k.slice(2).replace('-',''))?.scrollIntoView({block:'start'})}return}if(ev.target.id==='arqw'){if(ev.target.files[0])enviaW(ev.target.files[0]);return}if(ev.target.id==='arqi'){const f=ev.target.files[0];if(f&&alvo)enviaI(alvo,f);return}if(ev.target.id==='file'){const l=[...ev.target.files];ev.target.value='';if(l.length)recebe(l);return}const t=ev.target;if((t.dataset.own||t.dataset.vs)&&me()===COORD&&named()&&ready){const i=t.dataset.own||t.dataset.vs,o=own(i);if(t.dataset.own){put('resp-'+i,stamp({r:t.value,vs:o.vs.filter(x=>x!==t.value).join(',')}));drawOwn()}else{const vs=t.checked?[...o.vs,t.value]:o.vs.filter(x=>x!==t.value);put('resp-'+i,stamp({r:o.r,vs:vs.join(',')}));t.closest('details').querySelector('summary').textContent=vs.join(', ')||'Ninguém'}count()}
 if(t.id==='setor'){filt=t.value===COORD?'todos':'meus';show(view==='cont'?cap:view)}
 if(ev.target.id==='nome'||ev.target.id==='setor')mem.set('coleta-quem',JSON.stringify([$('nome').value,$('setor').value]))});
// ---------- início
addEventListener('hashchange',()=>{const k=deHash(location.hash);if(k&&(view!=='cont'||cap!==k))show(k)});
async function start(h){const V0=deHash(location.hash)||'fill';$('setor').innerHTML='<option value="">Escolha</option>'+SET.map(s=>`<option>${s}</option>`).join('');
 try{const[n,s]=h?.quem||JSON.parse(mem.get('coleta-quem'))||[];$('nome').value=n||'';$('setor').value=s||''}catch{}
 was=named();filt=h?.filt||(me()===COORD?'todos':'meus');
 if(!shared){try{await Promise.race([abreLocal(),wait(4000).then(()=>{throw 0})])}catch{db=null;try{R=JSON.parse(mem.get('coleta-rg2026'))||{}}catch{}}
  document.body.classList.add('arq');
  $('mode').textContent='Suas respostas ficam salvas neste computador, neste navegador. Ao terminar, clique em Baixar respostas, no fim da tela, e envie o arquivo baixado à PROPLADI.';show(V0);if(REMOTE.url)rinit();return}
 show(h?.view||V0);
 window.claude.hot?.snapshot?.(()=>({view:view==='cont'?cap:view,filt,quem:[$('nome').value,$('setor').value],ed:Object.fromEntries([...Object.keys(timers),...Object.keys(busy),...Object.keys(fail)].filter(k=>R[k]).map(k=>[k,R[k]]))}));
 const late=setTimeout(()=>$('mode').textContent='As respostas salvas ainda não carregaram. Verifique a conexão e se você entrou na sua conta Claude.',12000);
 claude.use('downloads').then(x=>dl=x);claude.use('assets').then(x=>ast=x);
 db=await claude.use('db');if(!db){clearTimeout(late);$('mode').textContent='Não foi possível abrir as respostas salvas. Entre na sua conta Claude para preencher.';return}
 db.collection('respostas').onSnapshot(s=>{if(s.metadata.fromCache)return;clearTimeout(late);
  const N=Object.fromEntries(s.docs.map(d=>[d.id,d.data()])),ch=[];
  for(const k of new Set([...Object.keys(N),...Object.keys(R)])){if(busy[k]||timers[k]||fail[k])continue;if(JSON.stringify(N[k])!==JSON.stringify(R[k])){if(N[k])R[k]=N[k];else delete R[k];ch.push(k)}}
  if(!ready){ready=true;$('mode').textContent='O que você preenche é salvo na hora e aparece para quem tem acesso a esta página, com seu nome, setor e horário.';for(const[k,v]of Object.entries(h?.ed||{}))put(k,v);show(view==='cont'?cap:view)}else ch.forEach(patch)},
 ()=>{clearTimeout(late);ready=false;$('mode').textContent='A conexão com as respostas foi interrompida. Recarregue a página para continuar.'})}
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data);
