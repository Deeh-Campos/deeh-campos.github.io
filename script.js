const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)'),MOB=matchMedia('(max-width:760px)');
const lb=$('#lb'),pop=$('#pop');
function zoom(src,alt){const i=$('#lbimg');i.src=src;i.alt=alt||'';lb.showModal()}
[lb,pop].forEach(d=>{$('.x',d).onclick=()=>d.close();d.addEventListener('click',e=>{const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()})});
pop.addEventListener('close',()=>{$$('video',pop).forEach(v=>v.pause());$('#popc').innerHTML=''});

/* pager (revista e sketchbook) */
function pager(root,getViews,render,label){
  let views=typeof getViews==='function'?getViews():getViews,i=0;const st=$('.stage',root),ct=$('.count',root);
  function go(n,dir=1,first){
    n=Math.max(0,Math.min(views.length-1,n));if(!first&&n===i)return;
    const old=st.firstElementChild,nu=render(views[n]);i=n;nu.classList.add('leaf');
    if(old&&!RM.matches){old.classList.add(dir>0?'out-l':'out-r');nu.classList.add(dir>0?'in-r':'in-l');st.append(nu);setTimeout(()=>old.remove(),560)}else st.replaceChildren(nu);
    ct.textContent=label(views,n);
  }
  $$('[data-d]',root).forEach(b=>b.onclick=()=>go(i+ +b.dataset.d,+b.dataset.d));
  st.onkeydown=e=>{if(e.key==='ArrowRight')go(i+1,1);if(e.key==='ArrowLeft')go(i-1,-1)};
  let x0=null;st.onpointerdown=e=>x0=e.clientX;st.onpointerup=e=>{if(x0!==null&&Math.abs(e.clientX-x0)>50)go(i+(e.clientX<x0?1:-1),e.clientX<x0?1:-1);x0=null};
  go(0,1,true);return{reset(v){views=v;go(0,1,true)},go};
}
const mk=(src,alt)=>{const e=document.createElement('img');e.src=src;e.alt=alt;e.loading='lazy';e.onclick=()=>zoom(src,alt);return e};
const blank=()=>{const d=document.createElement('div');d.className='blank';d.style.aspectRatio='1191/1684';return d};

/* Livro com virada de página 3D (revista e sketchbook) */
function fb(root,getV,face,label){
  let V=typeof getV==='function'?getV():getV,i=0,busy=0;const st=$('.stage',root),ct=$('.count',root);
  const nd=it=>{const f=document.createElement('div');f.className='face';if(it!=null)f.append(face(it));return f};
  const sp=v=>{const s=document.createElement('div');s.className='spr'+(v.length===1?' one':'');v.forEach(it=>s.append(nd(it)));return s};
  function go(n,first){
    n=Math.max(0,Math.min(V.length-1,n));if(busy||(!first&&n===i))return;
    const o=V[i],w=V[n];
    if(first||RM.matches){i=n;st.replaceChildren(sp(w));ct.textContent=label(V,i);return}
    const fw=n>i,one=w.length===1,base=document.createElement('div'),fl=document.createElement('div'),f=document.createElement('div'),b=document.createElement('div');
    base.className='spr'+(one?' one':'');fl.className='fl '+(one?'one ':'')+(fw?'r':'l');f.className='f';b.className='b';
    if(one){base.append(nd(w[0]));f.append(nd(o[0]))}
    else if(fw){base.append(nd(o[0]),nd(w[1]));f.append(nd(o[1]));b.append(nd(w[0]))}
    else{base.append(nd(w[0]),nd(o[1]));f.append(nd(o[0]));b.append(nd(w[1]))}
    fl.append(f,b);base.append(fl);st.replaceChildren(base);busy=1;
    requestAnimationFrame(()=>requestAnimationFrame(()=>fl.classList.add('go')));
    setTimeout(()=>{i=n;st.replaceChildren(sp(w));ct.textContent=label(V,i);busy=0},950);
  }
  $$('[data-d]',root).forEach(b=>b.onclick=()=>go(i+ +b.dataset.d));
  st.onkeydown=e=>{if(e.key==='ArrowRight')go(i+1);if(e.key==='ArrowLeft')go(i-1)};
  let x0=null;st.onpointerdown=e=>x0=e.clientX;st.onpointerup=e=>{if(x0!==null&&Math.abs(e.clientX-x0)>50)go(i+(e.clientX<x0?1:-1));x0=null};
  go(0,true);return{go,reset(v){V=v;i=0;busy=0;go(0,true)}};
}
const N=48,pg=n=>`img/encruza/p${String(n).padStart(2,'0')}.jpg`;
const mv=()=>MOB.matches?Array.from({length:N},(_,k)=>[k]):[[null,0],...Array.from({length:23},(_,k)=>[2*k+1,2*k+2]),[47,null]];
const book=fb($('#book'),mv,n=>mk(pg(n),n===0?'Capa da revista ENCRUZA':`Revista ENCRUZA, página ${n+1}`),(vs,n)=>MOB.matches?`${n+1} / ${N}`:`Página ${vs[n].filter(x=>x!==null).map(x=>x+1).join('–')} / ${N}`);
MOB.addEventListener('change',()=>book.reset(mv()));
$$('.pgl').forEach(b=>b.onclick=()=>{const p=+b.dataset.pg;book.go(MOB.matches?p-1:(p<2?0:Math.floor(p/2)));$('#book').scrollIntoView({behavior:RM.matches?'auto':'smooth',block:'center'})});

