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
$('.tabs').innerHTML=(lay.closed?'':(cur=='design'?[...TABS,'Layers']:TABS).map(n=>`<button data-tab="${n}" aria-pressed="${n==lay.tab}">${n}</button>`).join(''))+`<button data-cmd="panel" title="Toggle panels (p)" aria-expanded="${!lay.closed}">${lay.closed?'‹':'›'}</button>`;
let h='';
if(!lay.closed){if(!v)h=none('Select a record.');
else if(cur=='design'&&lay.tab=='Layers')h=layers();
else if(cur=='design'&&lay.tab=='Properties'&&sel&&!sel.lock)h=style();
else if(lay.tab=='Properties'||lay.tab=='Layers')h=v.rows.map(([a,b])=>`<p><small>${a}</small><br>${e(b===''||b==null?'Not added':b)}</p>`).join('');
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
const objs=()=>Array.isArray(art[bid])?art[bid]:(art[bid]=[]),keepArt=()=>save(AK,art);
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
return`<p><label>Fill <input type="color" data-s="fill" value="${e(o.fill||(o.type=='text'?'#222222':'#c7774e'))}"></label></p>
<p><label>Stroke <input type="color" data-s="sc" value="${e(o.sc||'#000000')}"></label><br><label>Stroke width<br><input type="range" min="0" max="40" data-s="sw" value="${+o.sw||0}"></label></p>
<p>${btn('sh',o.sh?'':'1','Shadow',!!o.sh)}</p>`+(o.type=='text'?`<p><label>Font<br><select data-s="font">${FONTS.map(f=>`<option${f==(o.font||'sans-serif')?' selected':''}>${f}</option>`).join('')}</select></label></p><p>Text ${['left','center','right'].map(a=>btn('al',a,a,(o.al||'left')==a)).join(' ')}</p>`:'')+`<p>Align on artboard<br>${['left','center','right','top','middle','bottom'].map(a=>btn('to',a,a,false)).join(' ')}</p>`}
function shapes(c,v){const[,bw,bh]=BOARDS[bid];if(!objs().includes(sel))sel=null;
c.save();c.translate(v.x,v.y);c.scale(v.z,v.z);c.save();c.beginPath();c.rect(0,0,bw,bh);c.clip();
for(const o of objs()){if(o.hide)continue;c.save();c.globalAlpha=o.op??1;c.translate(o.x,o.y);c.rotate(o.r);c.fillStyle=o.fill||(o.type=='text'?'#222':'#c7774e');c.strokeStyle=o.sc||'#000';c.lineWidth=+o.sw||0;
if(o.sh){const k=v.z*(devicePixelRatio||1);c.shadowColor='#0007';c.shadowBlur=16*k;c.shadowOffsetY=8*k}
const edge=()=>{if(o.sw>0){c.shadowColor='transparent';c.stroke()}};
if(o.type=='rect'){c.beginPath();c.rect(-o.w/2,-o.h/2,o.w,o.h);c.fill();edge()}
else if(o.type=='ellipse'){c.beginPath();c.ellipse(0,0,o.w/2,o.h/2,0,0,7);c.fill();edge()}
else if(o.type=='line'){c.beginPath();c.rect(-o.w/2,-3,o.w,6);c.fill();edge()}
else if(o.type=='text'){const L=String(o.text).split('\n'),s=o.h/L.length/1.2;c.font=s+'px '+(o.font||'sans-serif');const al=o.al||'left',tx=al=='center'?0:al=='right'?o.w/2:-o.w/2;c.textAlign=al;c.textBaseline='middle';L.forEach((t,n)=>{const ty=-o.h/2+s*1.2*(n+.5);if(o.sw>0){c.save();c.shadowColor='transparent';c.lineWidth=o.sw*2;c.lineJoin='round';c.strokeText(t,tx,ty,o.w);c.restore()}c.fillText(t,tx,ty,o.w)})}
else{let m=imgs[o.src];if(!m){m=imgs[o.src]=new Image();m.onload=paint;m.src=o.src}if(m.complete&&m.naturalWidth){c.drawImage(m,-o.w/2,-o.h/2,o.w,o.h);c.beginPath();c.rect(-o.w/2,-o.h/2,o.w,o.h);edge()}}
c.restore()}
c.restore();c.strokeStyle='#e0218a';c.lineWidth=1/v.z;for(const[a,t]of guides){c.beginPath();c.moveTo(a?0:t,a?t:0);c.lineTo(a?bw:t,a?t:bh);c.stroke()}if(sel&&!sel.hide){const H=handles(sel),s=spin(sel,v.z),n=8/v.z;c.strokeStyle='#2680eb';c.lineWidth=1.5/v.z;c.beginPath();H.forEach((h,i)=>c[i?'lineTo':'moveTo'](h.x,h.y));c.closePath();c.stroke();c.fillStyle='#2680eb';if(free(sel)){H.forEach(h=>c.fillRect(h.x-n/2,h.y-n/2,n,n));c.beginPath();c.arc(s.x,s.y,n/1.5,0,7);c.fill()}}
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
function bar(){const v=S.find(s=>s.id==cur).view(pick);CMDS=v.cmds.concat(tabCmds(),wsCmds(),[panel,close]);panes(v);$('.tb').innerHTML='<button data-menu title="Menu">☰ Menu</button>'+CMDS.map(cmdBtn).join('')}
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
bid=k;return{title:b[0],art:k,rows:[['Width',b[1]+' px'],['Height',b[2]+' px']],cmds:[...toolCmds(),...layCmds(),cmd('zin','Zoom in','＋','+',()=>zoom(views[k].z*1.25)),cmd('zout','Zoom out','－','-',()=>zoom(views[k].z/1.25)),cmd('z100','Actual size','◎','1',()=>zoom(1)),cmd('zfit','Fit','⤢','0',()=>{delete views[k];paint()})]}}});
const root=document.createElement('div'),open=document.createElement('button');root.id='st';open.id='st-open';open.textContent='◫';open.title='Studio';open.setAttribute('aria-label','Open Studio');
const e=v=>A().esc(v??'');
root.innerHTML='<aside><div class="sw"></div><select class="wsp" aria-label="Workspace"></select><input type="search" placeholder="Filter" aria-label="Filter"><div class="ls"></div></aside><main><div class="tb" role="toolbar"></div><div class="dt"></div><div class="work"></div></main><section class="pn" aria-label="Panels"><div class="tabs"></div><div class="pb"></div></section><div class="pal" role="dialog" aria-label="Commands"><input type="text" placeholder="Type a command" aria-label="Command"><div class="pl"></div></div><div class="cm" role="menu"></div>';
const $=s=>root.querySelector(s);
const close={id:'close',label:'Close Studio',icon:'✕',shortcut:'Esc',enabled:()=>true,run:()=>toggle(false)};
function cmdBtn(c){return `<button data-cmd="${c.id}" class="${c.id=='close'?'x':''}" title="${e(c.label)}${c.shortcut?' ('+e(c.shortcut)+')':''}" ${c.enabled()?'':'disabled'}${c.on!==undefined?` aria-pressed="${c.on}"`:''}>${c.icon?c.icon+' ':''}${e(c.label)}</button>`}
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
for(const type of['click','input','change'])root.addEventListener(type,ev=>{const t=ev.target.closest('[data-l]');if(!t)return;const k=t.dataset.l,o=k=='op'?sel:objs()[t.dataset.n];if(!o)return;
if(type=='click'){if(k=='sel')sel=o;else if(k=='hide'||k=='lock'){const on=!o[k];mates(o).forEach(x=>x[k]=on);keepArt()}else return;draw()}
else if(type=='input'){if(k=='op'){mates(o).forEach(x=>x.op=t.value/100);keepArt();paint()}else if(k=='name'){o.name=t.value;keepArt()}}
else if(k=='mark')t.checked?marks.add(o):marks.delete(o)});
for(const type of['click','input'])root.addEventListener(type,ev=>{const t=ev.target.closest('[data-s]');if(!t||!sel||(type=='click')!=(t.tagName=='BUTTON'))return;const k=t.dataset.s,v=t.tagName=='BUTTON'?t.dataset.v:t.value;
if(k=='to')return alignTo(v);mates(sel).forEach(o=>o[k]=k=='sw'?+v:v);keepArt();type=='click'?draw():paint()});
root.addEventListener('contextmenu',ev=>{if(ev.target.closest('input,textarea'))return;const li=ev.target.closest('.ls button[data-pick]');if(li){pick=li.dataset.pick;draw()}if(!CMDS.length)return;ev.preventDefault();cmShow(ev.clientX,ev.clientY)});
addEventListener('click',ev=>{if(root.classList.contains('cm-on')&&!ev.target.closest('.cm'))cmHide()});
addEventListener('keydown',ev=>{if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()=='k'&&document.body.classList.contains('studio')){ev.preventDefault();ev.stopPropagation();palToggle(!root.classList.contains('pal-on'))}},true);
addEventListener('keydown',ev=>{if(!document.body.classList.contains('studio')||root.classList.contains('pal-on')||root.classList.contains('cm-on')||ev.ctrlKey||ev.metaKey||ev.altKey)return;const tg=(ev.target.tagName||'').toLowerCase();if(tg=='input'||tg=='textarea'||tg=='select')return;const c=CMDS.find(x=>x.shortcut&&(x.shortcut.length==1||x.shortcut=='Delete')&&x.shortcut.toLowerCase()==ev.key.toLowerCase());if(c&&c.enabled()){if(c.id!='image')ev.preventDefault();run(c.id)}});
addEventListener('keydown',ev=>{if(ev.key=='Escape'&&!ev.target.matches?.('textarea.ed')){if(root.classList.contains('cm-on'))return cmHide();if(root.classList.contains('pal-on'))return palToggle(false);if(document.body.classList.contains('studio')&&!document.body.classList.contains('sh'))toggle(false)}},true);
addEventListener('hashchange',()=>{if(document.body.classList.contains('studio'))draw()});
document.body.append(open,root);new ResizeObserver(paint).observe($('.work'))})();
