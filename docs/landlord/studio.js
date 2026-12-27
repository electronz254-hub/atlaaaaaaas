// Atlas Studio frame. A studio registers {id,name,items(),view(id)}; only registered studios are shown.
(()=>{const A=()=>window.ATLAS,S=window.STUDIOS=window.STUDIOS||[];let cur='manage',pick='',q='';
S.unshift({id:'manage',name:'Manage',
items(){const d=A().data(),pn=i=>d.properties.find(p=>p.id==i)?.name||'';return[...d.tenants.map(t=>({id:'tenant:'+t.id,g:'Tenants',t:t.name,s:pn(t.property)+' '+(t.unit||'')})),...d.properties.map(p=>({id:'property:'+p.id,g:'Properties',t:p.name,s:p.area||''}))]},
view(key){const[k,id]=key.split(':'),d=A().data(),x=(k=='tenant'?d.tenants:d.properties).find(r=>r.id==id);if(!x)return null;const m=A().money;
const rows=k=='tenant'?[['Property',d.properties.find(p=>p.id==x.property)?.name],['Unit',x.unit],['Phone',x.phone],['Monthly rent',m(x.rent||0)],['Arrears',m(x.arrears||0)],['Lease ends',x.leaseEnd]]:[['Area',x.area],['Units',x.units],['Tenants',d.tenants.filter(t=>t.property==id).length],['Monthly rent',m(d.tenants.filter(t=>t.property==id).reduce((n,t)=>n+(+t.rent||0),0))]];
return{title:x.name,rows,tools:[['Open record','↗','open:'+id],['Edit','✎','edit:'+k+':'+id]]}}});
const root=document.createElement('div'),open=document.createElement('button');root.id='st';open.id='st-open';open.textContent='◫';open.title='Studio';open.setAttribute('aria-label','Open Studio');
const e=v=>A().esc(v??'');
root.innerHTML='<aside><div class="sw"></div><input type="search" placeholder="Filter" aria-label="Filter"><div class="ls"></div></aside><main><div class="tb" role="toolbar"></div><div class="work"></div></main>';
const $=s=>root.querySelector(s);
function draw(){const st=S.find(s=>s.id==cur)||S[0],L=st.items().filter(i=>(i.t+' '+i.s).toLowerCase().includes(q));
$('.sw').innerHTML=S.map(s=>`<button data-st="${s.id}" aria-pressed="${s.id==cur}">${e(s.name)}</button>`).join('');
$('.ls').innerHTML=L.map((i,n)=>(i.g!=L[n-1]?.g?`<h6>${e(i.g)}</h6>`:'')+`<button data-pick="${e(i.id)}" aria-pressed="${i.id==pick}">${e(i.t)}<br><small>${e(i.s)}</small></button>`).join('')||'<h6>Nothing found</h6>';
const v=pick&&st.view(pick);
$('.tb').innerHTML=(v?v.tools.map(([n,icon,act])=>`<button data-do="${e(act)}" title="${n}">${icon} ${n}</button>`).join(''):'')+'<button class="x" data-st-close title="Close Studio (Esc)">✕ Close</button>';
$('.work').innerHTML=v?`<h2>${e(v.title)}</h2><dl>${v.rows.map(([a,b])=>`<dt>${a}</dt><dd>${e(b===''||b==null?'Not added':b)}</dd>`).join('')}</dl>`:'<p>Select a record from the list.</p>'}
const toggle=on=>{document.body.classList.toggle('studio',on);if(on)draw()};
open.onclick=()=>toggle(true);
$('input').oninput=ev=>{q=ev.target.value.toLowerCase();draw()};
root.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;if(b.dataset.st){cur=b.dataset.st;pick='';draw()}else if(b.dataset.pick){pick=b.dataset.pick;draw()}else if(b.hasAttribute('data-st-close'))toggle(false);else if(b.dataset.do?.startsWith('open:')){ev.stopPropagation();toggle(false);location.hash=b.dataset.do.slice(5)}});
addEventListener('keydown',ev=>{if(ev.key=='Escape'&&document.body.classList.contains('studio')&&!document.body.classList.contains('sh'))toggle(false)},true);
addEventListener('hashchange',()=>{if(document.body.classList.contains('studio'))draw()});
document.body.append(open,root)})();