/* Sketchbook */
const SK=[['d06','Retrato em preto e branco','Caneta e grafite',0],['d07','Retrato em vermelho','Lápis de cor e caneta, a partir do desenho anterior',0],['d05','Garota com flechas','Caneta e grafite',0],['d09','Caveiras','Tinta preta',0],['d01','Corvo','Nanquim e pincel, técnica de aguada',1],['d03','Bode','Caneta e hachuras',1],['d02','Olho','Lápis de cor, estudo de realismo',2],['d08','Estudo de figura humana','Grafite',2],['d04','Pontos de fuga','Grafite, desenho de aula',2],['d10','Rascunho do avatar','Grafite, planejamento do personalizador do Kolaí',3]];
const TB=[['retratos',0],['nanquim',4],['estudos',6],['processo',9]];
const fig=k=>{const[f,t,c]=SK[k],e=document.createElement('figure');e.className='fg';e.innerHTML=`<i class="tp"></i><img src="img/desenhos/${f}.jpg" alt="${t}: ${c}">`;$('img',e).onclick=ev=>zoom(ev.target.src,ev.target.alt);return e};
const txt=k=>{const[f,t,c]=SK[k],e=document.createElement('div');e.className='nt';e.innerHTML=`<span class="no">${String(k+1).padStart(2,'0')}</span><h3>${t}</h3><p class="tech">${c}</p><p class="stkr" aria-hidden="true">✦ ✶ ✦</p><p class="idx"><b>neste caderno</b>${TB.map(([n],q)=>`<span>0${q+1} ${n}</span>`).join('')}</p>`;return e};
const nbv=()=>MOB.matches?SK.map((_,k)=>['c'+k]):SK.map((_,k)=>['i'+k,'t'+k]);
const nb=fb($('#nb'),nbv,it=>{const k=+it.slice(1);if(it[0]==='i')return fig(k);if(it[0]==='t')return txt(k);const w=document.createElement('div');w.className='cc';w.append(fig(k),txt(k));return w},(vs,n)=>{$$('#tabs button').forEach((b,k)=>b.classList.toggle('on',n>=TB[k][1]&&(k===TB.length-1||n<TB[k+1][1])));return `${n+1} / ${vs.length}`});
MOB.addEventListener('change',()=>nb.reset(nbv()));
$('#tabs').innerHTML=TB.map(([n,i])=>`<button data-i="${i}">${n}</button>`).join('');$$('#tabs button').forEach(b=>b.onclick=()=>nb.go(+b.dataset.i));
$('#opennb').onclick=()=>$('#nb').showModal();$('#closenb').onclick=()=>$('#nb').close();$('#nb').addEventListener('click',e=>{if(e.target.id==='nb')$('#nb').close()});

