// Estado das respostas, gravação local, permissões por setor e funções comuns
const me=()=>$('setor').value,named=()=>$('nome').value.trim().length>2,ident=()=>!!me()&&named();
const $=i=>document.getElementById(i),e=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const shared=!!window.claude?.use;
let R={},filt='meus',saved=null,again=false,view='fill',ready=!shared,db=null,dl=null,undo=null,tt;
const busy={},want={},fail={},stale=new Set(),timers={};
const mem={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v);return true}catch{return false}}};
const toast=(m,b)=>{clearTimeout(tt);const t=$('toast');t.textContent=m;if(b){const x=document.createElement('button');x.textContent='Desfazer';x.dataset.act='undo';t.append(x)}tt=setTimeout(()=>t.textContent='',b?12000:6000)};
// ---------- gravação
const pq=q=>new Promise((ok,no)=>{q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
async function abreLocal(){const o=indexedDB.open('coleta-rg2026',1);o.onupgradeneeded=()=>o.result.createObjectStore('r');const d=await pq(o),tx=f=>new Promise((ok,no)=>{const t=d.transaction('r','readwrite');f(t.objectStore('r'));t.oncomplete=()=>ok();t.onabort=t.onerror=()=>no(t.error)}),s=d.transaction('r').objectStore('r'),[k,v]=await Promise.all([pq(s.getAllKeys()),pq(s.getAll())]);R=Object.fromEntries(k.map((x,i)=>[x,v[i]]));
 db={doc:p=>{const id=p.slice(10);return{set:v=>tx(s=>s.put(v,id)),delete:()=>tx(s=>s.delete(id))}}};navigator.storage?.persist?.().catch(()=>{})}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let chain=Promise.resolve();
function put(id,d,nr){ // d nulo apaga; nr: não enviar à planilha
  if(d)R[id]=d;else delete R[id];
  if(!shared&&REMOTE.url&&!nr)rsend(id,d);
  if(!db){if(shared)return;if(!mem.set('coleta-rg2026',JSON.stringify(R)))toast('Este navegador não permite salvar. Baixe as respostas antes de fechar.');return}
  want[id]=d;if(busy[id])return;busy[id]=1;
  chain=chain.then(async()=>{while(id in want){const v=want[id];delete want[id];
    for(let n=0;;n++)try{const r=db.doc('respostas/'+id);await(v?r.set(v):r.delete());delete fail[id];saved=new Date();break}
    catch(x){if(n<4&&/exhausted|unavailable/.test(x?.code)){await wait(1500*(n+1));continue}fail[id]=1;toast(!shared?'Uma resposta não foi salva: este navegador ficou sem espaço. Baixe as respostas para não perder o que escreveu.':'Uma resposta não foi salva. Você pode não ter permissão para preencher, ou a conexão caiu. Baixe as respostas para não perder o que escreveu.');break}}
    delete busy[id];if(id.startsWith('resp-')&&view==='own')count();else patch(id)});
}
const stamp=d=>({...d,por:$('nome').value.trim(),setor:$('setor').value,em:new Date().toISOString()});
// ---------- situação de cada item
const base=f=>f.b??f.a;
const MSG='n-pms-msg',okP=(f,r)=>!!r&&(r.st==='sim'||r.st==='fora'||r.st==='nao'&&!!r.v?.trim()&&r.v.trim()!==base(f)),paM=()=>Object.values(TX).filter(x=>x.mp),
okM=(r=R[MSG])=>{if(!r)return false;if(r.st!=='nao'||r.v?.trim())return true;const l=paM().filter(x=>R[x.id]);return l.every(x=>okP(x,R[x.id]))&&(l.some(x=>R[x.id].st!=='sim')||paras('pmsa',true).some(k=>R[k].v?.trim()))},
// resposta que vale para o parágrafo: vem da escolha feita para a mensagem inteira
ef=x=>{if(!x.mp)return R[x.id];const m=R[MSG];if(!m)return;if(m.st==='sim')return m;if(m.st==='fora'||m.v?.trim())return{st:'fora'};return R[x.id]||(okM()?{st:'sim'}:undefined)},
parM=()=>{const m=R[MSG];return m&&m.st!=='sim'?(m.v||'').split(/\n+/).map(x=>x.trim()).filter(Boolean):[]};
const okF=(f,r=ef(f))=>f.msg?okM(r):f.img?!!r&&(r.st==='sim'||r.st==='fora'||(r.st==='nao'&&(!!r.img||!!r.v?.trim()))):r&&(r.st==='sim'||r.st==='fora'||(r.st==='nao'&&!!r.v?.trim()&&r.v.trim()!==base(f)));
const okU=(u,r=R[u.id])=>r&&(r.st==='sim'||r.st==='fora'||(r.st==='nao'&&!!r.nome?.trim()&&!!r.cod?.trim()&&(r.nome.trim()!==u.n||r.cod.trim()!==u.c)));
const adds=b=>Object.entries(R).filter(([k,r])=>k.startsWith('add-')&&r.bloco===b).map(([k,r])=>({id:k,...r})).sort((x,y)=>(x.cr||'').localeCompare(y.cr||''));
const itemOf=id=>F[id]?id:U[id]||R[id]?.bloco===UGB?UGB:null;
const ownerOf=id=>itemOf(id)?own(itemOf(id)).r:R[id]?.setor||COORD;
const hash=i=>{const t=JSON.stringify(i===UGB?[UG.map(u=>[R[u.id]?.st,R[u.id]?.nome,R[u.id]?.cod]),adds(UGB).map(a=>[a.id,a.nome,a.cod])]:[R[i]?.st,R[i]?.v]);let h=5381;for(let n=0;n<t.length;n++)h=(h*33^t.charCodeAt(n))>>>0;return h.toString(36)};
const answered=i=>i===UGB?UG.every(u=>okU(u))&&adds(UGB).every(okA):!!okF(F[i]);
const vid=(i,s)=>'val-'+i+'-'+s,val=(i,s)=>{const v=R[vid(i,s)];return v&&answered(i)&&v.ref===hash(i)?v:null};
const okV=(i,s)=>{const v=val(i,s);return !!v&&(v.st==='ok'||!!v.v?.trim())};
const divs=()=>ITENS.flatMap(i=>own(i).vs.filter(s=>val(i,s)?.st==='div'&&okV(i,s)&&R['dec-'+i]?.ref!==hash(i)).map(s=>({i,s,v:val(i,s)})));
// pendências de um setor: [texto, item, bloco]
const bl=i=>i===UGB?UGB:F[i].bl;
const pendS=s=>[...ITENS.flatMap(i=>{const o=own(i);return[...(o.r===s?i===UGB?[...UG.filter(u=>!okU(u)).map(u=>[u.n,u.id]),...adds(UGB).filter(a=>!okA(a)).map(a=>[(a.nome||'Nova unidade')+' (incompleto)',a.id])]:answered(i)?[]:[[nomeI(i),i]]:[]),...(o.vs.includes(s)&&!okV(i,s)?[['Validar: '+nomeI(i)+(answered(i)?'':' (aguarda resposta de '+o.r+')'),i]]:[])]}),...BLOCOS.filter(b=>!b.ug).flatMap(b=>adds(b.id).filter(a=>!okA(a)&&ownerOf(a.id)===s).map(a=>[(a.nome||'Item acrescentado')+' (incompleto)',a.id]))];
const setores=()=>[...new Set([...ITENS.flatMap(i=>[own(i).r,...own(i).vs]),...BLOCOS.flatMap(b=>adds(b.id).map(a=>ownerOf(a.id)))])];
const done=s=>!!R['fim-'+s]&&!pendS(s).length;
const role=(i,s=me())=>own(i).r===s||own(i).vs.includes(s);
const PC={pca:'p-capa',pms:'p-mensagem',c1q:'p-quem',c1o:'p-onde',c1e:'p-estrutura',c1g:'p-gov1',c1d:'p-dirigentes',c1c:'p-cadeia',c1m:'p-modelo',c1p:'p-politicas',c1k:'p-contratos1',c1v:'p-ouvidoria',c1a:'p-ascom',r2r:'p-riscos',r2i:'p-integridade',r2e:'p-estruturas',g3g:'p-gov3',g3m:'p-metas',g3r:'p-medidas',g3p:'p-planej',g3o:'p-resultados',g3t:'p-tcu',ens:'p-ensino',cer:'p-certec',pes:'p-pesquisa',ext:'p-extensao',orc:'p-orcamento',gpe:'p-pessoas',lic:'p-licitacoes',pat:'p-patrimonio',tin:'p-ti',sus:'p-sustent',cor:'p-correicao',cont:'p-contabil',fcl:'p-conclusao'},ORD=Object.keys(PC);
const capDe=id=>{const k=id.replace(/^n-fim-/,'n-').slice(2,5);return k!=='con'&&PC[k]?k:'cont'},parte=id=>PC[capDe(id)];
const can=id=>{const s=me();if(!ident())return false;if(id.startsWith('n-'))return ready&&(s===COORD||s===own(parte(id)).r);if(id.startsWith('val-p-'))return ready&&id.endsWith('-'+s);if(id.startsWith('val-'))return id.endsWith('-'+s)&&!done(s);const o=ownerOf(id);return o===s?!done(s):s===COORD};
const canAdd=b=>{const s=me();return ident()&&(b===UGB?own(UGB).r===s||s===COORD:s===COORD||ITENS.some(i=>bl(i)===b&&role(i)))&&!done(s)};
const seen=i=>filt==='todos'||!me()||role(i);
const okA=r=>r.bloco==='unidades-gestoras'?!!(r.nome?.trim()&&r.cod?.trim()):!!r.v?.trim()&&(r.bloco==='analise'||!!r.nome?.trim());
const by=r=>{if(!r?.em)return'';const d=new Date(r.em);return `<p class="by">${e([r.por||'Sem nome',r.setor].filter(Boolean).join(', '))}, ${isNaN(d)?'':d.toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})}</p>`};
const inp=(id,k,l,v,x='')=>`<label>${l}<input id="${id}--${k}" data-in="${id}" data-k="${k}" value="${e(v)}" ${x} ${can(id)?'':'disabled'}></label>`;
const area=(id,k,l,v)=>`<label>${l}<textarea id="${id}--${k}" data-in="${id}" data-k="${k}" rows="2" ${can(id)?'':'disabled'}>${e(v)}</textarea></label>`;
const yn=(id,r,l)=>`<div class="ans" role="group" aria-label="${e(l)}: situação em 2026"><button class="y" data-act="sim" data-id="${id}" aria-pressed="${r?.st==='sim'}">Mantém</button><button class="n" data-act="nao" data-id="${id}" aria-pressed="${r?.st==='nao'}">Muda</button><button class="o" data-act="fora" data-id="${id}" aria-pressed="${r?.st==='fora'}">Retirar</button></div>`.replace(/<button/g,can(id)||!ident()?'<button':'<button disabled');
const obs=(id,r)=>inp(id,'obs','Fonte ou observação (opcional)',r.obs);
// ---------- desenho
function valBox(i){const o=own(i),s=me(),mine=o.vs.includes(s)&&!done(s),v=val(i,s),id=vid(i,s),open=divs().filter(d=>d.i===i),t=i===UGB?'a tabela':'a resposta';
 return `<p>Responde: <b>${e(o.r)}</b>${o.vs.length?'. Valida: '+o.vs.map(x=>{const y=val(i,x);return `<b>${e(x)}</b> (${!y?R[vid(i,x)]&&answered(i)?'a resposta mudou, validar de novo':'aguardando':y.st==='ok'?'validou':R['dec-'+i]?.ref===hash(i)?'divergiu, resposta mantida pela '+COORD:'aponta divergência'})`}).join(', '):''}</p>`
 +o.vs.filter(x=>x!==s||!mine).map(x=>val(i,x)).filter(y=>y?.st==='div'&&y.v).map(y=>`<div class="box"><p><b class="warn">Divergência de ${e(y.setor)}:</b> ${e(y.v)}</p>${by(y)}</div>`).join('')
 +(mine?answered(i)?`<div class="box"><div class="row"><button data-act="vok" data-i="${i}" ${v?.st==='ok'?'class="main"':''} aria-pressed="${v?.st==='ok'}">Validar ${t}</button><button data-act="vdiv" data-i="${i}" ${v?.st==='div'?'class="main"':''} aria-pressed="${v?.st==='div'}">Apontar divergência</button></div>${v?.st==='div'?area(id,'v','O que está divergente e qual seria o correto',v.v)+`<p class="warn" data-w="${id}" ${v.v?.trim()?'hidden':''}>Descreva a divergência.</p>`:''}${by(v)}</div>`:`<p>Você valida ${t} depois que ${e(o.r)} terminar de responder.</p>`:'')
 +(open.length&&s===COORD?`<div class="row"><button data-act="dec" data-i="${i}">Manter a resposta atual</button><p style="align-self:center">Ou altere a resposta acima, e o setor valida de novo.</p></div>`:'')}
function item(f){if(f.img)return itemI(f);if(f.msg)return itemM(f);if(f.mp&&!f._e)return'';const r=R[f.id],old=f.b==null?`<p class="q24">${e(f.a)}</p><p class="old">Constava em 2024 e saiu em 2025. Marque Mantém para voltar em 2026 ou Retirar para deixar de fora.</p>`:`<p>${e(f.b)}</p><p class="old${f.a!=null&&f.a!==f.b?' q24':''}">${f.a==null?'Relatório 2025':f.a===f.b?'Igual em 2024 e 2025':'Em 2024: '+e(f.a)}</p>`;
 return `<div class="it ${f.txt?'txt':''}" data-item="${f.id}"><strong>${e(f.l)}</strong><div>${old}</div><div>${yn(f.id,r,f.l)}${by(r)}</div>${r&&r.st!=='sim'?`<div class="ed">${r.st==='fora'?'<p>Esta informação não entra no relatório de 2026. O histórico continua guardado.</p>':area(f.id,'v','Como fica em 2026',r.v)+`<p class="warn" data-w="${f.id}" ${okF(f)?'hidden':''}>Altere o texto para registrar a mudança.</p>`+obs(f.id,r)}</div>`:''}${f.nv?f.hint?`<div class="val"><p>${e(f.hint)}</p></div>`:'':`<div class="val">${valBox(f.id)}</div>`}</div>`}
function ugRow(u){const r=R[u.id];return `<tr data-item="${u.id}"><td>${e(u.n)}${typeof u.h==='string'?`<p class="old q24">Em 2024: ${e(u.h)}</p>`:''}</td><td class="n" data-l="2024">${u.h?u.c:'não constava'}</td><td class="n" data-l="2025">${u.c}</td><td class="now" ${r?.st==='nao'?'':'data-l="2026"'}>${!r?'<span class="old">a confirmar</span>':r.st==='sim'?u.c:r.st==='fora'?'sai da lista':`<div style="display:grid;gap:10px">${inp(u.id,'nome','Nome em 2026',r.nome)}${inp(u.id,'cod','Código em 2026',r.cod,'inputmode="numeric"')}${obs(u.id,r)}<p class="warn" data-w="${u.id}" ${okU(u)?'hidden':''}>Altere o nome ou o código.</p></div>`}</td><td class="a">${yn(u.id,r,u.n)}${by(r)}</td></tr>`}
function addRow(r){const del=`<button data-act="del" data-id="${r.id}" ${can(r.id)?'':'disabled'}>Excluir</button>`;
 if(r.bloco==='unidades-gestoras')return `<tr data-item="${r.id}"><td><strong>Nova unidade</strong>${by(r)}</td><td data-l="2024">não constava</td><td data-l="2025">não constava</td><td class="now"><div style="display:grid;gap:10px">${inp(r.id,'nome','Nome da unidade',r.nome)}${inp(r.id,'cod','Código da unidade gestora',r.cod,'inputmode="numeric"')}${obs(r.id,r)}<p class="warn" data-w="${r.id}" ${okA(r)?'hidden':''}>Falta o nome ou o código.</p></div></td><td class="a">${del}</td></tr>`;
 const t=r.bloco==='analise';return `<div class="it" data-item="${r.id}"><div class="ed"><strong>${t?'Novo parágrafo':'Nova informação'} para 2026</strong>${t?'':inp(r.id,'nome','Nome da informação',r.nome)}${area(r.id,'v',t?'Texto':'Conteúdo',r.v)}${obs(r.id,r)}<p class="warn" data-w="${r.id}" ${okA(r)?'hidden':''}>Preencha para concluir.</p><div>${del}</div>${by(r)}</div></div>`}
const sug=()=>{const has=adds('unidades-gestoras').map(r=>(r.nome||'').trim().toLowerCase()),l=SUG.filter(s=>!has.includes(s.toLowerCase()));return l.length?`<div class="sug"><p>O Relatório 2025 cita estes campi em “Quem somos”, mas eles não estão nesta lista. Clique para acrescentar e informe o código.</p><div>${l.map(s=>`<button data-act="add" data-b="unidades-gestoras" data-n="${e(s)}" ${canAdd(UGB)||!ident()?'':'disabled'}>+ ${e(s)}</button>`).join('')}</div></div>`:''};
const tot=()=>{const n=UG.filter(u=>R[u.id]?.st!=='fora').length+adds('unidades-gestoras').length;return `<tr class="tot"><td>Total de unidades gestoras</td><td class="n" data-l="2024">${UG.filter(u=>u.h).length}</td><td class="n" data-l="2025">${UG.length}</td><td class="n now" data-l="2026">${n}</td><td></td></tr>`};
function drawFill(){const s=me(),ad=b=>canAdd(b)||!ident()?'':'disabled';$('filt').hidden=!s;
 $('fill').innerHTML=BLOCOS.map(b=>{const f=b.ug?[]:b.f.filter(x=>seen(x[0])),vis=b.ug?seen(UGB):f.length>0;if(!vis)return `<section id="${b.id}"><div class="head"><h2>${b.t}</h2></div><p class="old" style="margin-top:12px">Nenhum item desta parte é do seu setor.</p></section>`;
 return `<section id="${b.id}"><div class="head"><h2>${b.t}</h2></div>`+(b.ug?`<div class="val" id="ugval" style="margin-top:12px">${valBox(UGB)}</div><div id="sug">${sug()}</div><table class="st"><thead><tr><th>Unidade</th><th>2024</th><th>2025</th><th class="now">2026</th><th class="a" style="padding-left:14px">Situação em 2026</th></tr></thead><tbody>${UG.map(ugRow).join('')}</tbody><tbody data-adds="${b.id}">${adds(b.id).map(addRow).join('')}</tbody><tbody id="tot">${tot()}</tbody></table><div class="row"><button class="main" data-act="add" data-b="${b.id}" ${ad(b.id)}>Acrescentar unidade gestora</button></div>`
 :f.map(x=>item(F[x[0]])).join('')+`<div data-adds="${b.id}">${adds(b.id).map(addRow).join('')}</div><div class="row"><button class="main" data-act="add" data-b="${b.id}" ${ad(b.id)}>${b.txt?'Acrescentar parágrafo':'Acrescentar informação'}</button></div>`)+'</section>'}).join('');count()}
const typing=()=>/INPUT|TEXTAREA/.test(document.activeElement?.tagName)&&document.activeElement.dataset.in;
function redraw(){if(typing()){again=true;return}again=false;view==='fill'?drawFill():view==='res'?drawRes():view==='pan'?drawPan():view==='acc'?drawAcc():view==='cont'?drawCont():drawOwn();count()}
function drawOwn(){const ed=me()===COORD&&named(),L=SET.filter(x=>x!=='Outro'),all=PREV.flatMap(c=>c.l),dv=all.filter(x=>x[6]&&!R['resp-'+x[0]]).length;
 const cel=(i,n)=>{const o=own(i);return `<td data-l="Responde" style="width:170px"><select id="own-${i}" data-own="${i}" aria-label="Responde: ${e(n)}" ${ed?'':'disabled'}>${L.map(x=>`<option ${x===o.r?'selected':''}>${x}</option>`).join('')}</select></td><td data-l="Valida" style="width:210px;padding-left:12px">${ed?`<details class="pick"><summary>${e(o.vs.join(', '))||'Ninguém'}</summary>${L.filter(x=>x!==o.r).map(x=>`<label><input type="checkbox" data-vs="${i}" value="${x}" ${o.vs.includes(x)?'checked':''}>${x}</label>`).join('')}</details>`:e(o.vs.join(', '))||'Ninguém'}</td>`};
 const th='<thead><tr><th>Item</th><th>Responde</th><th style="padding-left:12px">Valida</th></tr></thead>';
 $('own').innerHTML=`<section><div class="head"><h2>Quem responde e quem valida</h2></div><p class="old" style="margin:12px 0">Lista feita a partir do Sumário Geral 2024/2025, válido também para 2026, com a Identificação dividida entre PROAD e PROPLADI. Quem valida confere a resposta e pode apontar divergência, que a ${COORD} decide. ${ed?'':'Só a '+COORD+' altera esta lista: escreva seu nome e escolha esse setor acima para editar.'}</p>
 <h3>Capítulo 1. Identificação (em coleta)</h3><table class="st">${th}<tbody>${ITENS.map(i=>`<tr><td><strong>${e(nomeI(i))}</strong></td>${cel(i,nomeI(i))}</tr>`).join('')}</tbody></table></section>
 <section><div class="head"><h2>Demais partes do relatório</h2></div><p class="old" style="margin:12px 0">${dv?`<span class="warn">${dv} ${dv>1?'itens precisam':'item precisa'} da sua confirmação.</span>`:'Tudo confirmado.'}</p>${PREV.map(c=>`<h3>${e(c.t)}</h3><table class="st">${th}<tbody>${c.l.map(x=>`<tr><td><strong>${e(x[1])}</strong><p class="old">Relatório 2025: ${/^\d/.test(x[2])?'p. ':''}${e(x[2])}. Sumário: ${/^[a-h]\b/.test(x[3])?'alínea ':''}${e(x[3])}.</p>${x[6]&&!R['resp-'+x[0]]?`<p class="warn">A confirmar: ${e(x[6])}</p>${ed?`<button data-act="conf" data-i="${x[0]}" style="margin-top:6px">Confirmar como está</button>`:''}`:''}</td>${cel(x[0],x[1])}</tr>`).join('')}</tbody></table>`).join('')}</section>`}
// não redesenha no meio de um clique
let lote=0,pd=0,pr=0;addEventListener('pointerdown',()=>pd=1,true);for(const k of['pointerup','pointercancel'])addEventListener(k,()=>setTimeout(()=>{pd=0;if(pr){pr=0;redraw()}}),true);
function patch(id){if(lote)return;if(/^(resp|fim)-/.test(id)||view!=='fill'){if(view==='own'&&!/^resp-/.test(id))return count();if(pd){pr=1;return}redraw();return}
 if(/^(val|dec)-/.test(id)){const i=ITENS.find(i=>id==='dec-'+i||id.startsWith('val-'+i+'-'));if(i&&i!==UGB)patch(i);else refUG();count();return}
 if(F[id]&&!seen(id)){count();return}
 if(itemOf(id)===UGB&&!$('sug')){count();return}
 const el=document.querySelector(`[data-item="${CSS.escape(id)}"]`),foc=x=>x&&x.contains(document.activeElement)&&/INPUT|TEXTAREA/.test(document.activeElement.tagName);
 if(foc(el)&&R[id]){stale.add(id);count();return}
 if(U[id]||F[id]){if(el){swap(el,U[id]?'tbody':'div',U[id]?ugRow(U[id]):item(F[id]))}}
 else{const r=R[id];if(!r)el?.remove();else if(el){swap(el,r.bloco===UGB?'tbody':'div',addRow({id,...r}))}else document.querySelector(`[data-adds="${CSS.escape(r.bloco)}"]`)?.insertAdjacentHTML('beforeend',addRow({id,...r}))}
 refUG();count()}
function refUG(){if(!$('sug'))return;setH($('sug'),sug());setH($('tot'),tot());if(!$('ugval').contains(document.activeElement)||!typing())setH($('ugval'),valBox(UGB))}
// só redesenha o que mudou, para não trocar um botão no meio do clique
function setH(el,h){if(el._h!==h){el.innerHTML=h;el._h=h}}
function swap(el,tag,h){if(el._h===h)return;const t=document.createElement(tag);t.innerHTML=h;const n=t.firstElementChild;if(!el._d&&n.isEqualNode(el)){el._h=h;return}n._h=h;el.replaceWith(n)}
const pend=()=>[...Object.values(F).filter(f=>!okF(f)).map(f=>[f.l,f.bl]),...UG.filter(u=>!okU(u)).map(u=>[u.n,'unidades-gestoras']),...BLOCOS.flatMap(b=>adds(b.id).filter(r=>!okA(r)).map(r=>[(r.nome||'Item acrescentado')+' (incompleto)',b.id]))];
function count(){if(view==='fill')for(const b of BLOCOS){const m=(b.ug?UG.length:b.f.length)+adds(b.id).length,f=m-pend().filter(x=>x[1]===b.id).length;marca(b.id,[f,m])}const n=Object.keys(F).length+UG.length+BLOCOS.reduce((s,b)=>s+adds(b.id).length,0),p=pend().length;$('prog').style.width=100*(n-p)/n+'%';$('progt').textContent=`${n-p} de ${n} itens respondidos por todos os setores`;foot()}
const hm=d=>d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
function foot(){const s=me(),q=s&&setores().includes(s)?pendS(s).length:0,d=s&&done(s),w=Object.keys(fail).length?'Há respostas que não foram salvas. Clique em Salvar para tentar de novo.':Object.keys(busy).length||Object.keys(timers).length?'Salvando…':saved?'Tudo salvo às '+hm(saved)+'.':'As respostas são salvas enquanto você preenche.';
 $('stat').textContent=(view==='cont'&&ident()?can(CAP[cap].x)?'':'Esta parte é respondida pelo setor '+own(parte(CAP[cap].x)).r+'. ':!ident()?'Escreva seu nome e escolha seu setor no topo para responder. ':!setores().includes(s)?s+' não tem itens nesta parte. ':d?`${s} concluiu a sua parte. `:q?`Falta${q>1?'m':''} ${q} para ${s} concluir. `:`${s} já pode concluir. `)+w;
 $('fim').textContent=d?'Reabrir minha parte':'Concluir minha parte';$('fim').disabled=!ident()||!setores().includes(s)}
// ---------- amostra do Capítulo 4. Valores em R$ mil; hist: do ano mais antigo ao mais recente
