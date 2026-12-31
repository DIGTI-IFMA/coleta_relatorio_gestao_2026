// Tela "Acesso" (só admin): libera e-mails @ifma.edu.br, escolhe os setores de cada pessoa e marca outros admins.
let USU=null,FIXOS=[],accFeito=false;
const nomeP=c=>CAP[c].t;
function areas(s){const r=ORD.filter(c=>own(PC[c]).r===s).map(nomeP),v=ORD.filter(c=>own(PC[c]).vs.includes(s)).map(nomeP),
 i=ITENS.filter(x=>own(x).r===s).length;return{r,v,i}}
function resumoAreas(l){if(!l.length)return'<p class="old">Escolha ao menos um setor. Sem setor, a pessoa entra mas não responde nada.</p>';
 return l.map(s=>{const a=areas(s);return`<p style="margin-top:8px"><b>${e(s)}</b> responde: ${a.r.length?e(a.r.join('; ')):'nenhuma parte'}${a.i?` e ${a.i} ${a.i>1?'itens':'item'} da Identificação`:''}.${a.v.length?` Valida: ${e(a.v.join('; '))}.`:''}</p>`}).join('')}
async function carregaU(){try{const j=await rcall({acao:'usuarios'});USU=j.usuarios;FIXOS=j.fixos||[]}catch(x){USU=null;toast('Não foi possível carregar a lista de acesso: '+(x?.message||'erro'))}}
function drawAcc(f){const el=$('acc');
 if(LOGIN()&&!EU?.admin){el.innerHTML='<section><p>Somente administradores veem esta tela.</p></section>';return}
 if(!LOGIN()){el.innerHTML='<section><div class="head"><h2>Acesso</h2></div><p style="margin-top:12px">O controle de acesso funciona com o login do Google. Preencha <code>REMOTE.cliente</code> em <code>js/planilha.js</code> e <code>CLIENTE_ID</code> no script da planilha. Veja <code>apps-script/LEIA-ME.md</code>.</p></section>';return}
 if(accFeito&&!f&&el.childElementCount)return; // não apaga o que está sendo digitado
 accFeito=true;
 if(!USU){el.innerHTML='<section><p class="old">Carregando a lista de acesso…</p></section>';carregaU().then(()=>USU&&drawAcc(true));return}
 const L=SET.filter(s=>s!=='Outro');
 el.innerHTML=`<section><div class="head"><h2>Liberar acesso</h2></div>
 <form id="uform" class="acc" autocomplete="off" style="margin-top:14px">
  <label>E-mail institucional<input id="uemail" type="email" required placeholder="nome.sobrenome@${e(REMOTE.dominio||'ifma.edu.br')}" inputmode="email"></label>
  <fieldset><legend>Setores que a pessoa responde</legend><div class="chips">${L.map(s=>`<label class="chip"><input type="checkbox" name="us" value="${e(s)}"> ${e(s)}</label>`).join('')}</div></fieldset>
  <label class="chip adm"><input type="checkbox" id="uadm"> Administrador: vê o Painel, libera pessoas e responde por qualquer setor</label>
  <div id="uprev" class="prev"></div>
  <div class="row"><button class="main" type="submit">Salvar acesso</button><button type="reset" id="ulimpa">Limpar</button></div>
 </form></section>
 <section><div class="head"><h2>Pessoas com acesso</h2><button class="link" data-ui="urec">Atualizar lista</button></div>
 <p class="old" style="margin-top:10px">Administradores fixos, definidos no script da planilha: ${FIXOS.map(e).join(', ')||'nenhum'}.</p>
 ${USU.length?`<table class="st"><thead><tr><th>E-mail</th><th>Nome</th><th>Setores</th><th>Perfil</th><th>Atualizado</th><th></th></tr></thead><tbody>${USU.map(u=>`<tr><td><strong>${e(u.email)}</strong></td><td data-l="Nome">${e(u.nome||'–')}</td><td data-l="Setores">${e(u.setores.join(', ')||'nenhum')}</td><td data-l="Perfil">${u.admin?'Administrador':'Responde'}</td><td data-l="Atualizado">${e(quandoU(u.em))}${u.por?' por '+e(u.por):''}</td><td><div class="row" style="margin:0"><button data-ui="uedit" data-email="${e(u.email)}">Editar</button>${u.email===EU.email?'':`<button data-ui="urem" data-email="${e(u.email)}">Remover</button>`}</div></td></tr>`).join('')}</tbody></table>`:'<p style="margin-top:12px">Ninguém liberado ainda.</p>'}
 </section>`;
 prevU()}
const quandoU=s=>{const d=new Date(s);return s&&!isNaN(d)?d.toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'}):''};
const marcados=()=>[...document.querySelectorAll('#uform [name=us]:checked')].map(x=>x.value);
function prevU(){const p=$('uprev');if(p)p.innerHTML=$('uadm')?.checked&&!marcados().length?'<p class="old">Administrador sem setor: vê tudo e escolhe o setor na hora de responder.</p>':resumoAreas(marcados())}
addEventListener('change',ev=>{if(ev.target.closest?.('#uform'))prevU()});
addEventListener('submit',async ev=>{if(ev.target.id!=='uform')return;ev.preventDefault();
 const email=$('uemail').value.trim().toLowerCase(),dom='@'+(REMOTE.dominio||'ifma.edu.br');
 if(!email.endsWith(dom))return toast('Use um e-mail que termine em '+dom+'.');
 const setores=marcados(),admin=$('uadm').checked;if(!setores.length&&!admin)return toast('Escolha ao menos um setor ou marque Administrador.');
 const b=ev.target.querySelector('[type=submit]');b.disabled=true;
 try{const j=await rcall({acao:'usuario_salvar',usuario:{email,setores,admin}});USU=j.usuarios;FIXOS=j.fixos||FIXOS;drawAcc(true);toast(`Acesso salvo para ${email}.`)}
 catch(x){b.disabled=false;toast(x?.message==='email'?'E-mail inválido.':'Não foi possível salvar. Tente de novo.')}});
addEventListener('click',async ev=>{const b=ev.target.closest('[data-ui]');if(!b)return;const u=b.dataset.ui;
 if(u==='urec'){USU=null;return drawAcc(true)}
 if(u==='uedit'){const x=USU.find(z=>z.email===b.dataset.email);if(!x)return;$('uemail').value=x.email;
  document.querySelectorAll('#uform [name=us]').forEach(c=>c.checked=x.setores.includes(c.value));$('uadm').checked=x.admin;prevU();$('uform').scrollIntoView({block:'start'});return $('uemail').focus()}
 if(u==='urem'){if(!confirm(`Remover o acesso de ${b.dataset.email}? As respostas que a pessoa já deu continuam na planilha.`))return;
  try{const j=await rcall({acao:'usuario_remover',email:b.dataset.email});USU=j.usuarios;drawAcc(true);toast('Acesso removido.')}catch{toast('Não foi possível remover. Tente de novo.')}}});
addEventListener('reset',ev=>{if(ev.target.id==='uform')setTimeout(prevU,0)});