/* Projetos (pop-ups) */
const I=(d,ns,alt,cap)=>ns.map((n,k)=>[`img/${d}/${n}.jpg`,`${alt} ${k+1}`,cap]);
const PR={
kolai:{t:'KOLAÍ',tag:'Design digital · Web · UX/UI · Projeto em grupo (6 pessoas)',
 d:'<p>Plataforma web para artistas periféricos divulgarem seus trabalhos e se conectarem em novos projetos, desenvolvida por estudantes de Produção Multimídia.</p><p><b>Minha participação:</b> programei em HTML e CSS a página “Konheça a tropa”, com apoio de Figma, VS Code e IA; desenhei todas as peças do personalizador de avatar (do papel ao Illustrator, com acabamento no Photoshop e pixelização); e atuei na estratégia e na gestão do Instagram do projeto.</p>',
 links:[['VER SITE','http://kolai.pagina-oficial.com/'],['Instagram do Kolaí','https://www.instagram.com/kolai_senac/'],['Reel do avatar','https://www.instagram.com/reel/DfzzOQMRmYO/']],
 g:[['img/kolai/tropa.jpg','Página Konheça a tropa do Kolaí','Página “Konheça a tropa”'],['img/desenhos/d10.jpg','Rascunho em papel do personalizador de avatar','Rascunho do avatar'],...I('kolai',['av1','av2','av3','av4','av5','av6'],'Personalizador de avatar, tela','Personalizador'),...I('kolai',['car1','car2','car3','car4','car5','car6'],'Carrossel do Instagram, slide','Carrossel (estratégia e direção minha; fotos @portfonts)'),['img/kolai/evento.jpg','Foto do lançamento do Kolaí no Senac, com a mesa de divulgação','Lançamento no Senac']]},
comida:{t:'Comida de Santo',tag:'Fotografia · Projeto acadêmico em grupo',
 d:'<p>Projeto que uniu os cursos de Fotografia e Gastronomia. Depois de uma aula sobre orixás e religiões de matriz africana no Brasil, cada grupo escolheu um orixá (o nosso foi Iemanjá) e fotografou o prato em estúdio, criando cenário, composição e iluminação.</p><p><b>Minha participação:</b> fotografia com câmera profissional, em grupo. A imagem vista de cima, com o espelho, é de minha autoria; as demais são do grupo.</p>',
 links:[],g:[['img/comida/c1.jpg','Vista de cima do pudim de coco, com espelho, conchas e tecido azul','Foto de minha autoria'],['img/comida/c5.jpg','Débora fotografando a mesa de Iemanjá no estúdio','Bastidores: eu fotografando'],['img/comida/c3.jpg','Prato de Iemanjá com prato de mandala azul e velas','Foto do grupo'],['img/comida/c4.jpg','Mesa de Iemanjá em tons de turquesa','Foto do grupo'],['img/comida/c2.jpg','Pudim de coco, taças e conchas à luz quente','Foto do grupo']]},
transito:{t:'Em Trânsito',tag:'Audiovisual · Poesia e narrativa sonora',v:['videos/em-transito.mp4','videos/em-transito.jpg'],
 d:'<p>Curta-metragem autoral produzido por alunos de Produção Multimídia. Acompanha uma jovem em meio à rotina acelerada da cidade, enquanto memórias, sons e sentimentos revelam o contraste entre quem somos, quem já fomos e quem nos tornamos.</p><p><b>Minha participação:</b> poeta (escrevi e narrei o poema) e filmagem de alguns takes. Poema e voz: Débora Campos.</p>',
 links:[['Ver no Instagram','https://www.instagram.com/reel/DZJIEyDNaWD/']],g:[]},
mcluhan:{t:'Marshall McLuhan',tag:'Audiovisual · Roteiro · Atuação · Edição',v:['videos/mcluhan.mp4','videos/mcluhan.jpg'],
 d:'<p>Vídeo curto e bem-humorado que explica Marshall McLuhan. Parte de uma briga de WhatsApp para mostrar que o jeito de falar muda tudo e apresenta dois conceitos: “o meio é a mensagem” e “os meios são extensões da gente”.</p><p><b>Minha participação:</b> roteiro (com uma colega), atuação e edição completa, com motion e efeitos no CapCut, em estética de TikTok.</p>',
 links:[['Ver no TikTok','https://vt.tiktok.com/ZSsh3AC5D/']],g:[]}};
