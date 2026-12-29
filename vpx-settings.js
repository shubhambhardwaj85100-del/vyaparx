
(()=>{
const host=document.createElement('div');document.body.appendChild(host);
const root=host.attachShadow({mode:'open'});
const rs=n=>'₹'+n.toLocaleString('en-IN',{maximumFractionDigits:2});
const num=n=>n.toLocaleString('en-IN',{maximumFractionDigits:3});
const get=(k,d)=>{try{return localStorage.getItem(k)??d}catch{return d}};
const set=(k,v)=>{try{localStorage.setItem(k,v);return true}catch{return false}};
const words=n=>{const a=['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'],t=['','','Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
const w=x=>x<20?a[x]:x<100?t[x/10|0]+' '+a[x%10]:x<1000?a[x/100|0]+' Hundred '+w(x%100):x<1e5?w(x/1000|0)+' Thousand '+w(x%1000):x<1e7?w(x/1e5|0)+' Lakh '+w(x%1e5):w(Math.floor(x/1e7))+' Crore '+w(x%1e7);
return (w(n)||'Zero').replace(/\s+/g,' ').trim()};

// [name, fields "Label:default", function]
const T=[
['GST calculator','Amount:1000|GST %:18',([a,g])=>`GST ${rs(a*g/100)}, total ${rs(a*(1+g/100))}`],
['Reverse GST','Total with GST:1180|GST %:18',([a,g])=>`Base ${rs(a/(1+g/100))}, GST ${rs(a-a/(1+g/100))}`],
['Profit margin','Cost price:800|Selling price:1000',([c,s])=>`Profit ${rs(s-c)}, margin ${num((s-c)/s*100)}%, markup ${num((s-c)/c*100)}%`],
['Discount','Price:1000|Discount %:10',([p,d])=>`Final ${rs(p*(1-d/100))}, saving ${rs(p*d/100)}`],
['Bulk order total','Unit price:250|Quantity:100|MOQ:50',([p,q,m])=>q<m?`Minimum ${num(m)} units chahiye`:`Total ${rs(p*q)}`],
['Business loan EMI','Loan:500000|Yearly interest %:12|Months:36',([p,y,n])=>{const r=y/1200,e=r?p*r/(1-(1+r)**-n):p/n;return `EMI ${rs(e)}, total interest ${rs(e*n-p)}`}],
['Break-even units','Fixed cost:50000|Price per unit:500|Cost per unit:300',([f,p,v])=>p>v?`${num(Math.ceil(f/(p-v)))} units bechne honge`:'Price, cost se zyada hona chahiye'],
['Reorder point','Daily sales:20|Lead time days:7|Safety stock:50',([d,l,s])=>`${num(d*l+s)} units bachne par order karein`],
['CBM calculator','Length cm:100|Width cm:50|Height cm:40|Boxes:10',([l,w,h,n])=>`${num(l*w*h*n/1e6)} CBM`],
['Volumetric weight','Length cm:50|Width cm:40|Height cm:30|Actual kg:8',([l,w,h,a])=>`Volumetric ${num(l*w*h/5000)} kg, chargeable ${num(Math.max(a,l*w*h/5000))} kg (divisor 5000)`],
['Freight estimate','Weight kg:500|Distance km:300|Rate per ton-km:5',([w,d,r])=>`Andaazan ${rs(w/1000*d*r)}`],
['Weight converter','Kilograms:100',([k])=>`${num(k*2.20462)} lb, ${num(k/100)} quintal, ${num(k/1000)} ton`],
['Currency converter','Foreign amount:100|Aaj ka rate (₹):85',([a,r])=>`${rs(a*r)} (aapke diye rate par)`],
['Amount in words','Amount (₹):125000',([a])=>`Rupees ${words(Math.floor(a))} Only`],
['Payment due date','Invoice date:date|Credit days:30',([d,n])=>{const x=new Date(d);x.setDate(x.getDate()+ +n);return 'Due: '+x.toDateString()}],
['GSTIN format check','GSTIN:text',([g])=>/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(g.trim().toUpperCase())?'Format sahi hai (registration GST portal par verify karein)':'Format galat hai'],
['WhatsApp inquiry','Mobile (10 digit):text|Message:text',([m,t])=>/^\d{10}$/.test(m)?{link:`https://wa.me/91${m}?text=${encodeURIComponent(t)}`,text:'WhatsApp kholein'}:'10 digit number daalein'],
['Quotation maker','Buyer name:text|Item:text|Quantity:1|Rate:100|GST %:18',([b,i,q,r,g])=>`QUOTATION\nBuyer: ${b}\nItem: ${i}\n${q} x ${rs(+r)}\nGST: ${rs(q*r*g/100)}\nTotal: ${rs(q*r*(1+g/100))}`],
['Business notes','Note:note',([n])=>set('vpx-note',n)?'Note is browser mein save ho gaya':'Save nahi ho paya'],
['Text size','Size % (80–130):100',([s])=>{s=Math.min(130,Math.max(80,s));document.documentElement.style.fontSize=s+'%';set('vpx-size',s);return `Text size ${s}%`}],
['Share VyaparX','',()=>{const u=location.href.split('#')[0];return {link:'https://wa.me/?text='+encodeURIComponent('VyaparX B2B Marketplace: '+u),text:'WhatsApp par share karein'}}]
];
const size=get('vpx-size');if(size)document.documentElement.style.fontSize=size+'%';

root.innerHTML=`<style>
*{box-sizing:border-box;font-family:system-ui,sans-serif}
.fab{position:fixed;right:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:9998;border:0;border-radius:30px;padding:12px 18px;background:#1546a0;color:#fff;font-size:15px;cursor:pointer}
dialog{width:min(420px,94vw);max-height:85vh;border:0;border-radius:14px;padding:16px;background:#fff;color:#14213d}
dialog::backdrop{background:#0008}
header{display:flex;justify-content:space-between;align-items:center}
button,input,textarea,a{font-size:16px}
.t,.x,.go{display:block;width:100%;text-align:left;margin-top:8px;padding:12px;border:1px solid #8886;border-radius:8px;background:none;color:inherit;cursor:pointer}
.x{width:auto;margin:0}.go{text-align:center;background:#1546a0;color:#fff}
label{display:block;margin-top:10px}
input,textarea{width:100%;padding:10px;margin-top:4px;border:1px solid #8888;border-radius:8px;background:none;color:inherit}
output{display:block;margin-top:12px;white-space:pre-wrap;font-weight:600}a{color:inherit}
@media(prefers-color-scheme:dark){dialog{background:#141c2e;color:#eef2ff}}
</style><button class="fab">⚙️ Settings</button><dialog><header><b></b><button class="x" aria-label="Close">✕</button></header><main></main></dialog>`;
const $=s=>root.querySelector(s),dlg=$('dialog'),main=$('main');
const el=(tag,props,parent)=>parent.appendChild(Object.assign(document.createElement(tag),props));
function menu(){$('b').textContent='Settings: 21 business tools';main.textContent='';
T.forEach(t=>el('button',{className:'t',textContent:t[0],onclick:()=>open(t)},main))}
function open([name,fields,run]){$('b').textContent=name;main.textContent='';
el('button',{className:'t',textContent:'‹ Saare tools',onclick:menu},main);
const inputs=(fields?fields.split('|'):[]).map(f=>{const [label,d]=f.split(':'),l=el('label',{textContent:label},main);
if(d==='note')return el('textarea',{rows:6,value:get('vpx-note','')},l);
const type=d==='date'?'date':d==='text'?'text':'number';
return el('input',{type,value:type==='number'?d:type==='date'?new Date().toLocaleDateString('en-CA'):''},l)});
let out;
el('button',{className:'go',textContent:name==='Business notes'?'Save':'Result dekhein',onclick:()=>{
const v=inputs.map(i=>i.type==='number'?parseFloat(i.value):i.value);
out.textContent='';
if(v.some((x,i)=>inputs[i].type==='number'?!(x>=0):inputs[i].type==='date'&&!x)){out.textContent='Sahi values bharein';return}
const r=run(v);
if(typeof r==='object')el('a',{href:r.link,target:'_blank',rel:'noopener',textContent:r.text},out);
else out.textContent=/NaN|∞|Infinity/.test(r)?'Sahi values bharein':r}},main);
out=el('output',{},main)}
$('.fab').onclick=()=>{menu();dlg.showModal()};
$('.x').onclick=()=>dlg.close();
})();

// Mobile menu aur WhatsApp button
(()=>{
const WHATSAPP=[['8510047874','WhatsApp: Shubham Bhardwaj (CEO)'],['7290818830','WhatsApp: Reshmi Kaushik (Vice President)']];
const nav=document.querySelector('header nav'),theme=document.getElementById('themeToggle');
if(nav&&theme){
const css=document.createElement('style');
css.textContent='#vpxMenu{display:none}@media(max-width:767px){#vpxMenu{display:block;padding:8px 12px;font-size:20px}header nav.vpx-open{display:flex!important;position:absolute;top:64px;left:0;right:0;flex-direction:column;align-items:stretch;padding:16px;background:#fff;box-shadow:0 8px 16px #0004}.dark header nav.vpx-open{background:#020617}}';
document.head.appendChild(css);
const b=document.createElement('button');b.id='vpxMenu';b.type='button';b.textContent='☰';b.setAttribute('aria-label','Menu');
theme.before(b);
b.onclick=()=>nav.classList.toggle('vpx-open');
nav.onclick=()=>nav.classList.remove('vpx-open');
}
const grid=document.getElementById('productGrid');
if(grid){
const add=()=>[...grid.children].forEach(card=>{
const title=card.querySelector('h3');
if(!title||card.querySelector('.vpx-wa'))return;
WHATSAPP.forEach(([number,label])=>{
const a=document.createElement('a');a.className='vpx-wa';a.target='_blank';a.rel='noopener';a.textContent=label;
a.href='https://wa.me/91'+number+'?text='+encodeURIComponent('Namaste, mujhe "'+title.textContent+'" ke baare mein jaankari chahiye.');
a.style.cssText='display:block;text-align:center;margin-top:8px;padding:10px;border-radius:12px;background:#0f7a3d;color:#fff;font-size:14px;font-weight:600';
card.appendChild(a)})});
new MutationObserver(add).observe(grid,{childList:true});add();
}
})();

// Footer mein team
(()=>{
const footer=document.querySelector('footer');
if(!footer)return;
const box=document.createElement('div');
box.style.cssText='max-width:80rem;margin:20px auto 70px;font-size:14px;line-height:2';
[['Shubham Bhardwaj','CEO & Owner','8510047874'],['Reshmi Kaushik','Vice President & Business Partner','7290818830']].forEach(([name,role,number])=>{
const p=document.createElement('p'),a=document.createElement('a');
p.textContent=name+', '+role+': ';
a.href='tel:+91'+number;a.textContent='+91 '+number;a.style.color='#6366f1';
p.appendChild(a);box.appendChild(p)});
footer.appendChild(box);
})();

// Orders aur RFQ Firestore mein save karna
window.addEventListener('load',async()=>{
try{
const base='https://www.gstatic.com/firebasejs/10.12.2/firebase-';
const [{getApp},{getAuth},{getFirestore,collection,addDoc,serverTimestamp}]=await Promise.all(['app','auth','firestore'].map(n=>import(base+n+'.js')));
const app=getApp(),auth=getAuth(app),db=getFirestore(app);
const val=id=>document.getElementById(id).value.trim();
const ready=()=>{
if(auth.currentUser)return true;
alert('Pehle Google se login karein');
window.closeModal('orderModal');window.openAuthModal('buyer');return false};
const phone=()=>{
const p=(prompt('Aapka 10 digit mobile number (contact ke liye):')||'').trim();
if(/^\d{10}$/.test(p))return p;
alert('Sahi 10 digit number daalein');return null};
const save=(name,data)=>addDoc(collection(db,name),{...data,uid:auth.currentUser.uid,email:auth.currentUser.email,name:auth.currentUser.displayName||'',createdAt:serverTimestamp()})
.catch(e=>{console.error(e);alert('Request server par save nahi hui. Kripya WhatsApp par message karein.')});

const order=window.confirmOrder;
window.confirmOrder=()=>{
if(!ready())return;
const p=phone();if(!p)return;
order();
save('orders',{code:document.getElementById('generatedCode').textContent,product:document.getElementById('orderProdTitle').textContent,quantity:Number(val('orderQty'))||1,city:val('orderCity')||'Faridabad',phone:p})};

const rfq=window.submitRFQ;
window.submitRFQ=e=>{
e.preventDefault();
if(!ready())return;
const p=phone();if(!p)return;
const data={product:val('rfqProduct'),quantity:val('rfqQty'),city:val('rfqCity'),phone:p};
rfq(e);save('rfqs',data)};
}catch(e){console.error('Firestore load nahi hua',e)}
});
