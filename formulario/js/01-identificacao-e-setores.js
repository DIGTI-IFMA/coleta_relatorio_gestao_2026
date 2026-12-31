// Itens da Identificação, unidades gestoras, setores e responsáveis
const IF='Instituto Federal de Educação, Ciência e Tecnologia do Maranhão';
// a: valor no Relatório 2024 (null = não constava); b: valor no Relatório 2025
const BLOCOS=[
{id:'vinculacao',t:'Poder e órgão de vinculação',f:[
 ['f-upc','Unidade prestadora de contas',null,IF],['f-poder','Poder','Executivo','Executivo'],['f-orgao','Órgão de vinculação','Ministério da Educação','Ministério da Educação'],['f-siorg-orgao','Código SIORG do órgão','244','244']]},
{id:'unidade',t:'Identificação da unidade',f:[
 ['f-denominacao','Denominação completa',IF,IF],['f-sigla','Denominação abreviada','IFMA','IFMA'],['f-siorg','Código SIORG','100921','100921'],['f-loa','Código da LOA','26408','26408'],['f-siafi','Código SIAFI','158128','158128'],['f-natureza','Natureza jurídica','Autarquia Federal','Autarquia Federal'],['f-cnpj','CNPJ','10.735.145/0001-94','10.735.145/0001-94'],['f-cnae','Código CNAE','8542-2/00','8542-2/00'],['f-telefones','Telefones de contato','(98) 98408-9520 / (98) 98405-7361 / (98) 98421-1007','(98) 98408-9520 / (98) 98405-7361 / (98) 98421-1007'],['f-email','Endereço eletrônico','gabinete@ifma.edu.br','gabinete@ifma.edu.br'],
 ['f-site','Página na internet','http://portal.ifma.edu.br/',null],['f-endereco','Endereço postal','Avenida Colares Moreira, 477, Renascença, São Luís – MA, CEP 65075-441',null]]},
{id:'gestoes',t:'Gestões relacionadas à unidade',f:[
 ['f-gestao-siafi','Código SIAFI da gestão','26408','26408'],['f-gestao-nome','Nome da gestão',IF+' – IFMA',IF],['f-gestao-rel','Relação entre unidades gestoras e gestão','O IFMA possui gestão única, com código 26408.','O IFMA possui gestão única, com código 26408.']]},
{id:'unidades-gestoras',t:'Unidades gestoras relacionadas à unidade',ug:1},
{id:'analise',t:'Texto de análise',txt:1,f:[['f-analise','Texto de análise',null,'A estrutura organizacional e a configuração multicampi do IFMA evidenciam a complexidade de sua atuação institucional, marcada pela descentralização administrativa e pela ampla capilaridade territorial. Esse modelo impõe desafios de coordenação, padronização de processos e alocação eficiente de recursos, ao mesmo tempo em que amplia a capacidade de atendimento às demandas regionais e de promoção do desenvolvimento socioeconômico do estado do Maranhão.']]}];
// código, nome em 2025, situação em 2024: 1 igual, 0 não constava, texto = nome em 2024
const UG=[['158128','Reitoria'],['158295','Campus Açailândia'],['158292','Campus Alcântara'],['154858','Campus Araioses'],['155112','Campus Avançado Porto Franco'],['155113','Campus Avançado Rosário'],['158297','Campus Bacabal'],['158284','Campus Barra do Corda'],['158285','Campus Barreirinhas'],['158283','Campus Buriticupu'],['155111','Campus Carolina','Campus Avançado Carolina'],['158456','Campus Caxias'],['158293','Campus Codó'],['158455','Campus Coelho Neto'],['154854','Campus Grajaú'],['158294','Campus Imperatriz'],['154857','Campus Itapecuru Mirim'],['155569','Campus Mirinzal',0],['154855','Campus Pedreiras'],['158282','Campus Pinheiro'],['154860','Campus Presidente Dutra'],['158290','Campus Santa Inês'],['158291','Campus São João dos Patos'],['154859','Campus São José de Ribamar'],['158288','Campus São Luís-Centro Histórico'],['158276','Campus São Luís-Maracanã'],['158286','Campus São Luís-Monte Castelo'],['158296','Campus São Raimundo das Mangabeiras'],['158457','Campus Timon'],['154856','Campus Viana'],['156448','Campus Vitorino Freire',0],['158289','Campus Zé Doca']].map(([c,n,h=1])=>({id:'ug-'+c,c,n,h}));
const SUG=['Campus Amarante do Maranhão','Campus Balsas','Campus Chapadinha','Campus Colinas'];
const SET=['Gabinete','PROPLADI','PROAD','PRENAE','PRPGI','PROEXT','CERTEC','DIGEPE','DIGTI','Ouvidoria','ASCOM','UGI','AUDINT','Corregedoria','Campus','Outro'];
const F=Object.fromEntries(BLOCOS.flatMap(b=>(b.f||[]).map(x=>[x[0],{id:x[0],l:x[1],a:x[2],b:x[3],bl:b.id,txt:b.txt}])));
const U=Object.fromEntries(UG.map(u=>[u.id,u]));
// quem responde e quem valida cada item, conforme o Sumário Geral 2024/2025; na Identificação valem PROAD e PROPLADI (decisão da PROPLADI em 30/12/2026); a PROPLADI altera na aba Setores responsáveis
const COORD='PROPLADI',UGB='unidades-gestoras';
// demais itens do relatório: [id, item, páginas do Relatório 2025, alínea do Sumário, responde, valida, dúvida a confirmar]
const PREV=[
{t:"Partes pré-textuais",l:[
 ["p-capa", "Capa, dirigentes, siglas e sumário", "1–6 e 9", "Elementos pré-textuais", "PROPLADI", "ASCOM", "O Sumário traz ASCOM/PROPLADI. Quem responde e quem valida?"],
 ["p-mensagem", "Mensagem do Reitor", "7–8", "Mensagem do dirigente máximo", "ASCOM", "", ""]]},
{t:"Capítulo 1. Visão geral da organização e ambiente externo",l:[
 ["p-quem", "Quem somos", "12", "a", "PROPLADI", "", ""],
 ["p-onde", "Onde estamos", "13", "a", "PROPLADI", "", ""],
 ["p-estrutura", "Estrutura organizacional", "14", "c", "PROPLADI", "", ""],
 ["p-gov1", "Estrutura de governança", "15–16", "c", "PROPLADI", "", ""],
 ["p-dirigentes", "Dirigentes", "17–19", "c", "PROPLADI", "", "O Sumário não cita os dirigentes. A planilha de coleta indicava o Gabinete."],
 ["p-cadeia", "Cadeia de valor", "20", "d", "PROPLADI", "", ""],
 ["p-modelo", "Modelo de negócio", "21", "d", "PROPLADI", "", ""],
 ["p-politicas", "Políticas e programas de governo", "22–24", "e", "PROPLADI", "PROAD,PRENAE,PROEXT,PRPGI,CERTEC", "O Sumário traz seis setores. Sugestão: a PROPLADI responde e os outros cinco validam."],
 ["p-contratos1", "Contratos e geração de valor", "25", "f", "PROAD", "", ""],
 ["p-ouvidoria", "Relação com o ambiente externo: Ouvidoria", "26–36", "g; Cap. 3, d.10", "Ouvidoria", "PROPLADI", "A alínea g é da PROPLADI, mas os dados são da Ouvidoria."],
 ["p-ascom", "Relação com o ambiente externo: comunicação social", "37–40", "g; Cap. 3, d.10", "ASCOM", "PROPLADI", "A alínea g é da PROPLADI, mas os dados são da ASCOM."]]},
{t:"Capítulo 2. Riscos, oportunidades e perspectivas",l:[
 ["p-riscos", "Riscos, oportunidades e linhas de defesa", "42–46", "a a d", "PROPLADI", "UGI", "O Sumário traz PROPLADI/UGI. Quem responde e quem valida?"],
 ["p-integridade", "Plano de Integridade e ações da UGI", "47–48", "a a d", "UGI", "PROPLADI", "O Sumário traz PROPLADI/UGI. Quem responde e quem valida?"],
 ["p-estruturas", "Outras estruturas de integridade", "49", "a a d", "PROPLADI", "UGI", "A página cita também Ética, Auditoria, Ouvidoria, ASCOM e Corregedoria."]]},
{t:"Capítulo 3. Governança, estratégia e desempenho",l:[
 ["p-gov3", "Estrutura de governança", "51", "a", "PROPLADI", "", ""],
 ["p-metas", "Metas e indicadores", "52–53", "b", "PROPLADI", "", ""],
 ["p-medidas", "Medidas em relação aos indicadores (RAO e RAE)", "54–56", "e", "PROPLADI", "", ""],
 ["p-planej", "Planejamento, mapa e gestão da estratégia", "57–59", "b", "PROPLADI", "", ""],
 ["p-resultados", "Resultados frente aos objetivos estratégicos", "60–72", "b e c", "PROPLADI", "PROAD,PRENAE,PROEXT,PRPGI,CERTEC", "A alínea c traz seis setores. Sugestão: a PROPLADI responde e os outros cinco validam."],
 ["p-tcu", "Indicadores de gestão do TCU", "73–76", "e", "PROPLADI", "", "O Sumário cita outros acórdãos, não o 2.267 usado no relatório."],
 ["p-ensino", "Ensino e assuntos estudantis", "77–115", "d.1", "PRENAE", "", ""],
 ["p-certec", "CERTEC", "116–129", "d.1.1", "CERTEC", "", ""],
 ["p-pesquisa", "Pesquisa, pós-graduação e inovação", "130–163", "d.2", "PRPGI", "", ""],
 ["p-extensao", "Extensão e relações internacionais", "164–176", "d.3", "PROEXT", "", ""],
 ["p-orcamento", "Gestão orçamentária e financeira", "177–186", "d.4", "PROAD", "", ""],
 ["p-pessoas", "Gestão de pessoas", "187–211", "d.5", "DIGEPE", "", ""],
 ["p-licitacoes", "Licitações e contratos", "212–217", "d.6", "PROAD", "", ""],
 ["p-patrimonio", "Infraestrutura e patrimônio", "218–225", "d.7", "PROAD", "", ""],
 ["p-ti", "Gestão de TI", "226–233", "d.8", "DIGTI", "", ""],
 ["p-sustent", "Sustentabilidade ambiental", "234–235", "d.9", "PROPLADI", "", "O Sumário não diz qual setor responde. No Relatório 2025 está na parte da PROPLADI."],
 ["p-correicao", "Supervisão, controle e correição", "236–238", "f", "Corregedoria", "", ""]]},
{t:"Capítulo 4. Informações orçamentárias, financeiras e contábeis",l:[
 ["p-contabil", "Informações orçamentárias, financeiras e contábeis", "241–250", "a a f", "PROAD", "", ""]]},
{t:"Fechamento",l:[
 ["p-conclusao", "Conclusão", "251", "não consta", "PROPLADI", "", "A Conclusão não aparece no Sumário."],
 ["p-anexos", "Anexos, apêndices e links", "não consta", "Anexos, apêndices e links", "AUDINT", "", ""]]}];
const PA=['f-siafi','f-cnpj','f-cnae','f-gestao-siafi','f-gestao-nome','f-gestao-rel',UGB];
const OWN=Object.fromEntries(PREV.flatMap(c=>c.l.map(x=>[x[0],[x[4],x[5]]])));
const ITENS=[...Object.keys(F).filter(k=>k!=='f-analise'),UGB,'f-analise'],nomeI=i=>i===UGB?'Unidades gestoras (tabela inteira)':F[i].l;
const own=i=>{const c=R['resp-'+i],d=OWN[i]||(PA.includes(i)?['PROAD',COORD]:[COORD,'PROAD']);const r=c?.r||d[0];return{r,vs:(c?c.vs||'':d[1]).split(',').filter(x=>x&&x!==r)}};