function openPop(k){
  const p=PR[k];if(!p)return;const c=$('#popc');
  c.innerHTML=`<div class="bar"><i></i><i></i><i></i><span>${p.t}.exe</span></div><h2>${p.t}</h2><p class="hint">${p.tag}</p>${(TL[k]||[]).length?'<div class="ti">'+TL[k].map(ico).join('')+'</div>':''}`+(p.v?`<video controls playsinline preload="metadata" poster="${p.v[1]}" src="${p.v[0]}" style="max-width:${p.v[0].includes('mcl')?'360px':'100%'};display:block;margin:auto"></video>`:'')+p.d+(p.vid?`<video class="loop" src="${p.vid}" autoplay loop muted playsinline preload="auto" aria-label="Gravação de tela navegando pelo site do Kolaí" onerror="this.remove()"></video>`:'')+
   (p.g.length?'<div class="g'+(p.cols?' g'+p.cols:'')+'">'+p.g.map(([s,a,cp])=>`<figure><img src="${s}" alt="${a}" loading="lazy" data-z="${s}"><figcaption>${cp}</figcaption></figure>`).join('')+'</div>':'')+
   p.links.map(([t,u])=>`<a class="btn" href="${u}"${u[0]==='#'?'':' target="_blank" rel="noopener"'}>${t}</a>`).join('');
  $$('[data-z]',c).forEach(i=>i.onclick=()=>zoom(i.dataset.z,i.alt));$$('a[href^="#"]',c).forEach(a=>a.onclick=()=>pop.close());pop.showModal();
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-pop]');if(b)openPop(b.dataset.pop)});

/* Habilidades e ferramentas (destaque = aparece em projeto; sem níveis) */
const SKL=[['Design e criação visual',[['Design gráfico'],['Comunicação visual'],['Identidade visual e branding'],['Direção de arte'],['Composição visual','encruza'],['Teoria das cores'],['Tipografia'],['Diagramação'],['Design editorial','encruza'],['Criação de materiais gráficos']]],
['Design digital',[['Design de interfaces (UI)','kolai'],['Noções de experiência do usuário (UX)'],['Prototipação'],['Organização de layouts digitais'],['Design para web','kolai'],['Criação de peças para redes sociais'],['Desenvolvimento de apresentações visuais']]],
['Produção editorial e conteúdo',[['Organização e hierarquia de informações'],['Desenvolvimento de projetos gráficos'],['Editoração e diagramação'],['Criação de publicações','encruza'],['Comunicação institucional'],['Planejamento visual de conteúdo','kolai']]],
['Audiovisual e multimídia',[['Edição de vídeo','mcluhan'],['Produção audiovisual','transito'],['Motion design','mcluhan'],['Animação gráfica'],['Criação de conteúdo digital','mcluhan'],['Narrativa visual']]],
['Competências pessoais e profissionais',[['Criatividade'],['Pensamento visual'],['Organização'],['Atenção aos detalhes'],['Senso estético'],['Pesquisa e referências visuais'],['Resolução de problemas'],['Trabalho em equipe','kolai'],['Adaptabilidade'],['Comunicação']]]];
$('#skills').innerHTML=SKL.map(([g,l])=>`<div class="grp"><b>${g}</b>${l.map(([n,p])=>p?(p==='encruza'?`<a class="chip" style="background:var(--a);font-weight:700;text-decoration:none;color:inherit" href="#encruza">${n}</a>`:`<button class="chip" data-pop="${p}">${n}</button>`):`<span class="chip">${n}</span>`).join('')}</div>`).join('');
$('#tools').innerHTML=[['Design e imagem',[['Adobe Photoshop','Encruza e avatares do Kolaí'],['Adobe Illustrator','Avatares do Kolaí'],['Canva']]],['Interface e web',[['Figma','Kolaí'],['VS Code','Kolaí']]],['Vídeo e motion',[['Adobe Premiere Pro','Aprendido no curso'],['Adobe After Effects','Aprendido no curso'],['CapCut','Vídeo do McLuhan']]]].map(([g,l])=>`<div class="tl"><b>${g}</b>${l.map(([n,u])=>`<div>${n}${u?`<small>${u}</small>`:''}</div>`).join('')}</div>`).join('');

