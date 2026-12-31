const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
$('#today').textContent = new Intl.DateTimeFormat('ar-IQ',{weekday:'long',day:'numeric',month:'long'}).format(new Date());
$('#year').textContent = new Date().getFullYear();

$('#menuToggle').addEventListener('click',()=>$('#mainNav').classList.toggle('open'));
$$('#mainNav a').forEach(a=>a.addEventListener('click',()=>$('#mainNav').classList.remove('open')));

$('#filters').addEventListener('click',e=>{
  const btn=e.target.closest('[data-filter]'); if(!btn)return;
  $$('.filter').forEach(b=>b.classList.toggle('active',b===btn));
  let visible=0;
  $$('.poem-card').forEach(card=>{
    const show=btn.dataset.filter==='الكل'||card.dataset.category===btn.dataset.filter;
    card.hidden=!show; if(show)visible++;
  });
  $('#emptyState').hidden=visible!==0;
});

$$('.save-btn').forEach(btn=>btn.addEventListener('click',()=>{
  btn.classList.toggle('saved'); btn.textContent=btn.classList.contains('saved')?'♥':'♡';
  btn.setAttribute('aria-label',btn.classList.contains('saved')?'إزالة من المفضلة':'حفظ القصيدة');
}));

const STORAGE_KEY='diwan_arab_user_poems_v1';
function getSaved(){try{return JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]')}catch{return []}}
function setSaved(items){localStorage.setItem(STORAGE_KEY,JSON.stringify(items))}
function renderSaved(){
  const list=$('#savedList'), items=getSaved(); list.innerHTML='';
  if(!items.length){list.innerHTML='<p class="muted">لم تحفظ أي قصيدة بعد.</p>';return}
  items.forEach(item=>{
    const el=document.createElement('article');el.className='saved-item';
    const h=document.createElement('h3');h.textContent=item.title;
    const small=document.createElement('small');small.textContent='بقلم '+item.name;
    const p=document.createElement('p');p.textContent=item.text;
    const del=document.createElement('button');del.className='delete-saved';del.textContent='حذف القصيدة';
    del.addEventListener('click',()=>{setSaved(getSaved().filter(x=>x.id!==item.id));renderSaved()});
    el.append(h,small,p,del);list.append(el);
  });
}
$('#poemForm').addEventListener('submit',e=>{
  e.preventDefault();
  const name=$('#writerName').value.trim(),title=$('#poemTitle').value.trim(),text=$('#poemText').value.trim();
  if(!name||!title||!text)return;
  const items=getSaved();items.unshift({id:Date.now(),name,title,text});setSaved(items);
  $('#poemForm').reset();$('#formMessage').textContent='تم حفظ قصيدتك على هذا الجهاز.';
  renderSaved();$('#myPoems').scrollIntoView({behavior:'smooth',block:'start'});
});
renderSaved();

const dialog=$('#searchDialog');
$('#openSearch').addEventListener('click',()=>{dialog.showModal();$('#searchInput').focus()});
$('#searchInput').addEventListener('input',()=>{
  const q=$('#searchInput').value.trim().toLowerCase(), results=$('#searchResults');results.innerHTML='';
  if(!q)return;
  const matches=$$('.poem-card').filter(c=>(c.innerText||'').toLowerCase().includes(q));
  if(!matches.length){results.innerHTML='<p class="no-results">لم نعثر على نتيجة مطابقة. جرّب كلمة أخرى.</p>';return}
  matches.forEach(c=>{
    const row=document.createElement('div');row.className='search-result';
    const title=document.createElement('b');title.textContent=$('h3',c).textContent;
    const meta=document.createElement('small');meta.textContent=$('.card-footer span',c).textContent;
    row.append(title,meta);row.addEventListener('click',()=>{dialog.close();c.scrollIntoView({behavior:'smooth',block:'center'});c.focus?.()});results.append(row);
  });
});
