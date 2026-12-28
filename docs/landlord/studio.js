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
$('.tabs').innerHTML=(lay.closed?'':(cur=='design'?[...TABS,'Layers','Templates','Export']:TABS).map(n=>`<button data-tab="${n}" aria-pressed="${n==lay.tab}">${n}</button>`).join(''))+`<button data-cmd="panel" title="Toggle panels (p)" aria-expanded="${!lay.closed}">${lay.closed?'‹':'›'}</button>`;
let h='';
if(!lay.closed){if(!v)h=none('Select a record.');
else if(cur=='design'&&lay.tab=='Layers')h=layers();
else if(cur=='design'&&lay.tab=='Export')h=exportPanel();
else if(cur=='design'&&lay.tab=='Templates')h=templates();
else if(cur=='design'&&lay.tab=='Properties'&&ticked().length>1)h=shared(ticked());
else if(cur=='design'&&lay.tab=='Properties'&&sel&&!sel.lock)h=(sel.g?'':geo(sel))+style();
else if(cur=='manage'&&lay.tab=='Properties')h=inspector(v);
else if(cur=='plan'&&lay.tab=='Properties')h=pPanel();
else if(cur=='doc'&&lay.tab=='Properties')h=dPanel();
else if(lay.tab=='Properties'||lay.tab=='Layers'||lay.tab=='Templates'||lay.tab=='Export')h=v.rows.map(([a,b])=>`<p><small>${a}</small><br>${e(b===''||b==null?'Not added':b)}</p>`).join('');
else if(lay.tab=='History'){const ids=k=='tenant'?[id]:d.tenants.filter(x=>x.property==id).map(x=>String(x.id));
h=related(/^ledger$|hist|timeline/i,x=>ids.includes(String(x.tenantId??x.tenant))&&x.text).sort((a,b)=>String(b.date||b.at||'').localeCompare(String(a.date||a.at||''))).map(x=>`<p>${e(x.text)}<br><small>${e(x.date||x.at)}</small></p>`).join('')||none('No history yet.')}
else if(lay.tab=='Assets'){const pid=t?t.property:id;
h=related(/asset/i,x=>String(x.property??x.propertyId)==String(pid)&&(!t||!x.unit||x.unit==t.unit)).map(x=>`<p>${e(x.name||x.title||'Asset')}<br><small>${e(x.unit)}</small></p>`).join('')||none('No assets yet.')}
else h=`<textarea aria-label="Notes" placeholder="Write a note">${e(load(NK)[pick])}</textarea>`}
$('.pb').innerHTML=h}
const BOARDS={a4:['A4 poster',794,1123],square:['Square post',1080,1080],status:['Status',1080,1920]},CK='atlas_studio_canvas2',views=load(CK);let cv=null,bid='';
const clamp=z=>Math.min(4,Math.max(.1,z));
function paint(){if(!cv?.isConnected||!cv.clientWidth)return;const W=cv.clientWidth,H=cv.clientHeight,[,bw,bh]=BOARDS[bid],c=cv.getContext('2d'),R=devicePixelRatio||1,css=getComputedStyle(cv),col=n=>css.getPropertyValue(n)||'#888';
cv.width=W*R;cv.height=H*R;c.scale(R,R);let v=views[bid];if(!v){const z=clamp(Math.min((W-52)/bw,(H-52)/bh));v=views[bid]={z,x:(W-bw*z+20)/2,y:(H-bh*z+20)/2}}
c.fillStyle='#fff';c.shadowColor='#0004';c.shadowBlur=16;c.fillRect(v.x,v.y,bw*v.z,bh*v.z);c.shadowBlur=0;shapes(c,v);
c.fillStyle=col('--fill');c.fillRect(0,0,W,20);c.fillRect(0,0,20,H);c.fillStyle=col('--sub');c.font='10px sans-serif';
const step=[10,20,50,100,200,500,1000].find(s=>s*v.z>=40)||1000;
for(let n=Math.ceil((20-v.x)/v.z/step)*step;v.x+n*v.z<W;n+=step){const x=v.x+n*v.z;c.fillRect(x,12,1,8);c.fillText(n,x+3,10)}
for(let n=Math.ceil((20-v.y)/v.z/step)*step;v.y+n*v.z<H;n+=step){const y=v.y+n*v.z;c.fillRect(12,y,8,1);c.save();c.translate(10,y+3);c.rotate(Math.PI/2);c.fillText(n,0,0);c.restore()}
c.fillStyle=col('--fill');c.fillRect(0,0,20,20);cv.dataset.zoom=Math.round(v.z*100);$('.zm').textContent=cv.dataset.zoom+'%';save(CK,views)}
function zoom(z,px,py){const v=views[bid];if(!v)return;px??=cv.clientWidth/2;py??=cv.clientHeight/2;const n=clamp(z);v.x=px-(px-v.x)*n/v.z;v.y=py-(py-v.y)*n/v.z;v.z=n;paint()}
function mount(id){bid=id;$('.work').innerHTML='<canvas aria-label="Artboard"></canvas><span class="zm"></span>';cv=$('.work canvas');
cv.onwheel=ev=>{ev.preventDefault();const v=views[bid];if(ev.ctrlKey||ev.metaKey)zoom(v.z*Math.exp(-ev.deltaY/300),ev.offsetX,ev.offsetY);else{v.x-=ev.deltaX;v.y-=ev.deltaY;paint()}};
bind();paint()}
const AK='atlas_studio_art',art=load(AK),TOOLS=[['select','Select','↖','v'],['text','Text','T','t'],['rect','Rectangle','▭','r'],['ellipse','Ellipse','◯','e'],['line','Line','╱','l'],['image','Image','▣','i']];
let tool='select',sel=null,armed=0;const imgs={};
const objs=()=>Array.isArray(art[bid])?art[bid]:(art[bid]=[]),keepArt=()=>{hist('art',art);return save(AK,art)};
const turn=(x,y,a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)];
const handles=o=>(o.type=='line'?[[-1,0],[1,0]]:[[-1,-1],[1,-1],[1,1],[-1,1]]).map(([sx,sy])=>{const[x,y]=turn(sx*o.w/2,sy*o.h/2,o.r);return{sx,sy,x:o.x+x,y:o.y+y}});
const spin=(o,z)=>{const[x,y]=turn(0,-o.h/2-24/z,o.r);return{x:o.x+x,y:o.y+y}};
const marks=new Set(),mates=o=>o.g?objs().filter(x=>x.g==o.g):[o],free=o=>!o.g&&!o.lock&&!o.hide;
function units(){const out=[],seen=new Set();for(const o of objs()){if(seen.has(o))continue;const m=mates(o);m.forEach(x=>seen.add(x));out.push(m)}return out}
function shift(o,by){const U=units(),n=U.findIndex(u=>u.includes(o)),to=n+by;if(n<0||to<0||to>=U.length)return;U.splice(to,0,...U.splice(n,1));art[bid]=U.flat();keepArt();draw()}
function group(){const pickd=new Set([...marks].filter(o=>objs().includes(o)).flatMap(mates));if(pickd.size<2)return A().toast?.('Tick two or more layers');const g='g'+Date.now(),all=objs(),m=all.filter(o=>pickd.has(o)),at=all.indexOf(m.at(-1)),rest=all.filter(o=>!pickd.has(o)),n=all.slice(0,at).filter(o=>!pickd.has(o)).length;m.forEach(o=>o.g=g);rest.splice(n,0,...m);art[bid]=rest;sel=m.at(-1);marks.clear();keepArt();draw()}
function ungroup(){if(!sel?.g)return;mates(sel).forEach(o=>delete o.g);keepArt();draw()}
const layCmds=()=>[['group','Group ticked','⧉',group,true],['ungroup','Ungroup','⧈',ungroup,!!sel?.g],['fwd','Bring forward','↑',()=>shift(sel,1),!!sel],['bwd','Send back','↓',()=>shift(sel,-1),!!sel]].map(([id,label,icon,run,on])=>({id,label,icon,enabled:()=>on,run}));
function layers(){const L=objs();if(!L.length)return'<p>No layers yet.</p><button data-cmd="rect">Add a rectangle</button>';
return(sel?`<p><label>Opacity<br><input type="range" min="0" max="100" value="${Math.round((sel.op??1)*100)}" data-l="op"></label></p>`:'')+L.map((o,n)=>`<div class="lr${sel&&mates(sel).includes(o)?' on':''}"><input type="checkbox" data-l="mark" data-n="${n}" aria-label="Tick layer"${marks.has(o)?' checked':''}><input data-l="name" data-n="${n}" aria-label="Layer name" value="${e(o.name||o.type)}"><button data-l="sel" data-n="${n}" title="Select">${o.g?'⧉':'◎'}</button><button data-l="hide" data-n="${n}" title="Hide" aria-pressed="${!!o.hide}">👁</button><button data-l="lock" data-n="${n}" title="Lock" aria-pressed="${!!o.lock}">🔒</button></div>`).reverse().join('')}
const FONTS=['sans-serif','serif','monospace','cursive','Arial','Georgia','Verdana','Impact'];let guides=[];
const bounds=L=>{const P=L.flatMap(o=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{const[x,y]=turn(a*o.w/2,b*o.h/2,o.r);return[o.x+x,o.y+y]})),X=P.map(p=>p[0]),Y=P.map(p=>p[1]);return[Math.min(...X),Math.min(...Y),Math.max(...X),Math.max(...Y)]};
const marksOf=b=>[[b[0],(b[0]+b[2])/2,b[2]],[b[1],(b[1]+b[3])/2,b[3]]];
function snap(L){guides=[];const[,bw,bh]=BOARDS[bid],mine=marksOf(bounds(L)),others=objs().filter(o=>!o.hide&&!L.includes(o)).map(o=>marksOf(bounds([o])));
[0,1].forEach(a=>{const size=a?bh:bw,T=[0,size/2,size,...others.flatMap(m=>m[a])];let best=null;for(const m of mine[a])for(const t of T){const d=t-m;if(Math.abs(d)<=6/views[bid].z&&(!best||Math.abs(d)<Math.abs(best.d)))best={d,t}}if(best){L.forEach(o=>o[a?'y':'x']+=best.d);guides.push([a,best.t])}})}
function alignTo(way){const L=mates(sel),b=bounds(L),[,bw,bh]=BOARDS[bid],[dx,dy]={left:[-b[0],0],center:[(bw-b[0]-b[2])/2,0],right:[bw-b[2],0],top:[0,-b[1]],middle:[0,(bh-b[1]-b[3])/2],bottom:[0,bh-b[3]]}[way];L.forEach(o=>{o.x+=dx;o.y+=dy});keepArt();paint()}
function style(){const o=sel,btn=(k,v,label,on)=>`<button data-s="${k}" data-v="${v}" aria-pressed="${on}">${label}</button>`;
return'<p>'+swatches().map(c=>`<button data-s="fill" data-v="${e(c)}" title="${e(c)}" aria-label="Colour ${e(c)}" style="background:${e(c)};width:32px;height:32px;border:1px solid #8886"></button>`).join(' ')+'</p>'+(o.type=='image'?imagePanel(o):`<p><label>Fill <input type="color" data-s="fill" value="${e(o.fill||(o.type=='text'?'#222222':'#c7774e'))}"></label></p>`)+`
<p><label>Stroke <input type="color" data-s="sc" value="${e(o.sc||'#000000')}"></label><br><label>Stroke width<br><input type="range" min="0" max="40" data-s="sw" value="${+o.sw||0}"></label></p>
<p>${btn('sh',o.sh?'':'1','Shadow',!!o.sh)}</p>`+(o.type=='text'?`<p><label>Font<br><select data-s="font">${FONTS.map(f=>`<option${f==(o.font||'sans-serif')?' selected':''}>${f}</option>`).join('')}</select></label></p><p>Text ${['left','center','right'].map(a=>btn('al',a,a,(o.al||'left')==a)).join(' ')}</p>`:'')+`<p>Align on artboard<br>${['left','center','right','top','middle','bottom'].map(a=>btn('to',a,a,false)).join(' ')}</p>`}
const ADJ=[['br','Brightness',200,100],['ct','Contrast',200,100],['st','Saturation',200,100],['cl','Crop left',90,0],['ct_','Crop top',90,0],['cr','Crop right',90,0],['cb','Crop bottom',90,0]];
const imagePanel=o=>ADJ.map(([k,l,max,def])=>`<p><label>${l}<br><input type="range" min="0" max="${max}" value="${o[k]??def}" data-m="${k}"></label></p>`).join('')+'<button data-m="reset">Reset image</button>';
function crop(o,k,v){const l=(o.cl||0)/100,t=(o.ct_||0)/100,r=(o.cr||0)/100,b=(o.cb||0)/100,fw=o.w/(1-l-r),fh=o.h/(1-t-b),other={cl:o.cr,cr:o.cl,ct_:o.cb,cb:o.ct_}[k]||0;o[k]=Math.min(v,90-other);
const L=(o.cl||0)/100,T=(o.ct_||0)/100,R=(o.cr||0)/100,B=(o.cb||0)/100,[x,y]=turn((L-l-R+r)*fw/2,(T-t-B+b)*fh/2,o.r);o.w=fw*(1-L-R);o.h=fh*(1-T-B);o.x+=x;o.y+=y}
function picture_draw(c,m,o){const W=m.naturalWidth,H=m.naturalHeight,l=(o.cl||0)/100,t=(o.ct_||0)/100;c.filter=`brightness(${o.br??100}%) contrast(${o.ct??100}%) saturate(${o.st??100}%)`;c.drawImage(m,l*W,t*H,W*(1-l-(o.cr||0)/100),H*(1-t-(o.cb||0)/100),-o.w/2,-o.h/2,o.w,o.h);c.filter='none'}
const FK='atlas_studio_fill',fill=load(FK);
const brand=()=>window.BRAND||{},swatches=()=>[...new Set([brand().color,'#c7774e','#1f3a34','#f2b134','#ffffff','#222222'].filter(Boolean))];
const merge=t=>String(t).replace(/\{(rent|unit|property|phone)\}/g,(m,k)=>{const f=fill[bid]||{};const v=k=='phone'?f.phone||brand().phone:f[k];return !v?m:k=='rent'&&!isNaN(v)?A().money(+v):v});
const TPL=[['Classic','#fdf6ec','#2b2118','#c7774e','top'],['Bold','#1f3a34','#ffffff','#f2b134','bottom'],['Clean','#ffffff','#222222','#2680eb','side'],['Badge','#f2b134','#222222','#ffffff','badge'],['Frame','#ffffff','#1f3a34','#1f3a34','frame'],['Night','#16161d','#ffffff','#e0218a','stripes']];
function applyTpl(n){const[,bg,ink,acc,kind]=TPL[n],[,W,H]=BOARDS[bid];if(objs().length&&armed!=='tpl'+n){armed='tpl'+n;return A().toast?.('Tap again to replace this design')}
const box=(x,y,w,h,c,type='rect')=>({type,x:x*W,y:y*H,w:w*W,h:h*H,r:0,fill:c}),txt=(text,y,size,c,font)=>({type:'text',text,x:(kind=='side'?.56:.5)*W,y:y*H,w:(kind=='side'?.76:.84)*W,h:size*W*1.2,r:0,fill:c,al:'center',font:font||'sans-serif'}),brandCol=brand().colour||brand().color||acc;
const deco={top:[box(.5,.155,1,.31,brandCol)],bottom:[box(.5,.92,1,.16,brandCol)],side:[box(.06,.5,.12,1,brandCol)],badge:[box(.5,.19,.82,.25,acc,'ellipse')],frame:[box(.5,.5,.92,.94,brandCol),box(.5,.5,.86,.9,bg)],stripes:[box(.5,.04,1,.08,brandCol),box(.5,.96,1,.08,brandCol)]}[kind];
art[bid]=[{...box(.5,.5,1,1,bg),name:'Background',lock:true},...deco,txt('TO LET',.19,.14,ink,'Impact'),txt('{property}',.39,.07,ink,'Georgia'),txt('Unit {unit}',.51,.055,ink),txt('{rent} per month',.64,.075,ink),txt('Call {phone}',.78,.055,ink)];sel=armed=null;keepArt();draw()}
function templates(){const d=A().data(),f=fill[bid]||{},field=(k,l)=>`<p><label>${l}<br><input data-f="${k}" value="${e(f[k])}"></label></p>`;
return`<p><label>Fill from<br><select data-f="rec"><option value="">Choose a record</option>${d.properties.map(p=>`<option value="property:${e(p.id)}"${f.rec=='property:'+p.id?' selected':''}>${e(p.name)}</option>`).join('')}${d.tenants.map(t=>`<option value="tenant:${e(t.id)}"${f.rec=='tenant:'+t.id?' selected':''}>${e((d.properties.find(p=>p.id==t.property)?.name||'')+' '+(t.unit||''))}</option>`).join('')}</select></label></p>`+field('property','Property')+field('unit','Unit')+field('rent','Rent')+field('phone','Your phone')+'<h6>Templates</h6>'+TPL.map((t,n)=>`<button data-tp="${n}">${t[0]}</button>`).join(' ')}
async function render(type){const[,W,H]=BOARDS[bid],m=document.createElement('canvas');m.width=W;m.height=H;const c=m.getContext('2d');
await Promise.all(objs().filter(o=>o.src).map(o=>{const i=imgs[o.src]||(imgs[o.src]=Object.assign(new Image(),{src:o.src}));return i.decode().catch(()=>{})}));
c.fillStyle='#fff';c.fillRect(0,0,W,H);shapes(c,{x:0,y:0,z:1,out:true});return m.toDataURL(type,.92)}
async function exportAs(kind){try{const url=await render(kind=='jpg'?'image/jpeg':'image/png');
if(kind!='pdf'){const a=document.createElement('a');a.href=url;a.download='atlas-'+bid+'.'+kind;document.body.append(a);a.click();a.remove();return}
const[,W,H]=BOARDS[bid],box=document.createElement('div');box.id='st-print';box.innerHTML=`<style>@page{size:${bid=='a4'?'A4':W+'px '+H+'px'};margin:0}</style><img alt="">`;const img=box.querySelector('img');img.src=url;await img.decode();document.getElementById('st-print')?.remove();document.body.append(box);
addEventListener('afterprint',()=>box.remove(),{once:true});window.print()}catch{A().toast?.('Export failed')}}
const outCmds=()=>[['png','PNG'],['jpg','JPEG'],['pdf','PDF']].map(([k,n])=>({id:'x'+k,label:'Export '+n,icon:'⤓',enabled:()=>true,run:()=>exportAs(k)}));
const db=()=>new Promise((ok,no)=>{const r=indexedDB.open('atlas_studio',1);r.onupgradeneeded=()=>r.result.createObjectStore('projects',{keyPath:'name'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const tx=async(mode,fn)=>{const d=await db();return new Promise((ok,no)=>{const t=d.transaction('projects',mode),r=fn(t.objectStore('projects'));t.oncomplete=()=>{d.close();ok(r.result)};t.onerror=t.onabort=()=>{d.close();no(t.error)}})};
async function projects(){try{const L=await tx('readonly',s=>s.getAll()),el=$('.pj');if(el)el.innerHTML=L.map(p=>`<div class="lr"><button data-pj="open" data-n="${e(p.name)}">${e(p.name)}</button><button data-pj="del" data-n="${e(p.name)}" title="Delete" aria-label="Delete ${e(p.name)}">✕</button></div>`).join('')||'<p>No saved projects.</p><button data-pj="save">Save this design</button>'}catch{A().toast?.('Project storage is not available')}}
function exportPanel(){setTimeout(projects);return outCmds().map(c=>`<button data-cmd="${c.id}">${c.label}</button>`).join(' ')+'<p><label>Project name<br><input class="pname"></label></p><button data-pj="save">Save project</button><h6>Saved projects</h6><div class="pj"></div>'}
async function project(act,name){try{
if(act=='save'){const n=$('.pname').value.trim()||BOARDS[bid][0];if(armed!=='s'+n&&await tx('readonly',s=>s.get(n))){armed='s'+n;return A().toast?.('Tap again to replace that project')}await tx('readwrite',s=>s.put({name:n,board:bid,objs:objs(),fill:fill[bid]||{}}));armed=null;A().toast?.('Project saved');return projects()}
if(act=='del'){if(armed!=='d'+name){armed='d'+name;return A().toast?.('Tap again to confirm')}await tx('readwrite',s=>s.delete(name));armed=null;return projects()}
const p=await tx('readonly',s=>s.get(name));if(!p)return;if((art[p.board]||[]).length&&armed!=='o'+name){armed='o'+name;return A().toast?.('Tap again to replace the current design')}
art[p.board]=p.objs;fill[p.board]=p.fill;keepArt();save(FK,fill);sel=armed=null;pick='art:'+p.board;draw()}catch{A().toast?.('Could not '+act+' the project')}}
function shapes(c,v){const[,bw,bh]=BOARDS[bid];if(!objs().includes(sel))sel=null;
c.save();c.translate(v.x,v.y);c.scale(v.z,v.z);c.save();c.beginPath();c.rect(0,0,bw,bh);c.clip();
for(const o of objs()){if(o.hide)continue;c.save();c.globalAlpha=o.op??1;c.translate(o.x,o.y);c.rotate(o.r);c.fillStyle=o.fill||(o.type=='text'?'#222':'#c7774e');c.strokeStyle=o.sc||'#000';c.lineWidth=+o.sw||0;
if(o.sh){const k=v.z*(v.out?1:devicePixelRatio||1);c.shadowColor='#0007';c.shadowBlur=16*k;c.shadowOffsetY=8*k}
const edge=()=>{if(o.sw>0){c.shadowColor='transparent';c.stroke()}};
if(o.type=='rect'){c.beginPath();c.rect(-o.w/2,-o.h/2,o.w,o.h);c.fill();edge()}
else if(o.type=='ellipse'){c.beginPath();c.ellipse(0,0,o.w/2,o.h/2,0,0,7);c.fill();edge()}
else if(o.type=='line'){c.beginPath();c.rect(-o.w/2,-3,o.w,6);c.fill();edge()}
else if(o.type=='text'){const L=merge(o.text).split('\n'),s=o.h/L.length/1.2;c.font=s+'px '+(o.font||'sans-serif');const al=o.al||'left',tx=al=='center'?0:al=='right'?o.w/2:-o.w/2;c.textAlign=al;c.textBaseline='middle';L.forEach((t,n)=>{const ty=-o.h/2+s*1.2*(n+.5);if(o.sw>0){c.save();c.shadowColor='transparent';c.lineWidth=o.sw*2;c.lineJoin='round';c.strokeText(t,tx,ty,o.w);c.restore()}c.fillText(t,tx,ty,o.w)})}
else{let m=imgs[o.src];if(!m){m=imgs[o.src]=new Image();m.onload=paint;m.src=o.src}if(m.complete&&m.naturalWidth){picture_draw(c,m,o);c.beginPath();c.rect(-o.w/2,-o.h/2,o.w,o.h);edge()}}
c.restore()}
c.restore();c.strokeStyle='#e0218a';c.lineWidth=1/v.z;for(const[a,t]of v.out?[]:guides){c.beginPath();c.moveTo(a?0:t,a?t:0);c.lineTo(a?bw:t,a?t:bh);c.stroke()}if(!v.out&&sel&&!sel.hide){const H=handles(sel),s=spin(sel,v.z),n=8/v.z;c.strokeStyle='#2680eb';c.lineWidth=1.5/v.z;c.beginPath();H.forEach((h,i)=>c[i?'lineTo':'moveTo'](h.x,h.y));c.closePath();c.stroke();c.fillStyle='#2680eb';if(free(sel)){H.forEach(h=>c.fillRect(h.x-n/2,h.y-n/2,n,n));c.beginPath();c.arc(s.x,s.y,n/1.5,0,7);c.fill()}}
c.restore()}
const world=ev=>{const v=views[bid];return[(ev.offsetX-v.x)/v.z,(ev.offsetY-v.y)/v.z]};
const hit=(x,y)=>[...objs()].reverse().find(o=>{if(o.hide||o.lock)return false;const[a,b]=turn(x-o.x,y-o.y,-o.r);return Math.abs(a)<=o.w/2&&Math.abs(b)<=Math.max(o.h/2,8/views[bid].z)});
function typing(o){const v=views[bid],t=document.createElement('textarea');t.className='ed';t.value=o.text;t.setAttribute('aria-label','Text');t.style.left=Math.max(24,v.x+(o.x-o.w/2)*v.z)+'px';t.style.top=Math.max(24,v.y+(o.y-o.h/2)*v.z)+'px';
const size=o.h/String(o.text||' ').split('\n').length;
t.oninput=()=>{o.text=t.value;o.h=size*t.value.split('\n').length;keepArt();paint()};
t.onkeydown=ev=>{if(ev.key=='Escape'){ev.preventDefault();ev.stopPropagation();t.blur()}};
t.onblur=()=>{if(!o.text.trim()){const n=objs().indexOf(o);if(n>=0)objs().splice(n,1);keepArt();paint()}setTimeout(()=>t.remove())};
$('.work').append(t);t.focus();t.select()}
function picture(){const f=document.createElement('input');f.type='file';f.accept='image/*';f.hidden=true;root.append(f);f.onchange=async()=>{f.remove();try{const b=await createImageBitmap(f.files[0]),k=Math.min(1,1200/Math.max(b.width,b.height)),m=document.createElement('canvas');m.width=b.width*k;m.height=b.height*k;m.getContext('2d').drawImage(b,0,0,m.width,m.height);
const[,bw,bh]=BOARDS[bid],s=Math.min(1,bw*.8/m.width,bh*.8/m.height);sel={type:'image',src:m.toDataURL('image/webp',.85),x:bw/2,y:bh/2,w:m.width*s,h:m.height*s,r:0};objs().push(sel);keepArt();tool='select';draw()}catch{A().toast?.('Could not open that image')}};f.click()}
const toolCmds=()=>TOOLS.map(([id,label,icon,shortcut])=>({id,label,icon,shortcut,on:tool==id,enabled:()=>true,run:()=>{if(id=='image')return picture();tool=id;draw()}})).concat({id:'del',label:'Delete shape',icon:'🗑',shortcut:'Delete',enabled:()=>!!sel&&!sel.lock,run:()=>{if(armed!==sel){armed=sel;return A().toast?.('Tap again to confirm')}const gone=mates(sel);art[bid]=objs().filter(o=>!gone.includes(o));sel=armed=null;keepArt();draw()}});
function bar(){const v=S.find(s=>s.id==cur).view(pick);CMDS=v.cmds.concat(tabCmds(),wsCmds(),[panel,close]);panes(v);tools()}
function bind(){let d=null;
cv.onpointerdown=ev=>{if(ev.button>1)return;ev.preventDefault();document.activeElement?.blur();const v=views[bid],[x,y]=world(ev),near=p=>Math.hypot(p.x-x,p.y-y)*v.z<10;cv.setPointerCapture(ev.pointerId);armed=0;
if(tool=='select'&&ev.button==0){if(sel&&free(sel)&&near(spin(sel,v.z))){d={k:'spin'};return}const h=sel&&free(sel)&&handles(sel).find(near);
if(h){const[ax,ay]=turn(-h.sx*sel.w/2,-h.sy*sel.h/2,sel.r);d={k:'size',h,ax:sel.x+ax,ay:sel.y+ay,ratio:sel.w/sel.h};return}
const o=hit(x,y);sel=o||null;d=o?{k:'move',dx:o.x-x,dy:o.y-y}:{k:'pan',x:ev.clientX,y:ev.clientY};paint();bar()}
else if(ev.button==1)d={k:'pan',x:ev.clientX,y:ev.clientY};
else if(ev.button==0)d={k:'new',x,y}};
cv.onpointermove=ev=>{if(!d)return;const v=views[bid],[x,y]=world(ev);
if(d.k=='pan'){v.x+=ev.clientX-d.x;v.y+=ev.clientY-d.y;d.x=ev.clientX;d.y=ev.clientY}
else if(d.k=='move'){const mx=x+d.dx-sel.x,my=y+d.dy-sel.y;mates(sel).forEach(o=>{o.x+=mx;o.y+=my});if(ev.altKey)guides=[];else snap(mates(sel))}
else if(d.k=='spin'){sel.r=Math.atan2(y-sel.y,x-sel.x)+Math.PI/2;if(ev.shiftKey)sel.r=Math.round(sel.r/(Math.PI/12))*Math.PI/12}
else if(d.k=='size'){let[a,b]=turn(x-d.ax,y-d.ay,-sel.r);a=d.h.sx*Math.max(8,a*d.h.sx);b=d.h.sy*Math.max(8,b*d.h.sy);if(sel.type=='image'||sel.type=='text')b=d.h.sy*Math.abs(a)/d.ratio;
sel.w=Math.abs(a);if(sel.type!='line')sel.h=Math.abs(b);const[cx,cy]=turn(a/2,b/2,sel.r);sel.x=d.ax+cx;sel.y=d.ay+cy}
else if(tool!='text'){const dx=x-d.x,dy=y-d.y;if(!d.o){if(Math.hypot(dx,dy)*v.z<4)return;d.o=sel={type:tool,r:0};objs().push(sel)}
Object.assign(d.o,tool=='line'?{x:d.x+dx/2,y:d.y+dy/2,w:Math.hypot(dx,dy),h:6,r:Math.atan2(dy,dx)}:{x:d.x+dx/2,y:d.y+dy/2,w:Math.abs(dx),h:Math.abs(dy)})}
paint()};
cv.onpointerup=cv.onpointercancel=()=>{if(!d)return;const n=d;d=null;guides=[];paint();if(n.k=='new'){
if(tool=='text'){sel={type:'text',text:'Text',x:n.x+100,y:n.y+30,w:200,h:60,r:0};objs().push(sel)}
else if(!n.o){sel={type:tool,x:n.x,y:n.y,w:200,h:tool=='line'?6:140,r:0};objs().push(sel)}
const made=tool;tool='select';keepArt();draw();if(made=='text')typing(sel)}else keepArt()};
cv.ondblclick=ev=>{const o=hit(...world(ev));if(o?.type=='text'){sel=o;paint();typing(o)}}}
S.push({id:'design',name:'Design',items:()=>Object.entries(BOARDS).map(([k,[n,w,h]])=>({id:'art:'+k,g:'Artboards',t:n,s:w+' × '+h})),
view(key){const k=key.split(':')[1],b=key.startsWith('art:')&&BOARDS[k];if(!b)return null;const cmd=(id,label,icon,shortcut,run)=>({id,label,icon,shortcut,enabled:()=>true,run});
bid=k;return{title:b[0],art:k,rows:[['Width',b[1]+' px'],['Height',b[2]+' px']],cmds:[...toolCmds(),...layCmds(),...outCmds(),cmd('zin','Zoom in','＋','+',()=>zoom(views[k].z*1.25)),cmd('zout','Zoom out','－','-',()=>zoom(views[k].z/1.25)),cmd('z100','Actual size','◎','1',()=>zoom(1)),cmd('zfit','Fit','⤢','0',()=>{delete views[k];paint()})]}}});
const PK='atlas_studio_plans';let plans=load(PK).list;if(!Array.isArray(plans)||!plans.length)plans=[{id:'1',name:'Plan 1',els:[]}];
let pc=null,pl=null,ps=null,pt='select',draft=[],hover=null,parm=null;const pv={};
const keepP=()=>{hist('plan',planMap());return save(PK,{list:plans})},sn=n=>Math.round(n*2)/2;
const area=P=>Math.abs(P.reduce((s,p,i)=>{const q=P[(i+1)%P.length];return s+p[0]*q[1]-q[0]*p[1]},0))/2;
const segs=el=>el.t=='wall'?[[el.a,el.b]]:el.t=='room'?el.p.map((p,i)=>[p,el.p[(i+1)%el.p.length]]):[];
function near(x,y){let best=null;for(const el of pl.els)for(const[a,b]of segs(el)){const dx=b[0]-a[0],dy=b[1]-a[1],k=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1))),px=a[0]+k*dx,py=a[1]+k*dy,d=Math.hypot(x-px,y-py);if(!best||d<best.d)best={d,x:px,y:py,a:Math.atan2(dy,dx),el}}return best}
function inside(P,x,y){let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[c,d]=P[j];if(b>y!=d>y&&x<(c-a)*(y-b)/(d-b)+a)r=!r}return r}
function phit(x,y){const z=pv[pl.id].z,L=[...pl.els].reverse(),o=L.find(e=>e.t=='pin'&&!pl.off?.[e.kind]&&Math.hypot(e.x-x,e.y-y)*z<14)||L.find(e=>(e.t=='door'||e.t=='window')&&Math.hypot(e.x-x,e.y-y)<=e.w/2)||L.find(e=>e.t=='label'&&Math.hypot(e.x-x,e.y-y)*z<30);if(o)return o;const n=near(x,y);return n&&n.d*z<8?n.el:L.find(e=>e.t=='room'&&inside(e.p,x,y))||null}
const PINS={asset:['Asset','A','#2680eb',/asset/i],meter:['Meter','M','#0f9d58',/meter|^readings$/i],fault:['Fault','!','#d93025',/ticket|fault|complaint/i],photo:['Photo','P','#8e44ad',/photo/i]};
const recs=k=>related(PINS[k][3],x=>typeof x=='object').map((x,i)=>({x,id:String(x.id??i),name:x.name||x.title||x.category||x.text||x.label||PINS[k][0]+' '+(i+1)}));
function pinPanel(o){const L=recs(o.kind),r=L.find(x=>x.id==o.rec);
return`<p><label>${PINS[o.kind][0]} record<br><select data-pr><option value="">Not linked</option>${L.map(x=>`<option value="${e(x.id)}"${x.id==o.rec?' selected':''}>${e(x.name)}</option>`).join('')}</select></label></p>`+(L.length?'':`<p>No ${PINS[o.kind][0].toLowerCase()} records found.</p>`)+(r?'<h6>Record</h6>'+Object.entries(r.x).filter(([k,v])=>k!='id'&&v!==''&&v!=null&&typeof v!='object').map(([k,v])=>String(v).startsWith('data:image/')?`<img alt="Photo" src="${e(v)}" style="max-width:100%">`:`<p><small>${e(k)}</small><br>${e(v)}</p>`).join(''):o.rec?'<p>The linked record no longer exists.</p>':'')}
const layerBox=()=>'<h6>Pin layers</h6>'+Object.entries(PINS).map(([k,[n,,col]])=>`<label style="display:block;color:${col}"><input type="checkbox" data-k="${k}"${pl.off?.[k]?'':' checked'}> ${n}s</label>`).join('');
function pPaint(){if(!pc?.isConnected||!pc.clientWidth)return;const W=pc.clientWidth,H=pc.clientHeight,R=devicePixelRatio||1,c=pc.getContext('2d'),v=pv[pl.id]||(pv[pl.id]={z:60,x:80,y:80}),X=x=>v.x+x*v.z,Y=y=>v.y+y*v.z;
pc.width=W*R;pc.height=H*R;c.scale(R,R);c.fillStyle='#fff';c.fillRect(0,0,W,H);
const g=v.z<20?5:v.z<50?1:.5;c.lineWidth=1;for(const[o,len,vert]of[[v.x,W,1],[v.y,H,0]])for(let n=Math.ceil(-o/v.z/g)*g;o+n*v.z<len;n+=g){const q=o+n*v.z;c.strokeStyle=n%1?'#f0f0f0':'#ddd';c.beginPath();c.moveTo(vert?q:0,vert?0:q);c.lineTo(vert?q:W,vert?H:q);c.stroke()}
const line=(a,b)=>{c.beginPath();c.moveTo(X(a[0]),Y(a[1]));c.lineTo(X(b[0]),Y(b[1]));c.stroke()};
c.textAlign='center';c.textBaseline='middle';c.lineCap='round';
for(const el of pl.els){const on=el===ps,col=on?'#2680eb':'#222';c.strokeStyle=c.fillStyle=col;
if(el.t=='room'){c.beginPath();el.p.forEach((p,i)=>c[i?'lineTo':'moveTo'](X(p[0]),Y(p[1])));c.closePath();c.fillStyle=on?'#2680eb22':'#c7774e18';c.fill()}
c.lineWidth=Math.max(3,.15*v.z);segs(el).forEach(([a,b])=>{line(a,b);const L=Math.hypot(b[0]-a[0],b[1]-a[1]);c.fillStyle='#777';c.font='11px sans-serif';c.fillText(L.toFixed(1)+' m',X((a[0]+b[0])/2),Y((a[1]+b[1])/2)-12)})}
for(const el of pl.els){const col=el===ps?'#2680eb':'#222';c.strokeStyle=c.fillStyle=col;
if(el.t=='room'){const m=el.p.reduce((s,p)=>[s[0]+p[0]/el.p.length,s[1]+p[1]/el.p.length],[0,0]);c.font='bold 13px sans-serif';c.fillText(el.name||'Room',X(m[0]),Y(m[1])-8);c.font='12px sans-serif';c.fillText(area(el.p).toFixed(1)+' m²',X(m[0]),Y(m[1])+9)}
else if(el.t=='label'){c.font='13px sans-serif';c.fillText(el.text||'Label',X(el.x),Y(el.y))}
else if(el.t=='door'||el.t=='window'){const w=el.w*v.z;c.save();c.translate(X(el.x),Y(el.y));c.rotate(el.a);c.fillStyle='#fff';c.fillRect(-w/2,-.12*v.z,w,.24*v.z);c.lineWidth=2;
if(el.t=='window'){c.strokeRect(-w/2,-.08*v.z,w,.16*v.z);c.beginPath();c.moveTo(-w/2,0);c.lineTo(w/2,0);c.stroke()}else{c.beginPath();c.moveTo(-w/2,0);c.lineTo(-w/2,-w);c.arc(-w/2,0,w,-Math.PI/2,0);c.stroke()}c.restore()}}
for(const el of pl.els)if(el.t=='pin'&&!pl.off?.[el.kind]){const[,letter,col]=PINS[el.kind];c.beginPath();c.arc(X(el.x),Y(el.y),11,0,7);c.fillStyle=col;c.fill();if(el===ps){c.lineWidth=3;c.strokeStyle='#222';c.stroke()}c.fillStyle='#fff';c.font='bold 12px sans-serif';c.fillText(letter,X(el.x),Y(el.y))}
if(draft.length){c.strokeStyle='#e0218a';c.lineWidth=2;const P=hover?[...draft,hover]:draft;P.slice(1).forEach((p,i)=>line(P[i],p));c.fillStyle='#e0218a';draft.forEach(p=>c.fillRect(X(p[0])-4,Y(p[1])-4,8,8))}
c.strokeStyle=c.fillStyle='#222';c.lineWidth=2;c.beginPath();c.moveTo(16,H-16);c.lineTo(16+v.z,H-16);c.stroke();c.font='11px sans-serif';c.fillText('1 m',16+v.z/2,H-26)}
function finishRoom(){if(draft.length>2&&area(draft)>0){ps={t:'room',p:draft,name:'Room '+(pl.els.filter(e=>e.t=='room').length+1)};pl.els.push(ps);keepP()}draft=[];hover=null;draw()}
function pMount(){$('.work').innerHTML='<canvas aria-label="Floor plan"></canvas>';pc=$('.work canvas');let d=null;
const at=ev=>{const v=pv[pl.id];return[(ev.offsetX-v.x)/v.z,(ev.offsetY-v.y)/v.z]};
pc.onwheel=ev=>{ev.preventDefault();const v=pv[pl.id];if(ev.ctrlKey||ev.metaKey)pZoom(Math.exp(-ev.deltaY/300),ev.offsetX,ev.offsetY);else{v.x-=ev.deltaX;v.y-=ev.deltaY;pPaint()}};
pc.onpointerdown=ev=>{if(ev.button>1)return;ev.preventDefault();document.activeElement?.blur();parm=null;const[x,y]=at(ev),p=[sn(x),sn(y)];
if(ev.button==1){d={k:'pan',x:ev.clientX,y:ev.clientY};pc.setPointerCapture(ev.pointerId);return}
if(pt=='room'){const f=draft[0];if(f&&p[0]==f[0]&&p[1]==f[1])return finishRoom();const q=draft.at(-1);if(!q||q[0]!=p[0]||q[1]!=p[1])draft.push(p);return pPaint()}
if(pt=='wall'){pc.setPointerCapture(ev.pointerId);draft=[p];d={k:'wall'};return}
if(pt=='door'||pt=='window'){const n=near(x,y);if(!n||n.d>.5)return A().toast?.('Tap on a wall');ps={t:pt,x:n.x,y:n.y,a:n.a,w:pt=='door'?.9:1.2};pl.els.push(ps);pt='select';keepP();return draw()}
if(pt.startsWith('pin-')){const kind=pt.slice(4);ps={t:'pin',kind,x,y,rec:''};pl.els.push(ps);(pl.off||={})[kind]=false;pt='select';lay={tab:'Properties',closed:false};keepP();return draw()}
if(pt=='label'){ps={t:'label',x,y,text:'Label'};pl.els.push(ps);pt='select';lay={tab:'Properties',closed:false};keepP();return draw()}
pc.setPointerCapture(ev.pointerId);ps=phit(x,y);if(ps?.t=='pin')lay={tab:'Properties',closed:false};d=ps?{k:'move',x:p[0],y:p[1],o:JSON.stringify(ps)}:{k:'pan',x:ev.clientX,y:ev.clientY};pPaint();pRefresh()};
pc.onpointermove=ev=>{const[x,y]=at(ev),p=[sn(x),sn(y)],v=pv[pl.id];if(!d){if(draft.length){hover=p;pPaint()}return}
if(d.k=='pan'){v.x+=ev.clientX-d.x;v.y+=ev.clientY-d.y;d.x=ev.clientX;d.y=ev.clientY}else if(d.k=='wall')hover=p;
else{const o=JSON.parse(d.o),dx=p[0]-d.x,dy=p[1]-d.y,m=q=>[q[0]+dx,q[1]+dy];if(o.p)ps.p=o.p.map(m);else if(o.a&&o.b){ps.a=m(o.a);ps.b=m(o.b)}else{ps.x=o.x+dx;ps.y=o.y+dy}}pPaint()};
pc.onpointerup=pc.onpointercancel=()=>{if(!d)return;const n=d;d=null;if(n.k=='wall'){const a=draft[0],b=hover;draft=[];hover=null;if(a&&b&&(a[0]!=b[0]||a[1]!=b[1])){ps={t:'wall',a,b};pl.els.push(ps);keepP()}return draw()}if(n.k=='move'){keepP();pRefresh()}pPaint()};
pPaint()}
function pZoom(k,x,y){const v=pv[pl.id];if(!v)return;x??=pc.clientWidth/2;y??=pc.clientHeight/2;const z=Math.min(240,Math.max(6,v.z*k));v.x=x-(x-v.x)*z/v.z;v.y=y-(y-v.y)*z/v.z;v.z=z;pPaint()}
function pPanel(){const R=pl.els.filter(e=>e.t=='room'),f=(k,l,val)=>`<p><label>${l}<br><input data-r="${k}" value="${e(val)}"></label></p>`;
return f('plan','Plan name',pl.name)+(ps?.t=='room'?f('name','Room name',ps.name):ps?.t=='label'?f('text','Label text',ps.text):ps?.t=='door'||ps?.t=='window'?f('w','Width (m)',ps.w):ps?.t=='pin'?pinPanel(ps):'')+layerBox()+`<h6>Areas</h6>${R.map(r=>`<p>${e(r.name)}<br><small>${area(r.p).toFixed(1)} m²</small></p>`).join('')||'<p>No rooms yet.</p><button data-cmd="proom">Draw a room</button>'}<p><b>Total ${R.reduce((s,r)=>s+area(r.p),0).toFixed(1)} m²</b></p>`}
const pCmds=()=>{const c=(id,label,icon,shortcut,run,on,en=true)=>({id,label,icon,shortcut,run,on,enabled:()=>en});
return[...[['select','Select','↖','v'],['room','Room','⬠','r'],['wall','Wall','▬','a'],['door','Door','◗','d'],['window','Window','▥','n'],['label','Label','T','t'],...Object.entries(PINS).map(([k,v],i)=>['pin-'+k,v[0]+' pin',v[1],String(i+1)])].map(([id,l,i,k])=>c('p'+id,l,i,k,()=>{pt=id;draft=[];hover=null;draw()},pt==id)),
c('pdel','Delete item','🗑','Delete',()=>{if(parm!==ps){parm=ps;return A().toast?.('Tap again to confirm')}pl.els.splice(pl.els.indexOf(ps),1);ps=parm=null;keepP();draw()},undefined,!!ps),
c('pnew','New plan','＋','',()=>{const id=String(Date.now());plans.push({id,name:'Plan '+(plans.length+1),els:[]});keepP();pick='plan:'+id;draw()}),
c('pin','Zoom in','＋','+',()=>pZoom(1.25)),c('pout','Zoom out','－','-',()=>pZoom(.8)),c('pfit','Reset view','⤢','0',()=>{delete pv[pl.id];pPaint()})]};
function pRefresh(){CMDS=pCmds().concat(tabCmds(),wsCmds(),[panel,close]);tools();panes(S.find(s=>s.id=='plan').view(pick))}
S.push({id:'plan',name:'Plan',items:()=>plans.map(p=>({id:'plan:'+p.id,g:'Floor plans',t:p.name,s:p.els.filter(x=>x.t=='room').length+' rooms'})),
view(key){const p=key.startsWith('plan:')&&plans.find(x=>'plan:'+x.id==key);if(!p)return null;if(pl!==p){pl=p;ps=null;draft=[];hover=null;pt='select'}return{title:p.name,plan:1,rows:[],cmds:pCmds()}}});
addEventListener('keydown',ev=>{if(!draft.length||cur!='plan'||!document.body.classList.contains('studio'))return;if(ev.key=='Escape'){ev.preventDefault();ev.stopImmediatePropagation();draft=[];hover=null;pPaint()}else if(ev.key=='Enter'){ev.preventDefault();ev.stopImmediatePropagation();finishRoom()}},true);
const DK='atlas_studio_docs';let pages=load(DK).list;if(!Array.isArray(pages)||!pages.length)pages=[{id:'1',name:'Document 1',html:'<p><br></p>',margin:20,head:'',foot:''}];
let dc=null,ed=null,range=null,darm=null;const keepD=()=>save(DK,{list:pages});
const OKT=/^(P|DIV|BR|H1|H2|H3|B|STRONG|I|EM|U|UL|OL|LI|TABLE|TBODY|TR|TD|TH)$/;
function clean(html){const d=new DOMParser().parseFromString(String(html||''),'text/html');d.querySelectorAll('script,style,template,iframe,object').forEach(n=>n.remove());[...d.body.querySelectorAll('*')].reverse().forEach(n=>{if(!OKT.test(n.tagName))n.replaceWith(...n.childNodes);else[...n.attributes].forEach(a=>n.removeAttribute(a.name))});return d.body.innerHTML||'<p><br></p>'}
function fit(){const s=$('.sheet');if(s?.isConnected)s.style.zoom=Math.min(1,($('.work').clientWidth-32)/794)||1}
function dStore(){if(ed?.isConnected&&dc){dc.html=clean(ed.innerHTML);keepD()}}
function dPage(){const s=$('.sheet');if(!s)return;if(mt){if(!ed)preview();return}s.style.padding=dc.margin+'mm';s.querySelector('header').textContent=dc.head;s.querySelector('footer').textContent=dc.foot}
const SK='atlas_studio_signs',signs=load(SK),off=new Set();let mt='';
const FIELDS=['name','unit','rent','property','phone','date'];
const tn=id=>A().data().tenants.find(t=>String(t.id)==String(id));
const vals=t=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return{name:t.name,unit:t.unit,rent:+t.rent?A().money(+t.rent):'',property:A().data().properties.find(x=>x.id==t.property)?.name,phone:t.phone,date:`${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`}};
function merged(t){const V=vals(t),miss=new Set(),fillIn=s=>s.replace(/\{(name|unit|rent|property|phone|date)\}/g,(m,k)=>{if(V[k]===undefined||V[k]===null||V[k]===''){miss.add(k);return m}return e(V[k])});
const body=fillIn(clean(dc.html));return{body,head:fillIn(e(dc.head)),foot:fillIn(e(dc.foot)),miss:[...miss],key:body.replace(/\d{4}-\d\d-\d\d/g,'')}}
const boxes=(body,t,m)=>body.replace(/\{sign:(Tenant|Landlord)\}/g,(x,role)=>{const s=signs[dc.id+'|'+t.id+'|'+role];return`<div class="sig" data-sig="${role}">${s&&s.key==m.key?`<img alt="${role} signature" src="${e(s.img)}">`:''}<small>${role} signature</small></div>`});
function preview(){const t=tn(mt);if(!t){mt='';return dMount()}const m=merged(t);ed=null;$('.sheet .ed-body').removeAttribute('contenteditable');$('.sheet .ed-body').innerHTML=boxes(m.body,t,m);const s=$('.sheet');s.style.padding=dc.margin+'mm';s.querySelector('header').innerHTML=m.head;s.querySelector('footer').innerHTML=m.foot;
s.querySelectorAll('.sig').forEach(box=>{const c=document.createElement('canvas'),img=box.querySelector('img');c.width=300;c.height=90;c.setAttribute('aria-label',box.dataset.sig+' signs here');if(img){img.replaceWith(c);const i=new Image();i.onload=()=>c.getContext('2d').drawImage(i,0,0);i.src=img.src}else box.prepend(c);
const x=c.getContext('2d');let on=false;const at=ev=>{const r=c.getBoundingClientRect();return[(ev.clientX-r.left)*300/r.width,(ev.clientY-r.top)*90/r.height]};x.lineWidth=2;x.lineCap='round';
c.onpointerdown=ev=>{ev.preventDefault();on=true;c.setPointerCapture(ev.pointerId);x.beginPath();x.moveTo(...at(ev))};c.onpointermove=ev=>{if(on){x.lineTo(...at(ev));x.stroke()}};
c.onpointerup=()=>{if(!on)return;on=false;signs[dc.id+'|'+t.id+'|'+box.dataset.sig]={img:c.toDataURL(),key:m.key};save(SK,signs)}})}
function batch(){const L=A().data().tenants.filter(t=>!off.has(String(t.id))),ok=[],bad=[];for(const t of L){const m=merged(t);(m.miss.length?bad:ok).push([t,m])}
if(!ok.length)return A().toast?.(L.length?'Missing values: nothing to export':'Tick at least one tenant');if(bad.length)A().toast?.(bad.length+' skipped for missing values');
document.getElementById('st-print')?.remove();const box=document.createElement('div');box.id='st-print';box.innerHTML=`<style>@page{size:A4;margin:${+dc.margin||20}mm}</style>`+ok.map(([t,m])=>`<table class="pg"><thead><tr><td>${m.head}</td></tr></thead><tfoot><tr><td>${m.foot}</td></tr></tfoot><tbody><tr><td>${boxes(m.body,t,m)}</td></tr></tbody></table>`).join('');document.body.append(box);addEventListener('afterprint',()=>box.remove(),{once:true});window.print()}
function mergePanel(){const T=A().data().tenants,btn=(v,l)=>`<button data-ins="${v}">${l}</button>`;
return'<h6>Insert field</h6>'+(mt?'<p>Return to editing to insert.</p>':FIELDS.map(f=>btn('{'+f+'}',f)).join(' ')+'<h6>Signature box</h6>'+btn('{sign:Tenant}','Tenant')+' '+btn('{sign:Landlord}','Landlord'))+
`<p><label>Preview<br><select data-mt><option value="">Editing</option>${T.map(t=>`<option value="${e(t.id)}"${String(t.id)==mt?' selected':''}>${e(t.name)}</option>`).join('')}</select></label></p>`+(mt&&tn(mt)&&merged(tn(mt)).miss.length?`<p><b>Missing: ${merged(tn(mt)).miss.join(', ')}</b></p>`:'')+
'<h6>Batch export</h6>'+(T.map(t=>`<label style="display:block"><input type="checkbox" data-bt="${e(t.id)}"${off.has(String(t.id))?'':' checked'}> ${e(t.name)}</label>`).join('')||'<p>No tenants yet.</p>')+'<p><button data-batch>Export PDF</button></p><p><small>Signatures here are not sealed and clear if the text changes. For a sealed lease, use lease signing in the main app.</small></p>'}
function dMount(){$('.work').innerHTML='<div class="sheet"><header></header><div class="ed-body" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Document text"></div><footer></footer></div>';ed=$('.ed-body');ed.innerHTML=clean(dc.html);range=null;dPage();fit();
ed.oninput=dStore;ed.onpaste=ev=>{ev.preventDefault();document.execCommand('insertText',false,ev.clipboardData.getData('text/plain'))};ed.ondrop=ev=>ev.preventDefault();if(mt)preview()}
function exec(cmd,val){if(!ed?.isConnected)return;ed.focus();const s=getSelection();if(range&&ed.contains(range.commonAncestorContainer)){s.removeAllRanges();s.addRange(range)}document.execCommand(cmd,false,val);dStore()}
document.addEventListener('selectionchange',()=>{const s=getSelection();if(ed?.isConnected&&s.rangeCount&&ed.contains(s.anchorNode))range=s.getRangeAt(0).cloneRange()});
const dCmds=()=>{const c=(id,label,icon,run)=>({id,label,icon,shortcut:'',run,enabled:()=>true});
return[c('w-p','Normal text','¶',()=>exec('formatBlock','p')),c('w-h1','Heading 1','H1',()=>exec('formatBlock','h1')),c('w-h2','Heading 2','H2',()=>exec('formatBlock','h2')),c('w-b','Bold','B',()=>exec('bold')),c('w-ul','Bullet list','•',()=>exec('insertUnorderedList')),c('w-ol','Numbered list','1.',()=>exec('insertOrderedList')),c('w-table','Table','▦',()=>exec('insertHTML','<table><tbody>'+('<tr>'+'<td><br></td>'.repeat(3)+'</tr>').repeat(3)+'</tbody></table><p><br></p>')),
c('dnew','New document','＋',()=>{const id=String(Date.now());pages.push({id,name:'Document '+(pages.length+1),html:'<p><br></p>',margin:20,head:'',foot:''});keepD();pick='doc:'+id;draw()}),
c('ddel','Delete document','🗑',()=>{if(darm!==dc){darm=dc;return A().toast?.('Tap again to confirm')}pages.splice(pages.indexOf(dc),1);if(!pages.length)pages.push({id:String(Date.now()),name:'Document 1',html:'<p><br></p>',margin:20,head:'',foot:''});keepD();darm=null;shut(pick)})]};
const dPanel=()=>{const f=(k,l,type='text')=>`<p><label>${l}<br><input data-w="${k}" type="${type}" value="${e(dc[k])}"${type=='number'?' min="5" max="50"':''}></label></p>`;return f('name','Document name')+f('margin','Margins (mm)','number')+f('head','Header')+f('foot','Footer')+mergePanel()};
S.push({id:'doc',name:'Document',items:()=>pages.map(p=>({id:'doc:'+p.id,g:'Documents',t:p.name,s:''})),
view(key){const p=key.startsWith('doc:')&&pages.find(x=>'doc:'+x.id==key);if(!p)return null;if(dc!==p){dc=p;darm=null;mt=''}return{title:p.name,doc:1,rows:[],cmds:dCmds()}}});
const VK='atlas_studio_pivot',BK='atlas_studio_board';let piv={src:'tenants',rows:'property',cols:'',val:'',chart:'bar',...load(VK)},cards=load(BK).list;if(!Array.isArray(cards))cards=[];
let filt={},sortx=null,anchor=null,cardArm=null,gid='';const COL=['#2680eb','#e0218a','#0f9d58','#f2b134','#8e44ad','#d93025','#00a3bf','#795548'];
function table(src){const d=A().data(),R=(d[src]||[]).map(r=>src=='tenants'?{...r,property:d.properties.find(p=>p.id==r.property)?.name||''}:r);return{R,F:[...new Set(R.flatMap(r=>Object.keys(r).filter(k=>k!='id'&&typeof r[k]!='object'&&!String(r[k]).startsWith('data:'))))]}}
function pivot(cfg){const{R}=table(cfg.src),rk=[],ck=[],m={};for(const r of R){const a=String(r[cfg.rows]??'')||'(blank)',b=cfg.cols?String(r[cfg.cols]??'')||'(blank)':cfg.val||'Count';if(!rk.includes(a))rk.push(a);if(!ck.includes(b))ck.push(b);m[a+'\0'+b]=(m[a+'\0'+b]||0)+(cfg.val?+r[cfg.val]||0:1)}return{rk,ck,get:(a,b)=>m[a+'\0'+b]||0}}
function chart(cfg){const P=pivot(cfg);if(!P.rk.length)return'<p>No data yet.</p>';const rk=P.rk.slice(0,12),ck=P.ck.slice(0,8),n=v=>+v.toFixed(2),legend=L=>L.map((s,i)=>`<span style="margin-right:10px"><i style="display:inline-block;width:10px;height:10px;background:${COL[i%8]}"></i> ${e(s)}</span>`).join(''),cap=P.rk.length>12||P.ck.length>8?'<small>Showing the first 12 rows and 8 columns.</small>':'';
if(cfg.chart=='donut'){const T=rk.map(a=>Math.max(0,ck.reduce((s,b)=>s+P.get(a,b),0))),sum=T.reduce((a,b)=>a+b,0);if(!sum)return'<p>Nothing to show.</p>';let at=0;return`<svg class="ch" viewBox="0 0 200 200" role="img" aria-label="Donut chart">${T.map((v,i)=>{const p=v/sum*100,o=at;at+=p;return`<circle cx="100" cy="100" r="70" fill="none" stroke="${COL[i%8]}" stroke-width="36" pathLength="100" stroke-dasharray="${p} ${100-p}" stroke-dashoffset="${-o}"><title>${e(rk[i])}: ${n(v)}</title></circle>`}).join('')}<text x="100" y="105" text-anchor="middle" fill="currentColor">${n(sum)}</text></svg><div>${legend(rk.map((a,i)=>a+' ('+n(T[i])+')'))}</div>${cap}`}
const max=Math.max(1,...rk.flatMap(a=>ck.map(b=>P.get(a,b)))),W=600,H=240,step=(W-50)/rk.length,y=v=>200-Math.max(0,v)/max*180;
const marks=cfg.chart=='line'?ck.map((b,j)=>`<polyline fill="none" stroke="${COL[j%8]}" stroke-width="2" points="${rk.map((a,i)=>`${50+step*(i+.5)},${y(P.get(a,b))}`).join(' ')}"/>`+rk.map((a,i)=>`<circle cx="${50+step*(i+.5)}" cy="${y(P.get(a,b))}" r="4" fill="${COL[j%8]}"><title>${e(a)} ${e(b)}: ${n(P.get(a,b))}</title></circle>`).join('')).join(''):rk.map((a,i)=>ck.map((b,j)=>{const w=step*.8/ck.length,v=P.get(a,b);return`<rect x="${50+step*(i+.1)+w*j}" y="${y(v)}" width="${w}" height="${200-y(v)}" fill="${COL[j%8]}"><title>${e(a)} ${e(b)}: ${n(v)}</title></rect>`}).join('')).join('');
return`<svg class="ch" viewBox="0 0 ${W} ${H}" role="img" aria-label="${cfg.chart} chart"><g fill="currentColor" font-size="11"><text x="45" y="24" text-anchor="end">${n(max)}</text><text x="45" y="200" text-anchor="end">0</text>${rk.map((a,i)=>`<text x="${50+step*(i+.5)}" y="220" text-anchor="middle">${e(a.slice(0,Math.floor(step/7)||1))}</text>`).join('')}</g><path d="M50 200H${W}" stroke="#999"/>${marks}</svg><div>${legend(ck)}</div>${cap}`}
function gridHtml(){const{R,F}=table(gid);if(!R.length)return'<p>No records yet.</p><button data-gm="manage">Open Manage</button>';let L=R.filter(r=>F.every(f=>!filt[f]||String(r[f]??'').toLowerCase().includes(filt[f].toLowerCase())));if(sortx)L=[...L].sort((a,b)=>String(a[sortx.f]??'').localeCompare(String(b[sortx.f]??''),undefined,{numeric:true})*sortx.d);
return(gid=='tenants'?`<p><label>Reason for rent changes <input data-gwhy value="${e(gwhy)}"></label></p>`:'')+`<table class="gr"><thead><tr>${F.map(f=>`<th><button data-so="${e(f)}">${e(f)}${sortx?.f==f?sortx.d>0?' ↑':' ↓':''}</button><br><input data-fl="${e(f)}" value="${e(filt[f])}" aria-label="Filter ${e(f)}"></th>`).join('')}</tr></thead><tbody>${L.map((r,y)=>`<tr data-id="${e(r.id)}">${F.map((f,x)=>`<td tabindex="${x||y?-1:0}" data-x="${x}" data-y="${y}">${e(r[f])}</td>`).join('')}</tr>`).join('')}</tbody></table>`}
function pivotHtml(){const{F}=table(piv.src),opt=(k,L,none)=>`<select data-pv="${k}" aria-label="${k}">${none!==undefined?`<option value="">${none}</option>`:''}${L.map(f=>`<option value="${e(f)}"${piv[k]==f?' selected':''}>${e(f)}</option>`).join('')}</select>`,P=pivot(piv);
return`<p>Data ${opt('src',['tenants','properties'])} Chart ${opt('chart',['bar','line','donut'])}</p><p>${F.map(f=>`<span class="chip" draggable="true" data-chip="${e(f)}">${e(f)}</span>`).join('')}</p><div class="zones"><div data-zone="rows">Rows<br>${opt('rows',F)}</div><div data-zone="cols">Columns<br>${opt('cols',F,'None')}</div><div data-zone="val">Values (sum)<br>${opt('val',F,'Count')}</div></div>${chart(piv)}<table class="gr"><tr><th>${e(piv.rows)}</th>${P.ck.map(c=>`<th>${e(c)}</th>`).join('')}</tr>${P.rk.map(a=>`<tr><td>${e(a)}</td>${P.ck.map(b=>`<td>${+P.get(a,b).toFixed(2)}</td>`).join('')}</tr>`).join('')}</table>`}
const NUMS={tenants:['Tenants',d=>d.tenants.length],properties:['Properties',d=>d.properties.length],rent:['Monthly rent',d=>A().money(d.tenants.reduce((s,t)=>s+(+t.rent||0),0))],arrears:['Arrears',d=>A().money(d.tenants.reduce((s,t)=>s+(+t.arrears||0),0))]};
const boardHtml=()=>cards.length?`<div class="board" style="height:${Math.max(...cards.map(c=>c.y+c.h))+20}px">${cards.map((c,i)=>`<div class="card" data-card="${i}" style="left:${c.x}px;top:${c.y}px;width:${c.w}px;height:${c.h}px"><div class="hd">${e(c.num?NUMS[c.num][0]:c.cfg.val||'Count')}${c.num?'':' by '+e(c.cfg.rows)}<button data-cx="${i}" title="Remove card" aria-label="Remove card">✕</button></div>${c.num?`<b>${e(NUMS[c.num][1](A().data()))}</b>`:chart(c.cfg)}<span class="rs" title="Resize"></span></div>`).join('')}</div>`:'<p>No cards yet.</p><button data-cmd="v-num-rent">Add a rent card</button>';
function addCard(c){const y=cards.length?Math.max(...cards.map(k=>k.y+k.h))+10:0;cards.push({x:0,y,...c});save(BK,{list:cards});pick='data:board';draw()}
const tsv=(x1,y1,x2,y2)=>[...document.querySelectorAll('#st .gr tbody tr')].slice(y1,y2+1).map(r=>[...r.cells].slice(x1,x2+1).map(c=>c.textContent.replace(/[\t\n]/g,' ').replace(/^[=+@-]/,"'$&")).join('\t')).join('\n');
function dataMount(){const w=$('.work');w.innerHTML=gid=='pivot'?pivotHtml():gid=='board'?boardHtml():gridHtml()}
const vCmds=()=>{const c=(id,label,run)=>({id,label,icon:'',shortcut:'',run,enabled:()=>true});if(gid=='board')return Object.entries(NUMS).map(([k,[n]])=>c('v-num-'+k,'Add '+n,()=>addCard({num:k,w:220,h:110})));if(gid=='pivot')return[c('v-pin','Add chart to dashboard',()=>addCard({cfg:{...piv},w:420,h:300}))];
return[c('v-copy','Copy table',()=>{const t=[table(gid).F.join('\t'),tsv(0,0,99,1e6)].join('\n');navigator.clipboard?.writeText(t).then(()=>A().toast?.('Copied'),()=>A().toast?.('Could not copy'))}),c('v-clear','Clear filters',()=>{filt={};sortx=null;draw()})]};
const VIEWS={tenants:'Tenant grid',properties:'Property grid',pivot:'Pivot and charts',board:'Dashboard'};
S.push({id:'data',name:'Data',items:()=>Object.entries(VIEWS).map(([k,t])=>({id:'data:'+k,g:'Data',t,s:''})),
view(key){const k=key.startsWith('data:')&&key.slice(5);if(!VIEWS[k])return null;if(gid!==k){gid=k;filt={};sortx=null}return{title:VIEWS[k],data:1,rows:[],cmds:vCmds()}}});
const HX={},RX={},last={},when={};let busy=false,touched=0,ugroup=null,gt=0;
const SAFE=/^(properties|tenants|units|tickets|assets|leads|viewings|notices|listings)$/,copy=o=>o===undefined?o:JSON.parse(JSON.stringify(o)),same=(a,b)=>JSON.stringify(a??'')===JSON.stringify(b??'');
function push(scope,entry){const L=HX[scope]||(HX[scope]=[]);L.push(entry);if(L.length>50)L.shift();RX[scope]=[]}
const scopeNow=()=>!document.body.classList.contains('studio')?'store':cur=='design'?'art':cur=='plan'?'plan':cur=='doc'?'doc':'store';
function refresh(){if(document.body.classList.contains('studio'))tools()}
function hist(scope,map,quiet){for(const[k,v]of Object.entries(map)){const id=scope+k,now=JSON.stringify(v||[]),was=last[id]??'[]';last[id]=now;if(quiet||busy||now===was)continue;const L=HX[scope]||[],top=L.at(-1),t=Date.now();if(top?.k===k&&t-when[id]<400){top.after=now;RX[scope]=[]}else push(scope,{k,before:was,after:now});when[id]=t}if(!quiet)setTimeout(refresh)}
const planMap=()=>Object.fromEntries(plans.map(p=>[p.id,p.els]));
async function step(redo){const scope=scopeNow();if(scope=='doc')return exec(redo?'redo':'undo');const from=(redo?RX:HX)[scope]||[],en=from.pop();if(!en)return A().toast?.(redo?'Nothing to redo':'Nothing to undo');busy=true;
try{if(scope=='store'){const ops=redo?en.ops:[...en.ops].reverse();
const ok=ops.every(o=>{const r=store.all()[o.c]?.find(x=>x.id==o.id),want=redo?o.before:o.after;if(o.type=='update')return r&&Object.keys(o.after).every(k=>same(r[k],want[k]));return o.type==(redo?'add':'remove')?!r:!!r});
if(!ok){A().toast?.('Changed since then, so it was left alone');return}
for(const o of ops){if(o.type=='update')await store.update(o.c,o.id,copy(redo?o.after:o.before));else if((o.type=='add')==redo)await store.add(o.c,copy(o.rec));else await store.remove(o.c,o.id)}}
else{const s=redo?en.after:en.before;if(scope=='art'){art[en.k]=JSON.parse(s);sel=null;save(AK,art)}else{const p=plans.find(x=>x.id==en.k);if(p)p.els=JSON.parse(s);ps=null;save(PK,{list:plans})}last[scope+en.k]=s;when[scope+en.k]=0}
const to=redo?HX:RX;(to[scope]||=[]).push(en)}finally{busy=false;if(document.body.classList.contains('studio'))draw()}}
function record(op){if(busy||Date.now()-touched>10000)return;if(!ugroup||Date.now()-gt>600){ugroup={ops:[],sealed:false};gt=Date.now()}if(op==='seal'){ugroup.sealed=true;const ids=new Set(ugroup.ops.map(o=>o.id));HX.store=(HX.store||[]).filter(g=>g!==ugroup&&!g.ops.some(o=>ids.has(o.id)));RX.store=[];return}if(ugroup.sealed)return;ugroup.ops.push(op);if(!(HX.store||[]).includes(ugroup))push('store',ugroup);gt=Date.now();setTimeout(refresh)}
function watchStore(){if(typeof store=='undefined'||store.undoWatched)return;store.undoWatched=true;const{add,update,remove}=store;
store.add=async function(c,o){if(c=='ledger')record('seal');const had=new Set((store.all()[c]||[]));const p=add.call(this,c,o);const r=(store.all()[c]||[]).find(x=>!had.has(x));if(SAFE.test(c)&&r)record({type:'add',c,id:r.id,rec:copy(r)});return p};
store.update=async function(c,id,ch,was){const r=store.all()[c]?.find(x=>x.id==id),before=r&&Object.fromEntries(Object.keys(ch).map(k=>[k,copy({...r,...was}[k]??'')])),after=copy(ch);const p=update.call(this,c,id,ch,was);if(SAFE.test(c)&&before&&!same(before,after))record({type:'update',c,id,before,after});return p};
store.remove=async function(c,id){const r=copy(store.all()[c]?.find(x=>x.id==id));const p=remove.call(this,c,id);if(SAFE.test(c)&&r)record({type:'remove',c,id,rec:r});return p}}
for(const t of['pointerdown','keydown'])addEventListener(t,()=>touched=Date.now(),true);
addEventListener('keydown',ev=>{const k=ev.key.toLowerCase();if(!(ev.ctrlKey||ev.metaKey)||ev.altKey||(k!='z'&&k!='y')||ev.target.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName))return;ev.preventDefault();step(k=='y'||ev.shiftKey)},true);
const undoCmds=()=>{const s=scopeNow(),c=(id,label,n,redo)=>({id,label,icon:'',shortcut:'',enabled:()=>n,run:()=>step(redo)});return[c('undo','Undo (Ctrl+Z)',s=='doc'||!!HX[s]?.length,false),c('redo','Redo (Ctrl+Shift+Z)',s=='doc'||!!RX[s]?.length,true)]};
const multi=new Set();
const EDIT={tenant:[['name','Name','text'],['phone','Phone','tel'],['rent','Rent','number'],['leaseEnd','Lease ends','date']],property:[['name','Name','text'],['area','Area','text']]},COLL={tenant:'tenants',property:'properties'};
function chosen(){const d=A().data();return(multi.size>1?[...multi]:pick?[pick]:[]).map(k=>{const[type,id]=k.split(':'),r=d[COLL[type]]?.find(x=>String(x.id)==id);return r&&{type,r}}).filter(Boolean)}
function inspector(v){const L=chosen();if(!L.length)return'<p>Select a record.</p>';const many=L.length>1,same=L.every(x=>x.type==L[0].type),F=same?EDIT[L[0].type].filter(f=>!many||f[0]!='name'&&f[0]!='phone'):[];
return(many?`<p><b>${L.length} selected</b></p>`:'')+(F.length?F.map(([k,l,type])=>{const vals=[...new Set(L.map(x=>String(x.r[k]??'')))];return`<p><label>${l}<br><input data-e="${k}" type="${type}" value="${vals.length==1?e(vals[0]):''}"${vals.length>1?' placeholder="Mixed"':''}></label></p>`}).join('')+(L[0].type=='tenant'?'<p><label>Reason for rent change<br><input data-why></label></p>':'')+'<p><button data-save>Save changes</button></p>':'<p>No shared fields.</p>')+(many?'':v.rows.filter(([a])=>!F.some(f=>a.toLowerCase().startsWith(f[1].toLowerCase().split(' ')[0]))).map(([a,b])=>`<p><small>${a}</small><br>${e(b===''||b==null?'Not added':b)}</p>`).join('')+'<p><small>Ctrl+click records to edit several.</small></p>')}
async function saveFields(){const L=chosen(),why=($('[data-why]')?.value||'').trim(),jobs=[];if(typeof store=='undefined')return A().toast?.('Saving is not available');
for(const{type,r}of L){const ch={};for(const[k]of EDIT[type]){const el=$(`[data-e="${k}"]`);if(!el)continue;const raw=el.value.trim();if(el.validity.badInput)return A().toast?.('Check the values entered');if(!raw&&(L.length>1||el.defaultValue===''))continue;
if(k=='name'&&!raw)return A().toast?.('Name is required');if(k=='rent'&&!(+raw>0))return A().toast?.('Rent must be above 0');const val=k=='rent'?+raw:raw;if(String(r[k]??'')!==String(val))ch[k]=val}
if(Object.keys(ch).length)jobs.push({type,r,ch,old:r.rent})}
if(!jobs.length)return A().toast?.('Nothing to change');const rent=jobs.filter(j=>j.type=='tenant'&&'rent'in j.ch);
if(rent.length&&(why.length<5||typeof seal!='function'))return A().toast?.('Give a reason for the rent change (5+ characters)');
for(const j of jobs){await store.update(COLL[j.type],j.r.id,j.ch);if(rent.includes(j))await seal('Price',j.r.id,`Rent ${A().money(+j.old||0)} to ${A().money(j.ch.rent)}: ${why}`)}
A().toast?.(rent.length?'Saved. Rent change sealed':'Saved');draw()}
const geo=o=>'<p>'+[['x','X',o.x],['y','Y',o.y],['w','Width',o.w],['h','Height',o.h],['r','Angle',o.r*180/Math.PI]].map(([k,l,v])=>`<label style="display:inline-block;width:45%;margin-right:4%">${l}<br><input type="number" data-g="${k}" value="${Math.round(v)}"></label>`).join('')+'</p>';
const ticked=()=>[...new Set([...marks].filter(o=>objs().includes(o)).flatMap(mates))].filter(o=>!o.lock);
const shared=L=>`<p><b>${L.length} layers ticked</b></p>`+[['fill','Fill','color','#c7774e'],['sc','Stroke','color','#000000'],['sw','Stroke width','number',0],['op','Opacity %','number',100]].map(([k,l,t,def])=>{const v=[...new Set(L.map(o=>k=='op'?Math.round((o.op??1)*100):o[k]??def))];return`<p><label>${l}<br><input type="${t}" data-mm="${k}" value="${v.length==1?e(v[0]):t=='color'?def:''}"${v.length>1?' placeholder="Mixed"':''}></label></p>`}).join('');
const TYPE={tenants:'tenant',properties:'property'},canEdit=f=>!!EDIT[TYPE[gid]]?.some(x=>x[0]==f);let gwhy='';
function check(k,raw){let v=String(raw).trim().replace(/^'(?=[=+@-])/,'');if(k=='name'&&!v)return{bad:'Name is required'};if(k=='rent'){v=+v.replace(/,/g,'');return v>0?{v}:{bad:'Rent must be above 0'}}
if(k=='leaseEnd'&&v&&!(/^\d{4}-\d\d-\d\d$/.test(v)&&!isNaN(Date.parse(v))&&new Date(v).toISOString().startsWith(v)))return{bad:'Use dates as YYYY-MM-DD'};return{v}}
async function gridSave(cells,at){if(typeof store=='undefined')return A().toast?.('Saving is not available');const jobs=new Map();let skipped=0,bad='';
for(const c of cells){if(!canEdit(c.f)){skipped++;continue}const r=A().data()[gid].find(x=>String(x.id)==c.id),x=check(c.f,c.raw);if(!r)continue;if(x.bad){bad=x.bad;skipped++;continue}if(String(r[c.f]??'')===String(x.v))continue;const j=jobs.get(c.id)||{r,ch:{},old:r.rent};j.ch[c.f]=x.v;jobs.set(c.id,j)}
const J=[...jobs.values()],rent=J.filter(j=>'rent'in j.ch&&gid=='tenants');
if(rent.length&&(gwhy.trim().length<5||typeof seal!='function'))return A().toast?.('Give a reason for rent changes first (5+ characters)');
const coll=gid;for(const j of J){await store.update(coll,j.r.id,j.ch);if(rent.includes(j))await seal('Price',j.r.id,`Rent ${A().money(+j.old||0)} to ${A().money(j.ch.rent)}: ${gwhy.trim()}`)}
A().toast?.(bad?bad+'. '+J.length+' row(s) saved':skipped?J.length+' row(s) saved, '+skipped+' cell(s) skipped':J.length?'Saved':'Nothing to change');
dataMount();tools();if(at){const td=$(`.gr td[data-x="${at[0]}"][data-y="${at[1]}"]`)||$(`.gr td[data-x="${at[0]}"]`);if(td){td.tabIndex=0;td.focus()}}}
const cellInfo=td=>({id:td.parentElement.dataset.id,f:table(gid).F[td.dataset.x]});
function editCell(td,first){const c=cellInfo(td);if(!canEdit(c.f))return A().toast?.('This column cannot be edited here');const old=td.textContent,inp=document.createElement('input');inp.className='cell';inp.value=first??old;inp.setAttribute('aria-label',c.f);td.textContent='';td.append(inp);inp.focus();if(first===undefined)inp.select();let done=false;
const end=(keep,down)=>{if(done)return;done=true;const v=inp.value,x=+td.dataset.x,y=+td.dataset.y;td.textContent=old;if(keep&&v!==old)gridSave([{...c,raw:v}],down===undefined?null:[x,y+down]);else if(down!==undefined)td.focus()};
inp.onkeydown=ev=>{ev.stopPropagation();if(ev.key=='Enter'){ev.preventDefault();end(true,1)}else if(ev.key=='Escape'){ev.preventDefault();end(false,0)}};inp.onblur=()=>end(true)}
const root=document.createElement('div'),open=document.createElement('button');root.id='st';open.id='st-open';open.textContent='◫';open.title='Studio';open.setAttribute('aria-label','Open Studio');
const e=v=>A().esc(v??'');
root.innerHTML='<aside><div class="sw"></div><select class="wsp" aria-label="Workspace"></select><input type="search" placeholder="Filter" aria-label="Filter"><div class="ls"></div></aside><main><div class="tb" role="toolbar"></div><div class="dt"></div><div class="rail" role="toolbar" aria-label="Tools"></div><div class="work"></div></main><section class="pn" aria-label="Panels"><div class="tabs"></div><div class="pb"></div></section><div class="pal" role="dialog" aria-label="Commands"><input type="text" placeholder="Type a command" aria-label="Command"><div class="pl"></div></div><div class="cm" role="menu"></div>';
const $=s=>root.querySelector(s);
const close={id:'close',label:'Close Studio',icon:'✕',shortcut:'Esc',enabled:()=>true,run:()=>toggle(false)};
function cmdBtn(c){return `<button data-cmd="${c.id}" class="${c.id=='close'?'x':''}" title="${e(c.label)}${c.shortcut?' ('+e(c.shortcut)+')':''}" ${c.enabled()?'':'disabled'}${c.on!==undefined?` aria-pressed="${c.on}"`:''}>${c.icon?c.icon+' ':''}${e(c.label)}</button>`}
const OK='atlas_studio_tabs';let docs=load(OK),tabs=Array.isArray(docs.open)?docs.open:[];pick=docs.pick||'';if(pick.startsWith('art:'))cur='design';if(pick.startsWith('plan:'))cur='plan';if(pick.startsWith('doc:'))cur='doc';if(pick.startsWith('data:'))cur='data';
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
const I={undo:'M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3',redo:'M15 14l5-5-5-5M20 9H10a6 6 0 000 12h3','w-p':'M13 4v16M17 4v16M19 4H10a4 4 0 000 8h3','w-h1':'M4 6v12M12 6v12M4 12h8M17 10l3-2v10','w-h2':'M3 6v12M10 6v12M3 12h7M15 10a3 2 0 015 1c0 2-5 4-5 7h6','w-b':'M7 5h6a3.5 3.5 0 010 7H7zM7 12h7a3.5 3.5 0 010 7H7z','w-ul':'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01','w-ol':'M10 6h10M10 12h10M10 18h10M4 4h1v5M4 15h2l-2 4h2','w-table':'M4 5h16v14H4zM4 10h16M4 15h16M10 5v14M15 5v14',dnew:'M6 3h8l5 5v13H6zM12 11v6M9 14h6',ddel:'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',select:'M5 3l14 8-6 2-3 6z',text:'M5 6V4h14v2M12 4v16M9 20h6',rect:'M4 6h16v12H4z',ellipse:'M12 4a8 8 0 100 16 8 8 0 000-16z',line:'M5 19L19 5',image:'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01',
proom:'M4 9l8-6 8 6v11H4z',pwall:'M3 7h18v10H3zM9 7v5M15 12v5M3 12h18',pdoor:'M6 21V3h12v18M3 21h18M14 12h.01',pwindow:'M4 4h16v16H4zM12 4v16M4 12h16',plabel:'M3 12V4h8l10 10-8 8zM7.5 8h.01','ppin-asset':'M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8','ppin-meter':'M4 18a9 9 0 1116 0zM12 15l4-4','ppin-fault':'M12 4l9 16H3zM12 10v4M12 17h.01','ppin-photo':'M4 8h4l2-3h4l2 3h4v11H4zM12 10a3.5 3.5 0 100 7 3.5 3.5 0 000-7z',
del:'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',pdel:'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',group:'M4 4h10v10H4zM10 10h10v10H10z',ungroup:'M3 3h7v7H3zM14 14h7v7h-7z',fwd:'M12 20V4M6 10l6-6 6 6',bwd:'M12 4v16M6 14l6 6 6-6',zin:'M12 5v14M5 12h14',pin:'M12 5v14M5 12h14',zout:'M5 12h14',pout:'M5 12h14',zfit:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',pfit:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',pnew:'M6 3h8l5 5v13H6zM12 11v6M9 14h6',open:'M7 17L17 7M9 7h8v8',edit:'M4 20l4-1L19 8l-3-3L5 16z',close:'M6 6l12 12M18 6L6 18',menu:'M4 6h16M4 12h16M4 18h16'};
const svg=id=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${I[id]}"/></svg>`;
const RAIL=/^(select|text|rect|ellipse|line|image|proom|pwall|pdoor|pwindow|plabel|pselect|ppin-.*|w-.*)$/,HIDE=/^(tabclose|tableft|tabright|wssave|wsreset|panel|z100|xpng|xjpg|xpdf)$/;
I.pselect=I.select;
function tools(){CMDS=[...undoCmds(),...CMDS.filter(c=>c.id!='undo'&&c.id!='redo')];
const b=(c,label)=>`<button data-cmd="${c.id}" class="${c.id=='close'?'x':label||!I[c.id]?'lb':'ic'}" title="${e(c.label)}${c.shortcut?' ('+e(c.shortcut)+')':''}" aria-label="${e(c.label)}" ${c.enabled()?'':'disabled'}${c.on!==undefined?` aria-pressed="${c.on}"`:''}>${I[c.id]?svg(c.id):''}${label||!I[c.id]?`<span>${e(c.label)}</span>`:''}</button>`,L=CMDS.filter(c=>!HIDE.test(c.id));
$('.rail').innerHTML=L.filter(c=>RAIL.test(c.id)).map(c=>b(c)).join('');
$('.tb').innerHTML=`<button data-menu class="lb" title="Menu (Ctrl+K)">${svg('menu')}<span>Menu</span></button>`+L.filter(c=>!RAIL.test(c.id)).map(c=>b(c,c.id.startsWith('view'))).join('');
$('.wsp').hidden=cur!='manage'}
function draw(){wsDraw();const st=S.find(s=>s.id==cur)||S[0];if(pick&&!st.view(pick))pick='';if(pick&&!tabs.includes(pick))tabs.push(pick);keep();strip(st);const L=st.items().filter(cur=='manage'?WS[ws][2]:()=>true).filter(i=>(i.t+' '+i.s).toLowerCase().includes(q));
$('.sw').innerHTML=S.map(s=>`<button data-st="${s.id}" aria-pressed="${s.id==cur}">${e(s.name)}</button>`).join('');
$('.ls').innerHTML=L.map((i,n)=>(i.g!=L[n-1]?.g?`<h6>${e(i.g)}</h6>`:'')+`<button data-pick="${e(i.id)}" class="${i.d?'sub':''}" aria-pressed="${i.id==pick}">${e(i.t)}<br><small>${e(i.s)}</small></button>`).join('')||'<h6>Nothing found</h6>';
const v=pick&&st.view(pick);
CMDS=(v?v.cmds:[]).concat(cur=='manage'?viewCmds():[],tabCmds(),wsCmds(),[panel,close]);
tools();
$('.work').classList.toggle('art',!!(v?.art||v?.plan||v?.doc||v?.data));$('.work').innerHTML=cur=='manage'&&mode!='details'?alt():v?`<h2>${e(v.title)}</h2><dl>${v.rows.map(([a,b])=>`<dt>${a}</dt><dd>${e(b===''||b==null?'Not added':b)}</dd>`).join('')}</dl>`:'<p>Select a record from the list.</p>';panes(v);if(v?.art)mount(v.art);if(v?.plan)pMount();if(v?.doc)dMount();if(v?.data)dataMount();$('.work').classList.toggle('datav',!!v?.data);$('.work').classList.toggle('paper',!!v?.doc)}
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
for(const type of['click','input','change'])root.addEventListener(type,ev=>{const t=ev.target.closest('[data-l]');if(!t)return;const k=t.dataset.l,o=k=='op'?sel:objs()[t.dataset.n];if(!o)return;
if(type=='click'){if(k=='sel')sel=o;else if(k=='hide'||k=='lock'){const on=!o[k];mates(o).forEach(x=>x[k]=on);keepArt()}else return;draw()}
else if(type=='input'){if(k=='op'){mates(o).forEach(x=>x.op=t.value/100);keepArt();paint()}else if(k=='name'){o.name=t.value;keepArt()}}
else if(k=='mark')t.checked?marks.add(o):marks.delete(o)});
for(const type of['click','input'])root.addEventListener(type,ev=>{const t=ev.target.closest('[data-s]');if(!t||!sel||(type=='click')!=(t.tagName=='BUTTON'))return;const k=t.dataset.s,v=t.tagName=='BUTTON'?t.dataset.v:t.value;
if(k=='to')return alignTo(v);mates(sel).forEach(o=>o[k]=k=='sw'?+v:v);keepArt();type=='click'?draw():paint()});
for(const type of['click','input'])root.addEventListener(type,ev=>{const t=ev.target.closest('[data-m]');if(!t||sel?.type!='image'||(type=='click')!=(t.tagName=='BUTTON'))return;const k=t.dataset.m;
if(k=='reset'){for(const c of['cl','ct_','cr','cb'])crop(sel,c,0);delete sel.br;delete sel.ct;delete sel.st;keepArt();return draw()}
if(/^c(l|r|b|t_)$/.test(k)){crop(sel,k,+t.value);t.value=sel[k]}else sel[k]=+t.value;keepArt();paint()});
root.addEventListener('click',ev=>{const t=ev.target.closest('[data-tp]');if(t)applyTpl(+t.dataset.tp)});
root.addEventListener('input',ev=>{const t=ev.target.closest('[data-f]');if(!t)return;const f=fill[bid]||(fill[bid]={}),k=t.dataset.f;f[k]=t.value;
if(k=='rec'){const d=A().data(),[type,id]=t.value.split(':'),x=(type=='tenant'?d.tenants:d.properties).find(r=>r.id==id),p=type=='tenant'?d.properties.find(q=>q.id==x?.property):x;f.property=p?.name||'';f.unit=type=='tenant'?x?.unit||'':'';f.rent=type=='tenant'?x?.rent||'':'';save(FK,fill);return draw()}
save(FK,fill);paint()});
root.addEventListener('click',ev=>{const t=ev.target.closest('[data-pj]');if(t)project(t.dataset.pj,t.dataset.n)});
root.addEventListener('input',ev=>{const t=ev.target.closest('[data-r]');if(!t)return;const k=t.dataset.r;if(k=='plan')pl.name=t.value;else if(!ps)return;else if(k=='w'){const n=+t.value;if(!(n>=.3&&n<=10))return;ps.w=n}else ps[k]=t.value;keepP();pPaint()});
root.addEventListener('input',ev=>{const t=ev.target;if(t.matches('[data-k]')){(pl.off||={})[t.dataset.k]=!t.checked;if(ps?.kind==t.dataset.k&&!t.checked)ps=null;keepP();pRefresh();pPaint()}else if(t.matches('[data-pr]')&&ps?.t=='pin'){ps.rec=t.value;keepP();pRefresh()}});
root.addEventListener('mousedown',ev=>{if(cur=='doc'&&ev.target.closest('.rail button'))ev.preventDefault()});
root.addEventListener('input',ev=>{const t=ev.target.closest('[data-w]');if(!t||!dc)return;const k=t.dataset.w;if(k=='margin'){const n=+t.value;if(!(n>=5&&n<=50))return;dc.margin=n}else dc[k]=t.value;keepD();dPage()});
root.addEventListener('mousedown',ev=>{if(ev.target.closest('[data-ins]'))ev.preventDefault()});
root.addEventListener('click',ev=>{const t=ev.target.closest('[data-ins]');if(t)exec('insertText',t.dataset.ins);else if(ev.target.closest('[data-batch]'))batch()});
root.addEventListener('change',ev=>{const t=ev.target;if(t.matches('[data-mt]')){dStore();mt=t.value;draw()}else if(t.matches('[data-bt]'))t.checked?off.delete(t.dataset.bt):off.add(t.dataset.bt)});
root.addEventListener('click',ev=>{const t=ev.target.closest('[data-so],[data-cx],[data-gm]');if(!t||cur!='data')return;if(t.dataset.so){const f=t.dataset.so;sortx={f,d:sortx?.f==f?-sortx.d:1};dataMount()}else if(t.dataset.gm){cur='manage';pick='';draw()}else{const c=cards[t.dataset.cx];if(cardArm!==c){cardArm=c;return A().toast?.('Tap again to remove')}cards.splice(cards.indexOf(c),1);save(BK,{list:cards});dataMount()}});
root.addEventListener('input',ev=>{const t=ev.target;if(!t.matches('[data-fl]'))return;const f=t.dataset.fl,at=t.selectionStart;filt[f]=t.value;dataMount();const n=[...root.querySelectorAll('[data-fl]')].find(x=>x.dataset.fl==f);n?.focus();n?.setSelectionRange(at,at)});
const setPiv=(k,v)=>{piv[k]=v;if(k=='src'){piv.cols=piv.val='';piv.rows=table(v).F[0]||''}save(VK,piv);dataMount()};
root.addEventListener('change',ev=>{if(ev.target.matches('[data-pv]'))setPiv(ev.target.dataset.pv,ev.target.value)});
root.addEventListener('dragstart',ev=>{const c=ev.target.closest?.('[data-chip]');if(c)ev.dataTransfer.setData('field',c.dataset.chip)});
root.addEventListener('dragover',ev=>{if(ev.target.closest('[data-zone]'))ev.preventDefault()});
root.addEventListener('drop',ev=>{const z=ev.target.closest('[data-zone]'),f=ev.dataTransfer.getData('field');if(z&&f){ev.preventDefault();setPiv(z.dataset.zone,f)}});
root.addEventListener('keydown',ev=>{const td=ev.target.closest('.gr td[data-x]'),m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[ev.key];if(!td||!m)return;const n=root.querySelector(`.gr td[data-x="${+td.dataset.x+m[0]}"][data-y="${+td.dataset.y+m[1]}"]`);if(!n)return;ev.preventDefault();if(ev.shiftKey)anchor||=td;else anchor=null;td.tabIndex=-1;n.tabIndex=0;n.focus();mark(n)});
function mark(n){const a=anchor?.isConnected?anchor:n,X=[+a.dataset.x,+n.dataset.x].sort((p,q)=>p-q),Y=[+a.dataset.y,+n.dataset.y].sort((p,q)=>p-q);root.querySelectorAll('.gr td[data-x]').forEach(c=>c.classList.toggle('in',c.dataset.x>=X[0]&&+c.dataset.x<=X[1]&&+c.dataset.y>=Y[0]&&+c.dataset.y<=Y[1]));return[X[0],Y[0],X[1],Y[1]]}
root.addEventListener('copy',ev=>{const td=document.activeElement?.closest?.('.gr td[data-x]');if(!td)return;ev.preventDefault();ev.clipboardData.setData('text/plain',tsv(...mark(td)))});
root.addEventListener('pointerdown',ev=>{const el=ev.target.closest('.card');if(!el||ev.target.closest('button'))return;const size=ev.target.closest('.rs'),c=cards[el.dataset.card];if(!size&&!ev.target.closest('.hd'))return;ev.preventDefault();const sx=ev.clientX,sy=ev.clientY,o={...c};el.setPointerCapture(ev.pointerId);
el.onpointermove=m=>{const dx=m.clientX-sx,dy=m.clientY-sy,q=v=>Math.round(v/10)*10;if(size){c.w=Math.max(160,q(o.w+dx));c.h=Math.max(90,q(o.h+dy))}else{c.x=Math.max(0,q(o.x+dx));c.y=Math.max(0,q(o.y+dy))}Object.assign(el.style,{left:c.x+'px',top:c.y+'px',width:c.w+'px',height:c.h+'px'})};
el.onpointerup=el.onpointercancel=()=>{el.onpointermove=el.onpointerup=null;save(BK,{list:cards});dataMount()}});
root.addEventListener('click',ev=>{const t=ev.target.closest('button[data-pick]');if(cur!='manage'){multi.clear();return}if(t&&(ev.ctrlKey||ev.metaKey)){ev.stopPropagation();const id=t.dataset.pick;if(!multi.size&&pick)multi.add(pick);multi.has(id)?multi.delete(id):multi.add(id);pick=[...multi].at(-1)||'';lay={tab:'Properties',closed:false};draw();root.querySelectorAll('.ls [data-pick],.work [data-pick]').forEach(b=>b.setAttribute('aria-pressed',multi.has(b.dataset.pick)))}else if(t||ev.target.closest('button[data-st]'))multi.clear()},true);
root.addEventListener('click',ev=>{if(ev.target.closest('[data-save]'))saveFields()});
root.addEventListener('keydown',ev=>{if(ev.key=='Enter'&&ev.target.matches('[data-e],[data-why]'))saveFields()});
root.addEventListener('change',ev=>{const t=ev.target;if(t.matches('[data-g]')&&sel&&!sel.lock){const k=t.dataset.g,n=+t.value;if(t.value===''||!isFinite(n)||((k=='w'||k=='h')&&n<8))return draw();if(k=='r')sel.r=n*Math.PI/180;else sel[k]=n;keepArt();paint()}else if(t.matches('[data-mm]')&&t.value!==''){const k=t.dataset.mm;ticked().forEach(o=>o[k]=k=='op'?Math.min(100,Math.max(0,+t.value))/100:k=='sw'?Math.max(0,+t.value):t.value);keepArt();paint()}else if(t.matches('[data-l=mark]')){bid&&panes(S.find(s=>s.id==cur).view(pick))}});
root.addEventListener('dblclick',ev=>{const td=ev.target.closest('.gr td[data-x]');if(td&&cur=='data'&&!td.querySelector('input'))editCell(td)});
root.addEventListener('keydown',ev=>{const td=ev.target;if(cur!='data'||!td.matches?.('.gr td[data-x]')||ev.ctrlKey||ev.metaKey||ev.altKey)return;if(ev.key=='Enter'||ev.key=='F2'){ev.preventDefault();editCell(td)}else if(ev.key.length==1){ev.preventDefault();ev.stopPropagation();editCell(td,ev.key)}},true);
root.addEventListener('input',ev=>{if(ev.target.matches('[data-gwhy]'))gwhy=ev.target.value});
root.addEventListener('paste',ev=>{const td=document.activeElement;if(cur!='data'||!td?.matches('.gr td[data-x]'))return;ev.preventDefault();const F=table(gid).F,rows=[...root.querySelectorAll('.gr tbody tr')],x=+td.dataset.x,y=+td.dataset.y,cells=[];
ev.clipboardData.getData('text/plain').replace(/\r/g,'').replace(/\n$/,'').split('\n').forEach((line,j)=>line.split('\t').forEach((raw,i)=>{const tr=rows[y+j],f=F[x+i];if(tr&&f)cells.push({id:tr.dataset.id,f,raw})}));gridSave(cells,[x,y])});
root.addEventListener('contextmenu',ev=>{if(ev.target.closest('input,textarea,[contenteditable]'))return;const li=ev.target.closest('.ls button[data-pick]');if(li){pick=li.dataset.pick;draw()}if(!CMDS.length)return;ev.preventDefault();cmShow(ev.clientX,ev.clientY)});
addEventListener('click',ev=>{if(root.classList.contains('cm-on')&&!ev.target.closest('.cm'))cmHide()});
addEventListener('keydown',ev=>{if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()=='k'&&document.body.classList.contains('studio')){ev.preventDefault();ev.stopPropagation();palToggle(!root.classList.contains('pal-on'))}},true);
addEventListener('keydown',ev=>{if(!document.body.classList.contains('studio')||root.classList.contains('pal-on')||root.classList.contains('cm-on')||ev.ctrlKey||ev.metaKey||ev.altKey)return;const tg=(ev.target.tagName||'').toLowerCase();if(ev.target.isContentEditable||tg=='input'||tg=='textarea'||tg=='select')return;const c=CMDS.find(x=>x.shortcut&&(x.shortcut.length==1||x.shortcut=='Delete')&&x.shortcut.toLowerCase()==ev.key.toLowerCase());if(c&&c.enabled()){if(c.id!='image')ev.preventDefault();run(c.id)}});
addEventListener('keydown',ev=>{if(ev.key=='Escape'&&!ev.target.matches?.('textarea.ed,.ed-body,.cell')){if(root.classList.contains('cm-on'))return cmHide();if(root.classList.contains('pal-on'))return palToggle(false);if(document.body.classList.contains('studio')&&!document.body.classList.contains('sh'))toggle(false)}},true);
addEventListener('hashchange',()=>{if(document.body.classList.contains('studio'))draw()});
hist('art',art,true);hist('plan',planMap(),true);watchStore();document.body.append(open,root);new ResizeObserver(()=>{paint();pPaint();fit()}).observe($('.work'))})();