/* hero: leve resposta ao mouse */
const ph=$('#ph');if(!RM.matches)document.addEventListener('pointermove',e=>{ph.style.setProperty('--ry',((e.clientX/innerWidth-.5)*10)+'deg');ph.style.setProperty('--rx',((.5-e.clientY/innerHeight)*8)+'deg')});

/* logo: se existir img/logo.png, ela substitui o título */
const lg=new Image();lg.alt='Débora Campos';lg.onload=()=>$('#logo').replaceChildren(lg);lg.src='img/logo.png';
/* estrelas de 4 e 8 pontas que piscam e se movem */
(()=>{const cv=$('#stars'),cx=cv.getContext('2d');let W,H,S=[];const col=['#CDB6F2','#ffffff','#E7B67A','#9b72d9'];
const rs=()=>{W=cv.width=innerWidth;H=cv.height=innerHeight;S=Array.from({length:Math.round(W*H/16000)},()=>({x:Math.random()*W,y:Math.random()*H,r:3+Math.random()*9,p:Math.random()<.4?8:4,a:Math.random()*6.3,s:.5+Math.random()*1.5,vx:(Math.random()-.5)*.15,vy:-.05-Math.random()*.2,c:col[Math.random()*4|0]}))};
const star=(x,y,r,n)=>{cx.beginPath();for(let i=0;i<n*2;i++){const a=Math.PI*i/n,q=i%2?r*.22:r;cx.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}cx.closePath();cx.fill()};
function draw(t){cx.clearRect(0,0,W,H);for(const o of S){if(!RM.matches){o.x+=o.vx;o.y+=o.vy;if(o.y<-20)o.y=H+20;if(o.x<-20)o.x=W+20;if(o.x>W+20)o.x=-20}cx.globalAlpha=.25+.75*Math.abs(Math.sin(t/1000*o.s+o.a));cx.fillStyle=o.c;star(o.x,o.y,o.r,o.p/ (o.p===8?2:1)*(o.p===8?1:1)===4?4:o.p>4?8:4);if(o.p===8){cx.save();cx.translate(o.x,o.y);cx.rotate(Math.PI/4);cx.translate(-o.x,-o.y);star(o.x,o.y,o.r,4);cx.restore()}}cx.globalAlpha=1;if(!RM.matches)requestAnimationFrame(draw)}
addEventListener('resize',rs);rs();requestAnimationFrame(draw)})();

