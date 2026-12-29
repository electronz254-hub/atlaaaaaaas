/* Step 98: features live in features/<name>.js and load when first opened.
   To add one: write the file (it sets V.<name>), add it to LIST here and to FILES in sw.js, in both apps. */
const FEAT=(()=>{const LIST={/* name:'Screen title' */},state={};
function add(name,title){
 const wait=()=>{if(!state[name]){state[name]=1;const s=document.createElement('script');s.src='features/'+name+'.js';
   const done=()=>{if(V[name]===wait){state[name]=0;V[name]=fail;s.remove()}route(true)};s.onload=s.onerror=done;document.body.appendChild(s)}
  return[title,'<p class="foot">Loading\u2026</p>']};
 const fail=()=>{V[name]=wait;return[title,'<p class="foot">Could not load this feature. Connect once, then open it again.</p>']};
 V[name]=wait}
for(const[n,t]of Object.entries(LIST))add(n,t);return{add}})();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
