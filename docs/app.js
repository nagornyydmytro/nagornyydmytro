'use strict';
const data=JSON.parse(document.querySelector('#portfolio-data').textContent);
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const asset=f=>'assets/'+encodeURIComponent(f);
const groups=[...document.querySelectorAll('[data-group]')],cards=[...document.querySelectorAll('.case-card')];
let current='all',query='',lastFocus=null,activeCase=null;
const dialog=$('#detail');
const labels={
 'eeg-signal.png':'Live signal workspace · synthetic data','eeg-experiments.png':'Experiment library · real interface','eeg-report.png':'Example report · synthetic data','eeg-demo-mode.png':'Board-free demo · real interface',
 'kerber-project-overview.png':'Project overview · fictional test projects','kerber-criteria-tasks.png':'Criteria and task checkpoints · fictional test projects','kerber-architect-approval.png':'Approval interface · fictional messages','kerber-agent-result.png':'Result interface · fictional messages','kerber-walkthrough.mp4':'Genuine development-interface walkthrough · fictional data',
 'classroom-fractions.png':'Generated fractions worksheet · fictional exercises','classroom-subpoints.png':'Generated worksheet with subpoints · fictional exercises',
 'firefly-dark.png':'Generated schedule card · fictional hourly data · dark theme','firefly-light.png':'Generated schedule card · fictional hourly data · light theme',
 'yolo-staff-week.png':'Generated weekly schedule · fictional staff and shifts','yolo-staff-personal.png':'Generated personal schedule · fictional staff and shifts',
 'kellan-series.png':'Generated energy time-series report · fictional telemetry','kellan-energy.png':'Generated energy totals · fictional telemetry'
};
function setTheme(theme){
 const selected=theme==='light'?'light':'dark';
 document.documentElement.dataset.theme=selected;
 $('#theme').textContent=selected==='dark'?'☼ Light':'☾ Dark';
 $('#theme').setAttribute('aria-label',selected==='dark'?'Switch to light theme':'Switch to dark theme');
 try{localStorage.setItem('y3k-signal-theme',selected)}catch{}
}
try{setTheme(localStorage.getItem('y3k-signal-theme')||'dark')}catch{setTheme('dark')}
$('#theme').addEventListener('click',()=>setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark'));
function closeMenu(){ $('#mobile-nav').hidden=true;$('#menu-toggle').setAttribute('aria-expanded','false') }
$('#menu-toggle').addEventListener('click',()=>{const open=$('#mobile-nav').hidden;$('#mobile-nav').hidden=!open;$('#menu-toggle').setAttribute('aria-expanded',String(open))});
$('#mobile-nav').addEventListener('click',e=>{if(e.target.closest('a'))closeMenu()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#mobile-nav').hidden)closeMenu()});
function filter(){
 let visible=0;
 for(const group of groups){
  let n=0;
  for(const card of group.querySelectorAll('.case-card')){
   const show=(current==='all'||group.dataset.group===current)&&card.dataset.search.toLocaleLowerCase().includes(query);
   card.hidden=!show;if(show){n++;visible++}
  }
  group.hidden=n===0;
  group.querySelector('[data-group-count]').textContent=String(n).padStart(2,'0')+(n===1?' project':' projects');
 }
 $('#empty').hidden=visible!==0;$('#count').textContent=visible===cards.length?visible+' projects':visible+' of '+cards.length+' projects';
 document.querySelectorAll('[data-filter]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.filter===current)));
}
function reset(){current='all';query='';$('#search').value='';filter()}
$('#filters').addEventListener('click',e=>{const b=e.target.closest('[data-filter]');if(b){current=b.dataset.filter;filter()}});
$('#search').addEventListener('input',e=>{query=e.target.value.trim().toLocaleLowerCase();filter()});
$('#reset').addEventListener('click',reset);
function tags(c){return '<div class="tags">'+c.stack.map(t=>'<span class="tag">'+esc(t)+'</span>').join('')+'</div>'}
function identity(c){const tone=data.labels[c.direction].tone;return '<div class="case-media identity detail-identity" data-tone="'+esc(tone)+'" role="img" aria-label="'+esc(c.name)+' typographic project identity, not a product screenshot"><span class="id-meta">Project identity / typography</span><span class="monogram" aria-hidden="true">'+esc(data.mono[c.id])+'</span><span class="id-name" aria-hidden="true">'+esc(c.name)+'</span></div>'}
function demo(c){
 const items=data.media[c.id]||[];
 if(!items.length)return identity(c)+'<p class="detail-note">No public product demonstration currently available. The typographic identity above is not an application interface.</p>';
 const gallery=items.map(m=>{
  const label=labels[m.file]||m.caption;
  const video=m.file.endsWith('.mp4');
  return '<figure class="'+(m.portrait?'portrait':'')+'">'+(video?'<video controls muted playsinline preload="metadata" poster="'+asset(m.poster)+'" src="'+asset(m.file)+'" aria-label="'+esc(label)+'"></video>':'<img src="'+asset(m.file)+'" alt="'+esc(label)+'" loading="eager" decoding="async">')+'<figcaption>'+esc(label)+'</figcaption></figure>'
 }).join('');
 const provenance=[...new Set(items.map(m=>m.caption))];
 return '<div class="gallery">'+gallery+'</div><details class="provenance"><summary>About these demonstrations</summary><ul>'+provenance.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></details>';
}
function openCase(id,updateHash=true,source=null){
 const c=data.cases.find(x=>x.id===id);if(!c)return;
 lastFocus=source||document.querySelector('#case-'+id+' [data-open]')||document.activeElement;
 activeCase=id;
 $('#detail-title').textContent=c.name;
 $('#detail-label').textContent=data.labels[c.direction].title+' / '+c.cardStatus;
 const flow=c.flow.map(x=>'<span class="node">'+esc(x)+'</span>').join('<span class="flow-arrow" aria-hidden="true">→</span>');
 const publicLink=c.id==='orng'?'<a class="detail-public" href="https://github.com/nagornyydmytro/ORNG-LED-CONTROL-V1">View public repository ↗</a>':'';
 $('#detail-body').innerHTML='<p class="detail-lead">'+esc(c.copy)+'</p>'+publicLink+
  '<section class="detail-section"><h3>Product demonstration</h3>'+demo(c)+'</section>'+
  '<section class="detail-section"><h3>How it works</h3><p>High-level conceptual architecture.</p><div class="flow">'+flow+'</div>'+tags(c)+'</section>'+
  '<section class="detail-section"><h3>My role</h3><p>'+esc(c.role)+'</p></section>'+
  '<section class="detail-section"><h3>Implementation & verification</h3><p class="detail-note"><strong>'+esc(c.status)+'</strong><br>'+esc(c.evidence)+'</p></section>';
 if(updateHash)history.replaceState(null,'','#case-'+id);
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
 $('#close-case').focus();
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-open]');if(b)openCase(b.dataset.open,true,b)});
$('#close-case').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
dialog.addEventListener('close',()=>{for(const v of dialog.querySelectorAll('video'))v.pause();const focus=lastFocus;activeCase=null;if(focus&&document.contains(focus))focus.focus({preventScroll:true})});
function hashCase(){
 const id=location.hash.startsWith('#case-')?location.hash.slice(6):'';
 if(data.cases.some(c=>c.id===id)){
  reset();const card=document.getElementById('case-'+id);card.scrollIntoView({block:'center',behavior:'instant'});openCase(id,false,card.querySelector('[data-open]'));
 }
}
window.addEventListener('hashchange',()=>{if(dialog.open)dialog.close();hashCase()});
filter();
if(location.hash.startsWith('#case-'))requestAnimationFrame(hashCase);

