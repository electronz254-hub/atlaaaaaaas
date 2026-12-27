// Atlas Studio frame. A studio registers {id,name,items(),view(id)}; view(id) returns {title,rows,cmds}.
// cmds is a list of {id,label,icon,shortcut,enabled(),run()} — one list feeds the tool bar, Menu, right-click and Ctrl+K.
(()=>{const A=()=>window.ATLAS,S=window.STUDIOS=window.STUDIOS||[];let cur='manage',pick='',q='',CMDS=[];
const go=s=>{const b=document.createElement('button');b.dataset.do=s;b.style.display='none';document.body.appendChild(b);b.click();b.remove()};
S.unshift({id:'manage',name:'Manage',
items(){const d=A().data(),pn=i=>d.properties.find(p=>p.id==i)?.name||'';return[...d.tenants.map(t=>({id:'tenant:'+t.id,g:'Tenants',t:t.name,s:pn(t.property)+' '+(t.unit||'')})),...d.properties.map(p=>({id:'property:'+p.id,g:'Properties',t:p.name,s:p.area||''}))]},
view(key){const[k,id]=key.split(':'),d=A().data(),x=(k=='tenant'?d.tenants:d.properties).find(r=>r.id==id);if(!x)return null;const m=A().money;
const rows=k=='tenant'?[['Property',d.properties.find(p=>p.id==x.property)?.name],['Unit',x.unit],['Phone',x.phone],['Monthly rent',m(x.rent||0)],['Arrears',m(x.arrears||0)],['Lease ends',x.leaseEnd]]:[['Area',x.area],['Units',x.units],['Tenants',d.tenants.filter(t=>t.property==id).length],['Monthly rent',m(d.tenants.filter(t=>t.property==id).reduce((n,t)=>n+(+t.rent||0),0))]];
return{title:x.name,rows,cmds:[
{id:'open',label:'Open record',icon:'↗',shortcut:'o',enabled:()=>true,run:()=>{toggle(false);location.hash=id}},
{id:'edit',label:'Edit',icon:'✎',shortcut:'e',enabled:()=>true,run:()=>go('edit:'+k+':'+id)}
]}}});
const root=document.createElement('div'),open=document.createElement('button');root.id='st';open.id='st-open';open.textContent='◫';open.title='Studio';open.setAttribute('aria-label','Open Studio');
const e=v=>A().esc(v??'');
root.innerHTML='<aside><div class="sw"></div><input type="search" placeholder="Filter" aria-label="Filter"><div class="ls"></div></aside><main><div class="tb" role="toolbar"></div><div class="work"></div></main><div class="pal" role="dialog" aria-label="Commands"><input type="text" placeholder="Type a command" aria-label="Command"><div class="pl"></div></div><div class="cm" role="menu"></div>';
const $=s=>root.querySelector(s);
const close={id:'close',label:'Close Studio',icon:'✕',shortcut:'Esc',enabled:()=>true,run:()=>toggle(false)};
function cmdBtn(c){return `<button data-cmd="${c.id}" class="${c.id=='close'?'x':''}" title="${e(c.label)}${c.shortcut?' ('+e(c.shortcut)+')':''}" ${c.enabled()?'':'disabled'}>${c.icon?c.icon+' ':''}${e(c.label)}</button>`}
function draw(){const st=S.find(s=>s.id==cur)||S[0],L=st.items().filter(i=>(i.t+' '+i.s).toLowerCase().includes(q));
$('.sw').innerHTML=S.map(s=>`<button data-st="${s.id}" aria-pressed="${s.id==cur}">${e(s.name)}</button>`).join('');
$('.ls').innerHTML=L.map((i,n)=>(i.g!=L[n-1]?.g?`<h6>${e(i.g)}</h6>`:'')+`<button data-pick="${e(i.id)}" aria-pressed="${i.id==pick}">${e(i.t)}<br><small>${e(i.s)}</small></button>`).join('')||'<h6>Nothing found</h6>';
const v=pick&&st.view(pick);
CMDS=(v?v.cmds:[]).concat([close]);
$('.tb').innerHTML='<button data-menu title="Menu">☰ Menu</button>'+CMDS.map(cmdBtn).join('');
$('.work').innerHTML=v?`<h2>${e(v.title)}</h2><dl>${v.rows.map(([a,b])=>`<dt>${a}</dt><dd>${e(b===''||b==null?'Not added':b)}</dd>`).join('')}</dl>`:'<p>Select a record from the list.</p>'}
function run(id){const c=CMDS.find(x=>x.id==id);if(c&&c.enabled())c.run()}
function palDraw(v){const L=CMDS.filter(c=>c.enabled()&&c.label.toLowerCase().includes(v.toLowerCase()));$('.pl').innerHTML=L.map(c=>`<button data-cmd="${c.id}">${c.icon?c.icon+' ':''}${e(c.label)}${c.shortcut?`<small>${e(c.shortcut)}</small>`:''}</button>`).join('')||'<p>No matches</p>'}
function palToggle(on){root.classList.toggle('pal-on',on);if(on){const i=$('.pal input');i.value='';palDraw('');i.focus()}}
function cmShow(x,y){const L=CMDS.filter(c=>c.enabled());$('.cm').innerHTML=L.map(c=>`<button data-cmd="${c.id}">${c.icon?c.icon+' ':''}${e(c.label)}</button>`).join('');const m=$('.cm');root.classList.add('cm-on');m.style.left=Math.min(x,innerWidth-200)+'px';m.style.top=Math.min(y,innerHeight-m.offsetHeight-10)+'px'}
function cmHide(){root.classList.remove('cm-on')}
const toggle=on=>{document.body.classList.toggle('studio',on);palToggle(false);cmHide();if(on)draw()};
open.onclick=()=>toggle(true);
$('aside input').oninput=ev=>{q=ev.target.value.toLowerCase();draw()};
$('.pal input').oninput=ev=>palDraw(ev.target.value);
$('.pal input').addEventListener('keydown',ev=>{if(ev.key=='Escape'){ev.preventDefault();palToggle(false)}else if(ev.key=='Enter'){ev.preventDefault();const b=$('.pl button[data-cmd]');if(b){run(b.dataset.cmd);palToggle(false)}}});
root.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;if(b.dataset.st){cur=b.dataset.st;pick='';draw()}else if(b.dataset.pick){pick=b.dataset.pick;draw()}else if(b.hasAttribute('data-menu'))palToggle(!root.classList.contains('pal-on'));else if(b.dataset.cmd){run(b.dataset.cmd);palToggle(false);cmHide()}});
root.addEventListener('contextmenu',ev=>{if(ev.target.closest('input'))return;const li=ev.target.closest('.ls button[data-pick]');if(li){pick=li.dataset.pick;draw()}if(!CMDS.length)return;ev.preventDefault();cmShow(ev.clientX,ev.clientY)});
addEventListener('click',ev=>{if(root.classList.contains('cm-on')&&!ev.target.closest('.cm'))cmHide()});
addEventListener('keydown',ev=>{if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()=='k'&&document.body.classList.contains('studio')){ev.preventDefault();ev.stopPropagation();palToggle(!root.classList.contains('pal-on'))}},true);
addEventListener('keydown',ev=>{if(!document.body.classList.contains('studio')||root.classList.contains('pal-on')||root.classList.contains('cm-on')||ev.ctrlKey||ev.metaKey||ev.altKey)return;const tg=(ev.target.tagName||'').toLowerCase();if(tg=='input'||tg=='textarea'||tg=='select')return;const c=CMDS.find(x=>x.shortcut&&x.shortcut.length==1&&x.shortcut.toLowerCase()==ev.key.toLowerCase());if(c&&c.enabled()){ev.preventDefault();run(c.id)}});
addEventListener('keydown',ev=>{if(ev.key=='Escape'){if(root.classList.contains('cm-on'))return cmHide();if(root.classList.contains('pal-on'))return palToggle(false);if(document.body.classList.contains('studio')&&!document.body.classList.contains('sh'))toggle(false)}},true);
addEventListener('hashchange',()=>{if(document.body.classList.contains('studio'))draw()});
document.body.append(open,root)})();
