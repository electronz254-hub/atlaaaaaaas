// Atlas Studio frame. A studio registers {id,name,items(),view(id)}; view(id) returns {title,rows,cmds}.
// cmds is a list of {id,label,icon,shortcut,enabled(),run()} — one list feeds the tool bar, Menu, right-click and Ctrl+K.
(()=>{const A=()=>window.ATLAS,S=window.STUDIOS=window.STUDIOS||[];let cur='manage',pick='',q='',CMDS=[];
const go=s=>{const b=document.createElement('button');b.dataset.do=s;b.style.display='none';document.body.appendChild(b);b.click();b.remove()};
S.unshift({id:'manage',name:'Manage',
items(){const d=A().data(),out=[],seen=new Set(),ten=(t,g)=>({id:'tenant:'+t.id,g,t:(t.unit||'No unit')+' · '+t.name,s:'',d:1});
d.properties.forEach(p=>{out.push({id:'property:'+p.id,g:'Portfolio',t:p.name,s:p.area||''});d.tenants.filter(t=>t.property==p.id).sort((x,y)=>String(x.unit||'').localeCompare(String(y.unit||''),undefined,{numeric:true})).forEach(t=>{seen.add(t);out.push(ten(t,'Portfolio'))})});
return out.concat(d.tenants.filter(t=>!seen.has(t)).map(t=>ten(t,'No property')))},
view(key){const[k,id]=key.split(':'),d=A().data(),x=(k=='tenant'?d.tenants:d.properties).find(r=>r.id==id);if(!x)return null;const m=A().money;
const rows=k=='tenant'?[['Property',d.properties.find(p=>p.id==x.property)?.name],['Unit',x.unit],['Phone',x.phone],['Monthly rent',m(x.rent||0)],['Arrears',m(x.arrears||0)],['Lease ends',x.leaseEnd]]:[['Area',x.area],['Units',x.units],['Tenants',d.tenants.filter(t=>t.property==id).length],['Monthly rent',m(d.tenants.filter(t=>t.property==id).reduce((n,t)=>n+(+t.rent||0),0))]];
return{title:x.name,rows,cmds:[
{id:'open',label:'Open record',icon:'↗',shortcut:'o',enabled:()=>true,run:()=>{toggle(false);location.hash=id}},
{id:'edit',label:'Edit',icon:'✎',shortcut:'e',enabled:()=>true,run:()=>go('edit:'+k+':'+id)}
]}}});
const load=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch{return{}}},save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{A().toast?.('Could not save');return false}};
const TABS=['Properties','History','Assets','Notes'],LK='atlas_studio_layout',NK='atlas_studio_notes';
let lay={tab:'Properties',closed:false,...load(LK)};
const panel={id:'panel',label:'Toggle panels',icon:'◨',shortcut:'p',enabled:()=>true,run:()=>{lay.closed=!lay.closed;save(LK,lay);draw()}};
function related(re,test){return Object.entries(A().data()).filter(([k,a])=>re.test(k)&&Array.isArray(a)).flatMap(([,a])=>a.filter(x=>x&&test(x)))}
function panes(v){const d=A().data(),[k,id]=pick.split(':'),t=k=='tenant'&&d.tenants.find(x=>x.id==id),none=s=>`<p>${s}</p>`;
$('.pn').classList.toggle('shut',lay.closed);
$('.tabs').innerHTML=(lay.closed?'':TABS.map(n=>`<button data-tab="${n}" aria-pressed="${n==lay.tab}">${n}</button>`).join(''))+`<button data-cmd="panel" title="Toggle panels (p)" aria-expanded="${!lay.closed}">${lay.closed?'‹':'›'}</button>`;
let h='';
if(!lay.closed){if(!v)h=none('Select a record.');
else if(lay.tab=='Properties')h=v.rows.map(([a,b])=>`<p><small>${a}</small><br>${e(b===''||b==null?'Not added':b)}</p>`).join('');
else if(lay.tab=='History'){const ids=k=='tenant'?[id]:d.tenants.filter(x=>x.property==id).map(x=>String(x.id));
h=related(/hist|seal|log|timeline|record/i,x=>ids.includes(String(x.tenantId??x.tenant))&&x.text).sort((a,b)=>String(b.date||b.at||'').localeCompare(String(a.date||a.at||''))).map(x=>`<p>${e(x.text)}<br><small>${e(x.date||x.at)}</small></p>`).join('')||none('No history yet.')}
else if(lay.tab=='Assets'){const pid=t?t.property:id;
h=related(/asset/i,x=>String(x.property??x.propertyId)==String(pid)&&(!t||!x.unit||x.unit==t.unit)).map(x=>`<p>${e(x.name||x.title||'Asset')}<br><small>${e(x.unit)}</small></p>`).join('')||none('No assets yet.')}
else h=`<textarea aria-label="Notes" placeholder="Write a note">${e(load(NK)[pick])}</textarea>`}
$('.pb').innerHTML=h}
const BOARDS={a4:['A4 poster',794,1123],square:['Square post',1080,1080],status:['Status',1080,1920]},CK='atlas_studio_canvas',views=load(CK);let cv=null,bid='';
const clamp=z=>Math.min(4,Math.max(.1,z));
function paint(){if(!cv?.isConnected||!cv.clientWidth)return;const W=cv.clientWidth,H=cv.clientHeight,[,bw,bh]=BOARDS[bid],c=cv.getContext('2d'),R=devicePixelRatio||1,css=getComputedStyle(cv),col=n=>css.getPropertyValue(n)||'#888';
cv.width=W*R;cv.height=H*R;c.scale(R,R);let v=views[bid];if(!v){const z=clamp(Math.min((W-80)/bw,(H-80)/bh));v=views[bid]={z,x:(W-bw*z+20)/2,y:(H-bh*z+20)/2}}
c.fillStyle='#fff';c.shadowColor='#0004';c.shadowBlur=16;c.fillRect(v.x,v.y,bw*v.z,bh*v.z);c.shadowBlur=0;
c.fillStyle=col('--fill');c.fillRect(0,0,W,20);c.fillRect(0,0,20,H);c.fillStyle=col('--sub');c.font='10px sans-serif';
const step=[10,20,50,100,200,500,1000].find(s=>s*v.z>=40)||1000;
for(let n=Math.ceil((20-v.x)/v.z/step)*step;v.x+n*v.z<W;n+=step){const x=v.x+n*v.z;c.fillRect(x,12,1,8);c.fillText(n,x+3,10)}
for(let n=Math.ceil((20-v.y)/v.z/step)*step;v.y+n*v.z<H;n+=step){const y=v.y+n*v.z;c.fillRect(12,y,8,1);c.save();c.translate(10,y+3);c.rotate(Math.PI/2);c.fillText(n,0,0);c.restore()}
c.fillStyle=col('--fill');c.fillRect(0,0,20,20);cv.dataset.zoom=Math.round(v.z*100);$('.zm').textContent=cv.dataset.zoom+'%';save(CK,views)}
function zoom(z,px,py){const v=views[bid];if(!v)return;px??=cv.clientWidth/2;py??=cv.clientHeight/2;const n=clamp(z);v.x=px-(px-v.x)*n/v.z;v.y=py-(py-v.y)*n/v.z;v.z=n;paint()}
function mount(id){bid=id;$('.work').innerHTML='<canvas aria-label="Artboard"></canvas><span class="zm"></span>';cv=$('.work canvas');let last;
cv.onwheel=ev=>{ev.preventDefault();const v=views[bid];if(ev.ctrlKey||ev.metaKey)zoom(v.z*Math.exp(-ev.deltaY/300),ev.offsetX,ev.offsetY);else{v.x-=ev.deltaX;v.y-=ev.deltaY;paint()}};
cv.onpointerdown=ev=>{if(ev.button<2){last=[ev.clientX,ev.clientY];cv.setPointerCapture(ev.pointerId)}};
cv.onpointermove=ev=>{if(!last)return;const v=views[bid];v.x+=ev.clientX-last[0];v.y+=ev.clientY-last[1];last=[ev.clientX,ev.clientY];paint()};
cv.onpointerup=cv.onpointercancel=()=>last=null;paint()}
S.push({id:'design',name:'Design',items:()=>Object.entries(BOARDS).map(([k,[n,w,h]])=>({id:'art:'+k,g:'Artboards',t:n,s:w+' × '+h})),
view(key){const k=key.split(':')[1],b=key.startsWith('art:')&&BOARDS[k];if(!b)return null;const cmd=(id,label,icon,shortcut,run)=>({id,label,icon,shortcut,enabled:()=>true,run});
return{title:b[0],art:k,rows:[['Width',b[1]+' px'],['Height',b[2]+' px']],cmds:[cmd('zin','Zoom in','＋','+',()=>zoom(views[k].z*1.25)),cmd('zout','Zoom out','－','-',()=>zoom(views[k].z/1.25)),cmd('z100','Actual size','◎','1',()=>zoom(1)),cmd('zfit','Fit','⤢','0',()=>{delete views[k];paint()})]}}});
const root=document.createElement('div'),open=document.createElement('button');root.id='st';open.id='st-open';open.textContent='◫';open.title='Studio';open.setAttribute('aria-label','Open Studio');
const e=v=>A().esc(v??'');
root.innerHTML='<aside><div class="sw"></div><select class="wsp" aria-label="Workspace"></select><input type="search" placeholder="Filter" aria-label="Filter"><div class="ls"></div></aside><main><div class="tb" role="toolbar"></div><div class="dt"></div><div class="work"></div></main><section class="pn" aria-label="Panels"><div class="tabs"></div><div class="pb"></div></section><div class="pal" role="dialog" aria-label="Commands"><input type="text" placeholder="Type a command" aria-label="Command"><div class="pl"></div></div><div class="cm" role="menu"></div>';
const $=s=>root.querySelector(s);
const close={id:'close',label:'Close Studio',icon:'✕',shortcut:'Esc',enabled:()=>true,run:()=>toggle(false)};
function cmdBtn(c){return `<button data-cmd="${c.id}" class="${c.id=='close'?'x':''}" title="${e(c.label)}${c.shortcut?' ('+e(c.shortcut)+')':''}" ${c.enabled()?'':'disabled'}>${c.icon?c.icon+' ':''}${e(c.label)}</button>`}
const OK='atlas_studio_tabs';let docs=load(OK),tabs=Array.isArray(docs.open)?docs.open:[];pick=docs.pick||'';if(pick.startsWith('art:'))cur='design';
const keep=()=>save(OK,{open:tabs,pick});
function shut(id){const n=tabs.indexOf(id);if(n<0)return;tabs.splice(n,1);if(pick==id)pick=tabs[n]||tabs[n-1]||'';keep();draw()}
function move(id,to){const n=tabs.indexOf(id);if(n<0||to<0||to>=tabs.length)return;tabs.splice(n,1);tabs.splice(to,0,id);keep();draw()}
const tabCmds=()=>pick?[['tabclose','Close tab','w',()=>shut(pick),true],['tableft','Move tab left','[',()=>move(pick,tabs.indexOf(pick)-1),tabs.indexOf(pick)>0],['tabright','Move tab right',']',()=>move(pick,tabs.indexOf(pick)+1),tabs.indexOf(pick)<tabs.length-1]].map(([id,label,shortcut,run,on])=>({id,label,icon:'',shortcut,enabled:()=>on,run})):[];
function strip(st){$('.dt').innerHTML=tabs.map(id=>{const v=st.view(id);return v?`<span draggable="true" data-doc="${e(id)}" class="${id==pick?'on':''}"><button data-pick="${e(id)}" aria-pressed="${id==pick}">${e(v.title)}</button><button data-x="${e(id)}" title="Close tab" aria-label="Close ${e(v.title)}">✕</button></span>`:''}).join('')}
const WK='atlas_studio_workspace',rec=i=>{const[k,id]=i.id.split(':');return A().data()[k=='tenant'?'tenants':'properties'].find(x=>x.id==id)||{}};
const WS={all:['All records','Properties',()=>true],
collections:['Collections','History',i=>+rec(i).arrears>0],
leasing:['Leasing','Properties',i=>{const x=rec(i).leaseEnd;return!!x&&new Date(x)-Date.now()<=60*864e5}],
marketing:['Marketing','Properties',i=>i.id.startsWith('property:')&&+rec(i).units>A().data().tenants.filter(t=>t.property==rec(i).id).length],
maintenance:['Maintenance','Assets',i=>i.id.startsWith('property:')]};
let ws=load(WK).ws,mine=load(WK).mine;if(!WS[ws])ws='all';
function use(n,l){ws=n;lay=l||{tab:WS[n][1],closed:false};save(LK,lay);save(WK,{ws,mine});draw()}
const wsCmds=()=>[{id:'wssave',label:'Save mine',icon:'★',enabled:()=>true,run:()=>{mine={ws,lay:{...lay}};if(save(WK,{ws,mine})){A().toast?.('Workspace saved');draw()}}},
{id:'wsreset',label:'Reset workspace',icon:'↺',enabled:()=>true,run:()=>use('all')}];
function wsDraw(){$('.wsp').innerHTML=Object.entries(WS).map(([k,w])=>`<option value="${k}"${k==ws?' selected':''}>${w[0]}</option>`).join('')+(mine?'<option value="mine">Mine (saved)</option>':'')}
const MK='atlas_studio_view';let mode=load(MK).mode||'details';
const viewCmds=()=>[['details','Details','1'],['table','Table','2'],['board','Board','3']].map(([m,label,shortcut])=>({id:'view'+m,label,shortcut,icon:mode==m?'●':'○',enabled:()=>true,run:()=>{mode=m;save(MK,{mode});draw()}}));
function alt(){const d=A().data(),m=A().money,[k,id]=pick.split(':'),pid=k=='property'?id:d.tenants.find(t=>t.id==id)?.property,P=d.properties.filter(p=>!pid||p.id==pid),T=d.tenants.filter(t=>!pid||t.property==pid),name=t=>d.properties.find(p=>p.id==t.property)?.name||'',btn=t=>`<button data-pick="tenant:${e(t.id)}" aria-pressed="${pick=='tenant:'+t.id}">${e(t.name)}</button>`;
if(mode=='table')return T.length?`<table><tr>${['Unit','Tenant','Property','Rent','Arrears','Lease ends'].map(h=>`<th>${h}</th>`).join('')}</tr>${T.map(t=>`<tr><td>${e(t.unit)}</td><td>${btn(t)}</td><td>${e(name(t))}</td><td>${e(m(+t.rent||0))}</td><td>${e(m(+t.arrears||0))}</td><td>${e(t.leaseEnd)}</td></tr>`).join('')}</table>`:'<p>No tenants yet.</p>';
return P.map(p=>{const L=d.tenants.filter(t=>t.property==p.id),col=(h,a)=>`<div><h6>${h} (${a.length})</h6>${a.map(t=>`<p>${btn(t)}<br><small>${e(t.unit)}${+t.arrears>0?' · '+e(m(+t.arrears)):''}</small></p>`).join('')}</div>`;
return `<h3>${e(p.name)}</h3><div class="bd">${col('Owing',L.filter(t=>+t.arrears>0))}${col('Paid up',L.filter(t=>!(+t.arrears>0)))}<div><h6>Vacant (${Math.max(0,(+p.units||0)-L.length)})</h6></div></div>`}).join('')||'<p>No properties yet.</p>'}
function draw(){wsDraw();const st=S.find(s=>s.id==cur)||S[0];if(pick&&!st.view(pick))pick='';if(pick&&!tabs.includes(pick))tabs.push(pick);keep();strip(st);const L=st.items().filter(cur=='manage'?WS[ws][2]:()=>true).filter(i=>(i.t+' '+i.s).toLowerCase().includes(q));
$('.sw').innerHTML=S.map(s=>`<button data-st="${s.id}" aria-pressed="${s.id==cur}">${e(s.name)}</button>`).join('');
$('.ls').innerHTML=L.map((i,n)=>(i.g!=L[n-1]?.g?`<h6>${e(i.g)}</h6>`:'')+`<button data-pick="${e(i.id)}" class="${i.d?'sub':''}" aria-pressed="${i.id==pick}">${e(i.t)}<br><small>${e(i.s)}</small></button>`).join('')||'<h6>Nothing found</h6>';
const v=pick&&st.view(pick);
CMDS=(v?v.cmds:[]).concat(cur=='manage'?viewCmds():[],tabCmds(),wsCmds(),[panel,close]);
$('.tb').innerHTML='<button data-menu title="Menu">☰ Menu</button>'+CMDS.map(cmdBtn).join('');
$('.work').classList.toggle('art',!!v?.art);$('.work').innerHTML=cur=='manage'&&mode!='details'?alt():v?`<h2>${e(v.title)}</h2><dl>${v.rows.map(([a,b])=>`<dt>${a}</dt><dd>${e(b===''||b==null?'Not added':b)}</dd>`).join('')}</dl>`:'<p>Select a record from the list.</p>';panes(v);if(v?.art)mount(v.art)}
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
root.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;if(b.dataset.x){shut(b.dataset.x)}else if(b.dataset.st){cur=b.dataset.st;pick='';draw()}else if(b.dataset.pick){pick=b.dataset.pick;draw()}else if(b.dataset.tab){lay.tab=b.dataset.tab;save(LK,lay);draw()}else if(b.hasAttribute('data-menu'))palToggle(!root.classList.contains('pal-on'));else if(b.dataset.cmd){run(b.dataset.cmd);palToggle(false);cmHide()}});
root.addEventListener('input',ev=>{if(ev.target.matches('.pb textarea')){const n=load(NK);n[pick]=ev.target.value;save(NK,n)}});
let drag='';
root.addEventListener('dragstart',ev=>{drag=ev.target.closest?.('[data-doc]')?.dataset.doc||'';if(drag)ev.dataTransfer.setData('text/plain',drag)});
root.addEventListener('dragover',ev=>{if(drag&&ev.target.closest('[data-doc]'))ev.preventDefault()});
root.addEventListener('drop',ev=>{const t=ev.target.closest('[data-doc]');if(drag&&t){ev.preventDefault();move(drag,tabs.indexOf(t.dataset.doc))}drag=''});
root.addEventListener('dragend',()=>drag='');
root.addEventListener('change',ev=>{if(!ev.target.matches('.wsp'))return;const n=ev.target.value;if(n=='mine'){if(mine&&WS[mine.ws])use(mine.ws,{...mine.lay})}else use(n);ev.target.blur()});
root.addEventListener('contextmenu',ev=>{if(ev.target.closest('input,textarea'))return;const li=ev.target.closest('.ls button[data-pick]');if(li){pick=li.dataset.pick;draw()}if(!CMDS.length)return;ev.preventDefault();cmShow(ev.clientX,ev.clientY)});
addEventListener('click',ev=>{if(root.classList.contains('cm-on')&&!ev.target.closest('.cm'))cmHide()});
addEventListener('keydown',ev=>{if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()=='k'&&document.body.classList.contains('studio')){ev.preventDefault();ev.stopPropagation();palToggle(!root.classList.contains('pal-on'))}},true);
addEventListener('keydown',ev=>{if(!document.body.classList.contains('studio')||root.classList.contains('pal-on')||root.classList.contains('cm-on')||ev.ctrlKey||ev.metaKey||ev.altKey)return;const tg=(ev.target.tagName||'').toLowerCase();if(tg=='input'||tg=='textarea'||tg=='select')return;const c=CMDS.find(x=>x.shortcut&&x.shortcut.length==1&&x.shortcut.toLowerCase()==ev.key.toLowerCase());if(c&&c.enabled()){ev.preventDefault();run(c.id)}});
addEventListener('keydown',ev=>{if(ev.key=='Escape'){if(root.classList.contains('cm-on'))return cmHide();if(root.classList.contains('pal-on'))return palToggle(false);if(document.body.classList.contains('studio')&&!document.body.classList.contains('sh'))toggle(false)}},true);
addEventListener('hashchange',()=>{if(document.body.classList.contains('studio'))draw()});
document.body.append(open,root);new ResizeObserver(paint).observe($('.work'))})();
