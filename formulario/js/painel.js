// Painel de acompanhamento: andamento por parte e por setor, calculado com as respostas carregadas.
// Com a planilha ligada (planilha.js), mostra as respostas de todos os setores.
const pct=(f,m)=>m?Math.round(100*f/m):100;
const barra=(f,m)=>`<div class="bar" style="margin:4px 0" title="${f} de ${m}"><i style="width:${pct(f,m)}%"></i></div><span class="old">${f} de ${m} (${pct(f,m)}%)</span>`;
const quando=s=>{const d=new Date(s);return s&&!isNaN(d)?d.toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'}):'–'};
// total de itens de uma parte, contados como em pendT (06-partes-resultado-word.js).
// Figuras e parágrafos da Mensagem do Reitor já valem como mantidos: só contam se alguém mexeu neles ou se estão pendentes.
const contaX=x=>!(x.img||x.mp)||!!R[x.id]||!okT(x);
const totC=c=>TAB.filter(t=>t.c===c).reduce((n,t)=>n+(t.nv?1:t.fal?0:Object.values(TX).filter(x=>x.t===t.id&&contaX(x)).length+(t.so?0:1)),0);
const totId=()=>Object.keys(F).length+UG.length+BLOCOS.reduce((s,b)=>s+adds(b.id).length,0);
const parteDe=k=>k.startsWith('n-')?capDe(k):'id';
const nomeR=k=>{const r=R[k]||{};if(/^n-fim-/.test(k))return'Concluiu a parte';if(/^fim-/.test(k))return'Concluiu a Identificação';if(/^val-/.test(k))return'Validação';if(/^dec-/.test(k))return'Decisão de divergência';if(/^resp-/.test(k))return'Mudança de responsável';
 return TX[k]?.l||F[k]?.l||U[k]?.n||TAB.find(t=>k.startsWith('n-'+t.id+'-'))?.t||r.nome||k};
function drawPan(){if(typeof LOGIN==='function'&&LOGIN()&&!EU?.admin){$('pan').innerHTML='<section><p>Somente administradores veem o Painel.</p></section>';return}sincT();
 const ult={},quem={},nP={};
 for(const[k,r]of Object.entries(R)){if(!r?.em)continue;const p=parteDe(k);if(!ult[p]||r.em>ult[p])ult[p]=r.em;
  if(r.setor){(quem[r.setor]??=new Set).add((r.por||'').trim().toLowerCase());if(!ult['s:'+r.setor]||r.em>ult['s:'+r.setor])ult['s:'+r.setor]=r.em}}
 // linhas por parte: [nome, setor que responde, feitos, total, concluída, chave]
 const pi=totId(),pp=pend().length,idOk=setores().every(done);
 const P=[['Identificação',[...new Set(ITENS.map(i=>own(i).r))].join(', '),pi-pp,pi,idOk,'id'],
  ...ORD.map(c=>{const m=totC(c),q=Math.min(pendC(c).length,m);return[CAP[c].t,own(PC[c]).r,m-q,m,fimC(c),c]})];
 const F0=P.reduce((s,x)=>s+x[2],0),M0=P.reduce((s,x)=>s+x[3],0),fe=P.filter(x=>x[4]).length,dv=divs().length;
 const sit=x=>x[4]?'Concluída':!ult[x[5]]?'Não iniciada':x[2]>=x[3]?'Pronta, falta concluir':'Em preenchimento';
 // por setor
 const S=SET.filter(s=>s!=='Outro').map(s=>{const cs=ORD.filter(c=>own(PC[c]).r===s);let m=cs.reduce((n,c)=>n+totC(c),0),q=cs.reduce((n,c)=>n+Math.min(pendC(c).length,totC(c)),0);
  for(const i of ITENS){const o=own(i);if(o.r===s)m+=i===UGB?UG.length:1;if(o.vs.includes(s))m++}q+=pendS(s).length;q=Math.min(q,m);
  return{s,m,q,cs:cs.length,cf:cs.filter(fimC).length,p:(quem[s]?.size)||0,u:ult['s:'+s]}}).filter(x=>x.m||x.p);
 const rec=Object.entries(R).filter(([,r])=>r?.em).sort((a,b)=>b[1].em.localeCompare(a[1].em)).slice(0,15);
 const card=(n,t)=>`<div style="flex:1 1 160px;border:1px solid var(--line);border-radius:8px;padding:12px 14px"><div style="font-size:28px;font-weight:800">${n}</div><div class="old">${t}</div></div>`;
 $('pan').innerHTML=`<section><div class="head"><h2>Andamento geral</h2></div>
 <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:14px">${card(pct(F0,M0)+'%','dos itens respondidos ('+F0+' de '+M0+')')}${card(fe+' de '+P.length,'partes concluídas')}${card(S.filter(x=>x.q===0).length+' de '+S.length,'setores sem pendência')}${card(dv,dv===1?'divergência para decidir':'divergências para decidir')}${card(Object.values(quem).reduce((n,x)=>n+x.size,0),'pessoas responderam')}</div>
 <p class="old" style="margin-top:10px">${typeof REMOTE!=='undefined'&&REMOTE.url?'Inclui as respostas de todos os setores recebidas da planilha'+(rok?', atualizadas às '+hm(rok):'')+'.':'Mostra só as respostas salvas neste navegador.'} Os números contam o que cada setor responde. As validações aparecem na tabela por setor.</p></section>
 <section><div class="head"><h2>Por setor</h2></div><table class="st"><thead><tr><th>Setor</th><th>Andamento</th><th>Pendências</th><th>Partes concluídas</th><th>Pessoas</th><th>Última atividade</th></tr></thead><tbody>${S.map(x=>`<tr><td><strong>${e(x.s)}</strong></td><td data-l="Andamento">${barra(x.m-x.q,x.m)}</td><td data-l="Pendências">${x.q}</td><td data-l="Partes concluídas">${x.cf} de ${x.cs}</td><td data-l="Pessoas">${x.p}</td><td data-l="Última atividade">${quando(x.u)}</td></tr>`).join('')}</tbody></table></section>
 <section><div class="head"><h2>Por parte do relatório</h2></div><table class="st"><thead><tr><th>Parte</th><th>Responde</th><th>Andamento</th><th>Situação</th><th>Última alteração</th></tr></thead><tbody>${P.map(x=>`<tr><td><strong>${x[5]==='id'?`<button class="link" data-view="fill" style="padding:0;font-size:inherit;font-weight:700;color:inherit">${e(x[0])}</button>`:`<a href="${CAP[x[5]].h}" style="color:inherit">${e(x[0])}</a>`}</strong></td><td data-l="Responde">${e(x[1])}</td><td data-l="Andamento">${barra(x[2],x[3])}</td><td data-l="Situação">${sit(x)}</td><td data-l="Última alteração">${quando(ult[x[5]])}</td></tr>`).join('')}</tbody></table></section>
 <section><div class="head"><h2>Atividade recente</h2></div>${rec.length?`<table class="st"><thead><tr><th>Quando</th><th>Quem</th><th>Parte</th><th>Item</th></tr></thead><tbody>${rec.map(([k,r])=>`<tr><td><strong>${quando(r.em)}</strong></td><td data-l="Quem">${e([r.por||'Sem nome',r.setor].filter(Boolean).join(', '))}</td><td data-l="Parte">${e(parteDe(k)==='id'?'Identificação':CAP[parteDe(k)]?.t||'')}</td><td data-l="Item">${e(nomeR(k))}</td></tr>`).join('')}</tbody></table>`:'<p class="old" style="margin-top:12px">Ainda não há respostas.</p>'}</section>`}
