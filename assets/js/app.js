const ARTICLES_PATH = '/articles.json';
const STORAGE_KEY = 'trencraft_quote_v1';
let articles = [];
let quote = loadQuote();

function $(sel){return document.querySelector(sel)}
function $all(sel){return Array.from(document.querySelectorAll(sel))}

// Map article id -> Unsplash image query (uses source.unsplash to provide royalty-free images)
function getImageForArticle(id){
  // Use the id as a signature so each article gets a consistent image from Unsplash's random endpoint
  const sig = encodeURIComponent(id);
  return `https://source.unsplash.com/480x300/?train&sig=${sig}`;
}

function loadArticles(){
  fetch(ARTICLES_PATH).then(r=>r.json()).then(data=>{articles=data;renderArticles();}).catch(err=>{console.error('Failed to load articles',err);document.getElementById('articles-list').innerText='Failed to load articles.'});
}

function renderArticles(){
  const container = document.getElementById('articles-list');
  container.innerHTML='';
  articles.forEach(a=>{
    const card = document.createElement('div');card.className='card';
    const img = document.createElement('img');img.alt = `${a.name} image`;img.src = getImageForArticle(a.id);
    card.appendChild(img);
    const title = document.createElement('h3');title.textContent=a.name;card.appendChild(title);
    const desc = document.createElement('p');desc.textContent=a.description||'';card.appendChild(desc);
    const controls = document.createElement('div');controls.className='controls';
    const price = document.createElement('input');price.type='number';price.min='0';price.step='0.01';price.placeholder='Price';
    const btn = document.createElement('button');btn.textContent='Add to quote';
    btn.onclick = ()=>{
      const p = parseFloat(price.value);if(isNaN(p)){alert('Enter a valid price');return}
      addToQuote({id:a.id,name:a.name,price:p});price.value='';
    };
    controls.appendChild(price);controls.appendChild(btn);card.appendChild(controls);
    container.appendChild(card);
  });
}

function renderQuote(){
  const container = document.getElementById('quote-items');container.innerHTML='';
  quote.items.forEach((it,idx)=>{
    const row = document.createElement('div');row.className='quote-item';
    const left = document.createElement('div');
    left.innerHTML=`<strong>${it.name}</strong><br><small>${it.id}</small>`;
    const right = document.createElement('div');
    right.innerHTML=`<input type="number" value="${it.price.toFixed(2)}" step="0.01" data-idx="${idx}" class="qi-price"> <button data-idx="${idx}" class="qi-remove">Remove</button>`;
    row.appendChild(left);row.appendChild(right);container.appendChild(row);
  });
  $all('.qi-remove').forEach(b=>b.addEventListener('click',e=>{removeQuoteItem(parseInt(e.target.dataset.idx));}));
  $all('.qi-price').forEach(inp=>inp.addEventListener('change',e=>{updatePrice(parseInt(e.target.dataset.idx),parseFloat(e.target.value));}));
  updateTotal();
}

function addToQuote(item){quote.items.push(item);saveQuote();renderQuote();}
function removeQuoteItem(idx){quote.items.splice(idx,1);saveQuote();renderQuote();}
function updatePrice(idx,price){if(isNaN(price)||price<0) return;quote.items[idx].price=price;saveQuote();renderQuote();}
function updateTotal(){const total=quote.items.reduce((s,it)=>s+it.price,0);document.getElementById('quote-total').textContent=total.toFixed(2);} 

function saveQuote(){localStorage.setItem(STORAGE_KEY,JSON.stringify(quote));}
function loadQuote(){const raw=localStorage.getItem(STORAGE_KEY);if(!raw) return {items:[]};try{return JSON.parse(raw)}catch(e){return {items:[]}}}

function clearQuote(){if(!confirm('Clear quote?')) return;quote={items:[]};saveQuote();renderQuote();}

function exportQuote(){const data = JSON.stringify(quote,null,2);const blob=new Blob([data],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='trencraft-quote.json';a.click();URL.revokeObjectURL(url);}

function printQuote(){const w=window.open('','_blank');
  const rows = quote.items.map(i=>`<tr><td>${escapeHtml(i.name)}</td><td>${escapeHtml(i.id)}</td><td style="text-align:right">${i.price.toFixed(2)}</td></tr>`).join('');
  const total = quote.items.reduce((s,it)=>s+it.price,0).toFixed(2);
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>RBRC Quote</title><style>body{font-family:system-ui;padding:20px}table{width:100%;border-collapse:collapse}td,th{padding:6px;border-bottom:1px solid #ddd}</style></head><body><h1>RBRC — Trencraft Quote</h1><table><thead><tr><th>Item</th><th>ID</th><th style="text-align:right">Price</th></tr></thead><tbody>${rows}</tbody><tfoot><tr><td></td><td style="text-align:right"><strong>Total</strong></td><td style="text-align:right"><strong>${total}</strong></td></tr></tfoot></table></body></html>`;
  w.document.write(html);w.document.close();w.focus();}

function escapeHtml(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}

function init(){document.getElementById('export-quote').addEventListener('click',exportQuote);document.getElementById('print-quote').addEventListener('click',printQuote);document.getElementById('clear-quote').addEventListener('click',clearQuote);renderQuote();loadArticles();}

init();
