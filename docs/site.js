const root=document.documentElement;
const langButton=document.querySelector('[data-language-toggle]');
const themeButton=document.querySelector('[data-theme-toggle]');
const moon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 14.2A9 9 0 0 1 9.8 3a9.1 9.1 0 1 0 11.2 11.2Z"/></svg>';
const sun='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.2 2.2m9.8 9.8 2.2 2.2M19.1 4.9l-2.2 2.2M7.1 16.9l-2.2 2.2"/></svg>';
const lg=()=>root.dataset.language==='ua'?'ua':'en';
const th=()=>root.dataset.theme==='dark'?'dark':'light';
function persist(){try{localStorage.setItem('y3k-language',lg());localStorage.setItem('y3k-theme',th())}catch(_){};try{const u=new URL(location.href);u.searchParams.set('lang',lg());u.searchParams.set('theme',th());history.replaceState(null,'',u)}catch(_){}}
function updateLinks(){
 for(const link of document.querySelectorAll('a[href]')){
  let h=link.getAttribute('href');
  if(!h||h.startsWith('#')||h.startsWith('http:')||h.startsWith('https:')||h.startsWith('mailto:')||link.hasAttribute('download'))continue;
  const [main,anchor]=h.split('#',2),[path,q='']=main.split('?',2);
  if(!path.endsWith('.html'))continue;
  const params=new URLSearchParams(q);params.set('lang',lg());params.set('theme',th());
  link.setAttribute('href',path+'?'+params.toString()+(anchor!==undefined?'#'+anchor:''));
 }
}
function updateMode(){
  const l=lg(),t=th(),ua=l==='ua',mode=l+'-'+t;
  root.lang=ua?'uk':'en';
  if(langButton){langButton.textContent=ua?'EN':'UA';langButton.title=ua?'English':'Українська';langButton.setAttribute('aria-label',ua?'Switch to English':'Перемкнути на українську')}
  if(themeButton){themeButton.innerHTML=t==='dark'?sun:moon;themeButton.title=t==='dark'?(ua?'Світла тема':'Light theme'):(ua?'Темна тема':'Dark theme');themeButton.setAttribute('aria-label',themeButton.title)}
  document.querySelectorAll('[data-visible-mode]').forEach(e=>e.textContent=(ua?'UA':'EN')+' · '+(t==='dark'?(ua?'Темна':'Dark'):(ua?'Світла':'Light')));
  document.querySelectorAll('[data-variant-switch]').forEach(e=>{
    if(e.dataset.active===mode)return;
    const target=e.querySelector('[data-variant-body]'),tmpl=e.querySelector('template[data-variant="'+mode+'"]');
    if(!target)return;
    target.querySelectorAll('video').forEach(v=>v.pause());
    target.replaceChildren(tmpl?tmpl.content.cloneNode(true):document.createTextNode(''));
    e.dataset.active=mode;
  });
  const swap=(el,attr,tpl)=>{const cur=el.getAttribute(attr),next=cur.slice(0,cur.indexOf('assets/')+7)+tpl.replace('{m}',mode);if(cur!==next)el.setAttribute(attr,next)};
  document.querySelectorAll('[data-v]').forEach(e=>swap(e,'src',e.dataset.v));
  document.querySelectorAll('[data-lv]').forEach(e=>swap(e,'data-lightbox',e.dataset.lv));
  if(query){query.placeholder=ua?'Пошук проєктів':'Search products';query.setAttribute('aria-label',query.placeholder)}
  applyFilter();updateLinks();
}
const cards=[...document.querySelectorAll('.catalog-grid [data-product-card]')],query=document.querySelector('[data-search]'),filters=[...document.querySelectorAll('[data-filter]')];
let category='all';
function applyFilter(){
 const q=(query?.value||'').toLowerCase().trim();let n=0;
 for(const card of cards){let yes=(category==='all'||card.dataset.category===category)&&(!q||card.dataset.searchText.toLowerCase().includes(q));card.hidden=!yes;if(yes)n++}
 const count=document.querySelector('[data-result-count]');
 if(count){let word=lg()==='ua'?(n===1?'проєкт':n>=2&&n<=4?'проєкти':'проєктів'):(n===1?'product':'products');count.textContent=n+' '+word}
 const empty=document.querySelector('[data-empty]');if(empty)empty.hidden=n>0;
 filters.forEach(f=>f.setAttribute('aria-pressed',String(f.dataset.filter===category)));
}
try{const ini=new URL(location.href).searchParams.get('category');if(filters.some(f=>f.dataset.filter===ini))category=ini}catch(_){}
filters.forEach(f=>f.addEventListener('click',()=>{category=f.dataset.filter;applyFilter();try{const u=new URL(location.href);category==='all'?u.searchParams.delete('category'):u.searchParams.set('category',category);history.replaceState(null,'',u)}catch(_){}}));
query?.addEventListener('input',applyFilter);
langButton?.addEventListener('click',()=>{root.dataset.language=lg()==='en'?'ua':'en';persist();updateMode()});
themeButton?.addEventListener('click',()=>{root.dataset.theme=th()==='light'?'dark':'light';persist();updateMode()});
const dialog=document.querySelector('.lightbox');
let lightboxTrigger=null;
document.addEventListener('click',e=>{const b=e.target.closest('[data-lightbox]');if(!b||!dialog)return;lightboxTrigger=b;const img=dialog.querySelector('img');img.src=b.dataset.lightbox;img.alt=b.getAttribute('aria-label')||'';dialog.showModal()});
dialog?.querySelector('[data-close-lightbox]')?.addEventListener('click',()=>dialog.close());
dialog?.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
dialog?.addEventListener('close',()=>{dialog.querySelector('img').removeAttribute('src');if(lightboxTrigger?.isConnected)lightboxTrigger.focus({preventScroll:true});lightboxTrigger=null});
updateMode();

(()=>{const box=document.querySelector('.views');if(!box)return;
 const live=location.hostname.endsWith('github.io');
 let seen=false;try{seen=sessionStorage.getItem('y3k-view')==='1'}catch(_){}
 fetch('https://abacus.jasoncameron.dev/'+(live&&!seen?'hit':'get')+'/pf-9d41c7e2/views',{referrerPolicy:'no-referrer'})
  .then(r=>r.ok?r.json():Promise.reject())
  .then(d=>{box.querySelector('b').textContent=Number(d.value).toLocaleString('uk-UA');box.hidden=false;
   if(live)try{sessionStorage.setItem('y3k-view','1')}catch(_){}})
  .catch(()=>{});
})();