/* ajustes v4: projetos, ícones das ferramentas, faixas infinitas */
PR.kolai.d='<p>Plataforma web para artistas periféricos divulgarem seus trabalhos e se conectarem em novos projetos, desenvolvida por estudantes de Produção Multimídia.</p><p><b>Minha participação:</b> programei em HTML e CSS a página “Konheça a tropa”, com apoio de Figma, VS Code e IA; desenhei todas as peças do personalizador de avatar (do papel ao Illustrator, com acabamento no Photoshop e pixelização); e cuidei do Instagram do projeto, com foco em estratégia e engajamento: definia a direção das ideias e fazia as postagens.</p><p>Abaixo, uma gravação de tela navegando pelo site e, mais embaixo, fotos do lançamento no Senac (24/11/2026).</p>';
PR.kolai.vid='videos/kolai-site.mp4';
PR.kolai.cols=4;
PR.kolai.g=[...[1,2,3,4,5,6,7].map(n=>[`img/kolai/l${n}.jpg`,`Foto do lançamento do Kolaí no Senac, ${n}`,'Lançamento no Senac, 24/11/2026']),['img/desenhos/d10.jpg','Rascunho em papel do personalizador de avatar','Rascunho do avatar']];
PR.kolai.links=[['VER SITE','http://kolai.pagina-oficial.com/'],['Instagram do Kolaí','https://www.instagram.com/kolai_senac/'],['Reel do avatar','https://www.instagram.com/reel/DfzzOQMRmYO/']];
PR.comida.g=[['img/comida/c1.jpg','Vista de cima do pudim de coco, com espelho, conchas e tecido azul','Foto de minha autoria'],['img/comida/c5.jpg','Débora fotografando a mesa de Iemanjá no estúdio','Bastidores: eu fotografando'],['img/comida/c3.jpg','Prato de Iemanjá com prato de mandala azul e velas','Foto do grupo'],['img/comida/c6.jpg','Imagem de Iemanjá ao lado do prato de mandala e do pudim de coco com flores','Foto do grupo'],['img/comida/c7.jpg','Imagem de Iemanjá com velas, taças e pudim de coco com flores','Foto do grupo'],['img/comida/c2.jpg','Pudim de coco sobre tábua com conchas, coco e taças, sobre tecido azul','Foto do grupo']];
PR.encruza={t:'ENCRUZA — fotos',tag:'Fotografia · Projeto acadêmico em grupo',d:'<p>Fotografias e bastidores que fiz para a revista ENCRUZA. A revista completa pode ser folheada na seção acima.</p>',links:[['Folhear a revista','#encruza']],g:[['img/encruza/bastidor.jpg','Débora fotografando na rua para a revista Encruza','Bastidores: eu fotografando'],...['f1','f2','f3','f4'].map((n,q)=>[`img/encruza/${n}.jpg`,`Foto autoral para a revista Encruza ${q+1}`,'Foto autoral'])]};
const TL={kolai:['fg','vs','ai','ps'],mcluhan:['cc'],encruza:['ps']};
const IC={ps:['Ps','#001E36','#31A8FF','Photoshop'],ai:['Ai','#330000','#FF9A00','Illustrator'],pr:['Pr','#00005B','#9999FF','Premiere Pro'],ae:['Ae','#00005B','#9999FF','After Effects'],vs:['‹›','#007ACC','#fff','VS Code'],cc:['✂','#000','#fff','CapCut'],cv:['C','#7D2AE8','#fff','Canva']};
const FG='<svg class="ic2" viewBox="0 0 38 57" role="img" aria-label="Figma"><path fill="#1ABCFE" d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z"/><path fill="#0ACF83" d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z"/><path fill="#FF7262" d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19z"/><path fill="#F24E1E" d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z"/><path fill="#A259FF" d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z"/></svg>';
function ico(k){const c=IC[k];return k==='fg'?FG:`<span class="ic" style="--bg:${c[1]};--fg:${c[2]}" role="img" aria-label="${c[3]}" title="${c[3]}">${c[0]}</span>`}
$$('.ti[data-t]').forEach(e=>e.innerHTML=e.dataset.t.split(',').map(ico).join(''));
$('#tools').innerHTML=[['Design e imagem',[['Adobe Photoshop','Encruza e avatares do Kolaí','ps'],['Adobe Illustrator','Avatares do Kolaí','ai'],['Canva','','cv']]],['Interface e web',[['Figma','Kolaí','fg'],['VS Code','Kolaí','vs']]],['Vídeo e motion',[['Adobe Premiere Pro','Aprendido no curso','pr'],['Adobe After Effects','Aprendido no curso','ae'],['CapCut','Vídeo do McLuhan','cc']]]].map(([g,l])=>`<div class="tl"><b>${g}</b>${l.map(([n,u,k])=>`<div class="tr">${ico(k)}<span>${n}${u?`<small>${u}</small>`:''}</span></div>`).join('')}</div>`).join('');
$$('.band div').forEach(d=>{const u=d.textContent.trim()+'   ';d.textContent=u;let n=1;while(d.scrollWidth<innerWidth*1.3&&n<40){d.textContent+=u;n++}const t=d.textContent;d.textContent=t+t});
