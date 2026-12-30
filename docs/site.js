const root = document.documentElement;
const theme = document.querySelector('[data-theme-toggle]');
function savedTheme() { try { return localStorage.getItem('y3k-theme') } catch (_) { return null } }
function drawTheme() {
 const dark = root.dataset.theme === 'dark';
 if(theme){theme.setAttribute('aria-label', dark?'Switch to light theme':'Switch to dark theme');
 theme.setAttribute('title', dark?'Light theme':'Dark theme');
 theme.innerHTML = dark ? '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.2 2.2m9.8 9.8 2.2 2.2M19.1 4.9l-2.2 2.2M7.1 16.9l-2.2 2.2"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 14.2A9 9 0 0 1 9.8 3a9.1 9.1 0 1 0 11.2 11.2Z"/></svg>';}
}
if(!root.dataset.theme) root.dataset.theme = savedTheme() || (matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');
drawTheme();
theme?.addEventListener('click', () => {root.dataset.theme = root.dataset.theme==='dark'?'light':'dark';try{localStorage.setItem('y3k-theme',root.dataset.theme)}catch(_){} drawTheme()});
const cards = [...document.querySelectorAll('[data-product-card]')];
const query = document.querySelector('[data-search]');
const filters = [...document.querySelectorAll('[data-filter]')];
let category = 'all';
function applyFilter() {
 const q = (query?.value || '').toLowerCase().trim();
 let count = 0;
 for(const card of cards){
  const visible = (category === 'all' || card.dataset.category === category) && (!q || card.dataset.searchText.toLowerCase().includes(q));
  card.hidden = !visible;
  if(visible) count++;
 }
 const n = document.querySelector('[data-result-count]');
 if(n)n.textContent = count+' '+(count===1?'product':'products');
 const empty = document.querySelector('[data-empty]');
 if(empty)empty.hidden = count!==0;
 for(const f of filters) f.setAttribute('aria-pressed', String(f.dataset.filter===category));
}
for(const f of filters) f.addEventListener('click',()=>{category=f.dataset.filter;applyFilter(); if(history.replaceState){const u=new URL(location.href); if(category==='all')u.searchParams.delete('category');else u.searchParams.set('category',category);try{history.replaceState(null,'',u)}catch(_){}}});
query?.addEventListener('input',applyFilter);
if(cards.length){const initial = new URL(location.href).searchParams.get('category');if(initial&&filters.some(f=>f.dataset.filter===initial))category=initial;applyFilter()}
