// Aparência (tema, texto maior), identificação compacta e "Próximo pendente".
// Só cuida da interface: não grava respostas.
(()=>{
const KEY='coleta-aparencia',raiz=document.documentElement;
const lerA=()=>{try{return JSON.parse(mem.get(KEY))||{}}catch{return{}}};
function aplica(a){if(a.tema&&a.tema!=='auto')raiz.dataset.theme=a.tema;else delete raiz.dataset.theme;
 if(a.grande)raiz.dataset.grande='';else delete raiz.dataset.grande;
 $('tema').value=a.tema||'auto';$('grande').setAttribute('aria-pressed',!!a.grande);
 document.querySelector('meta[name=theme-color]')?.setAttribute('content',a.tema==='contraste'?'#000000':'#0b3d20')}
const salvaA=m=>{const a={...lerA(),...m};mem.set(KEY,JSON.stringify(a));aplica(a)};
aplica(lerA());
$('tema').addEventListener('change',ev=>salvaA({tema:ev.target.value}));

// ---------- quem responde: depois de preenchido, vira uma linha compacta
const iniciais=n=>{const w=n.split(/\s+/).filter(Boolean);return(w.length>1?w[0][0]+w.at(-1)[0]:(w[0]||'').slice(0,2)).toUpperCase()};
function eu(){const n=$('nome').value.trim(),s=$('setor').value;$('eunm').textContent=n;$('eust').textContent=s?'Setor: '+s:'';$('euav').textContent=iniciais(n);
 document.querySelector('.who .pronto').hidden=document.body.classList.contains('idok')||!ident()}
const compacta=v=>{document.body.classList.toggle('idok',v&&ident());eu()};
addEventListener('input',ev=>{if(ev.target.id==='nome')eu()});
addEventListener('change',ev=>{if(ev.target.id==='setor')eu()});
// abre compacto se a pessoa já tinha se identificado neste navegador
setTimeout(()=>compacta(true),0);

// ---------- indicador de salvamento na barra de cima
const foot=document.querySelector('.foot');
new MutationObserver(()=>{const t=$('stat').textContent;foot.classList.toggle('salvando',/Salvando/.test(t));foot.classList.toggle('erro',/não foram salvas|não foi salva/.test(t))}).observe($('stat'),{childList:true,characterData:true,subtree:true});
// com a planilha ligada, o arquivo de respostas fica só no Resultado (cópia de segurança)
if(typeof REMOTE!=='undefined'&&REMOTE.url)$('bres').remove();

// ---------- próximo pendente
const elDe=id=>$(id)||document.querySelector(`[data-item="${CSS.escape(id)}"]`)||$('tab-'+id);
function pendentes(){if(view==='cont')return pendC(cap);if(view!=='fill')return[];
 const s=me();return filt==='meus'&&s&&setores().includes(s)?pendS(s):pend()}
function proximo(){if(view!=='fill'&&view!=='cont')show('fill');
 const l=pendentes();if(!l.length)return toast(view==='cont'?'Nada pendente nesta parte.':'Nada pendente aqui.');
 const topo=(foot.offsetHeight||64)+30,els=l.map(x=>[x,elDe(x[1])]).filter(x=>x[1]);
 const alvo=els.find(([,el])=>el.getBoundingClientRect().top>topo+5)||els[0];
 if(!alvo){goTo(l[0][1]);return toast('Pendente: '+l[0][0])}
 const[[nm],el]=alvo;el.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
 el.classList.add('destaque');setTimeout(()=>el.classList.remove('destaque'),1600);
 toast(`${l.length===1?'Falta 1 item':'Faltam '+l.length+' itens'}${view==='cont'?' nesta parte':''}. Este: ${nm}.`)}

addEventListener('click',ev=>{const b=ev.target.closest('[data-ui]');if(!b)return;const u=b.dataset.ui;
 if(u==='grande')return salvaA({grande:!lerA().grande});
 if(u==='troca'){compacta(false);return $('nome').focus()}
 if(u==='pronto')return compacta(true);
 if(u==='prox')return proximo()});
})();
