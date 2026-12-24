// Deepak sir's message board (/msgs#key): reads public.board_get(key) and shows each message with Copy / Send on WhatsApp.
// Content is put in the coach_board table by the developer; the key lives only in the link (and this browser).
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './supabase-config.js';
const main = document.getElementById('main');
let k = location.hash.slice(1);
try { if (k) localStorage.setItem('ryl.board.k', k); else k = localStorage.getItem('ryl.board.k') || ''; } catch { /* ignore */ }
async function load() {
  if (!k) { main.innerHTML = '<p class="empty">Open this page with the full link you were sent.</p>'; return; }
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/board_get`, { method: 'POST', headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_key: k }) });
    const S = await r.json();
    if (!r.ok || S === null) { main.innerHTML = '<p class="empty">This link is not valid. Please use the link you were sent.</p>'; return; }
    if (!S.length) { main.innerHTML = '<p class="empty">No messages yet.</p>'; return; }
    show(S);
  } catch { main.innerHTML = '<p class="empty">Could not load. Check the internet and refresh.</p>'; }
}
function show(S) {
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let sent={};try{sent=JSON.parse(localStorage.getItem('ryl.board.sent')||'{}')}catch(e){}
const save=()=>{try{localStorage.setItem('dsSent',JSON.stringify(sent))}catch(e){}};
const key=(s,i)=>s+':'+i;

document.getElementById('nav').innerHTML=S.length>1?S.map(s=>`<a href="#${s.id}">${esc(s.date)}</a>`).join(''):'';
main.innerHTML=S.map(s=>`<section class="sec" id="${s.id}">
 <span class="date">${esc(s.date)}</span><h2>${esc(s.title)}</h2>${s.note?`<p class="note">${esc(s.note)}</p>`:''}
 ${s.items.length>1?`<div class="prog"><i><b data-pb="${s.id}"></b></i><span data-pt="${s.id}"></span></div>`:''}
 <div class="list">${s.items.map((m,i)=>`<div class="c${sent[key(s.id,i)]?' done':''}" id="c-${s.id}-${i}">
  <div class="top"><span class="n">${s.items.length>1?(i+1)+'. ':''}${esc(m.to||'Message')}</span>${m.shown?`<span class="ph">${esc(m.shown)}</span>`:''}</div>
  <pre>${esc(m.text)}</pre>${m.warn?`<p class="warn">${esc(m.warn)}</p>`:''}
  <div class="act">${m.phone?`<a class="wa" href="https://wa.me/${m.phone}?text=${encodeURIComponent(m.text)}" target="_blank" rel="noopener" data-s="${s.id}" data-i="${i}">Send on WhatsApp</a>`:''}
   <button class="cp" data-cs="${s.id}" data-i="${i}">Copy</button>
   <button class="tk" data-ts="${s.id}" data-i="${i}">${sent[key(s.id,i)]?'✓ Sent':'Mark sent'}</button></div></div>`).join('')}</div></section>`).join('');
const upd=()=>S.forEach(s=>{const b=document.querySelector(`[data-pb="${s.id}"]`);if(!b)return;const n=s.items.filter((m,i)=>sent[key(s.id,i)]).length;b.style.width=(n/s.items.length*100)+'%';document.querySelector(`[data-pt="${s.id}"]`).textContent=n+' of '+s.items.length+' sent';});
const mark=(s,i,v)=>{sent[key(s,i)]=v;save();const c=document.getElementById(`c-${s}-${i}`);c.classList.toggle('done',v);c.querySelector('.tk').textContent=v?'✓ Sent':'Mark sent';upd();};
main.addEventListener('click',async e=>{
 const a=e.target.closest('a.wa');if(a){mark(a.dataset.s,+a.dataset.i,true);return;}
 const c=e.target.closest('[data-cs]');if(c){const m=S.find(x=>x.id===c.dataset.cs).items[+c.dataset.i];try{await navigator.clipboard.writeText(m.text);c.textContent='Copied ✓';}catch(x){const p=c.closest('.c').querySelector('pre');const sl=getSelection(),rg=document.createRange();rg.selectNodeContents(p);sl.removeAllRanges();sl.addRange(rg);c.textContent='Selected, copy it';}setTimeout(()=>c.textContent='Copy',1800);return;}
 const t=e.target.closest('[data-ts]');if(t){const k=key(t.dataset.ts,+t.dataset.i);mark(t.dataset.ts,+t.dataset.i,!sent[k]);}
});
upd();
}
load();
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h && h !== k) { k = h; try { localStorage.setItem('ryl.board.k', k); } catch { /* ignore */ } load(); } });
