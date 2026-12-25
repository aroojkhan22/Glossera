const $=s=>document.querySelector(s), list=(d,k)=>[...new Set(d.map(x=>x[k]))], num=x=>x.toLocaleString('en-US'), cash=x=>'$'+num(x), pct=x=>(x*100).toFixed(1)+'%',sum=(d,k)=>d.reduce((a,b)=>a+b[k],0)
const icon=(name,size=18)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+shapes[name].map(([t,a])=>'<'+t+' '+Object.entries(a).map(([k,v])=>k+'="'+v+'"').join(' ')+'/>').join('')+'</svg>'
const cats=['Skincare','Makeup','Fragrance','Haircare'],colors=['#8655d0','#ef94b4','#f5bf86','#8dc9bd'],names=['Cloud Dew Serum','Peony Lip Oil','Amber Veil Eau de Parfum','Silk Repair Oil','Petal Skin Tint','Moon Milk Cleanser','Iris Hair Mask','Fig Blossom Mist']
const tabs=['Overview','Products','Orders','Returns'],metrics=['Net sales','Gross profit','Orders','Return rate'],months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
let tab=0,metric=0,page=0,search='',sort=0,now,prev,filtered,series
const stats=d=>[sum(d,'NetSales'),sum(d,'GrossProfit'),d.length,d.length?sum(d,'Returned')/d.length:0]
const fmt=(x,k)=>k===3?pct(x):k===2?num(x):cash(x)
const rows=(year)=>orders.filter(r=>r.Date.startsWith(year)&&(!$('#cat').value||r.Category===$('#cat').value)&&(!$('#channel').value||r.Channel===$('#channel').value)&&(!+$('#period').value||Math.ceil(+r.Date.slice(5,7)/3)===+$('#period').value))
$('#logo').innerHTML=Array.from({length:8},(_,i)=>'<ellipse cx="20" cy="10.6" rx="4.1" ry="9.1" transform="rotate('+45*i+' 20 20)"/>').join('')
$('#help').innerHTML=icon('CircleHelp',21)
$('#csv').innerHTML=icon('Download',16)+'Export CSV'
for(let [id,options] of [['cat',cats],['channel',list(orders,'Channel')]])options.forEach(x=>$('#'+id).add(new Option(x,x)))
$('nav').innerHTML=tabs.map((t,i)=>'<button onclick="go('+i+')">'+icon(['LayoutDashboard','Package','ShoppingBag','RotateCcw'][i])+t+'</button>').join('')
function go(i){tab=i;page=0;search='';render();window.scrollTo(0,0)}
document.querySelectorAll('.filters select').forEach(s=>s.onchange=()=>go(tab))
function monthly(d){return months.map((m,i)=>[m,...stats(d.filter(r=>+r.Date.slice(5,7)===i+1))]).filter((r,i)=>!+$('#period').value||Math.ceil((i+1)/3)===+$('#period').value)}
function curve(a){return a.slice(1).reduce((s,[x,y],i)=>{const [u,v]=a[i],h=(x-u)*.42;return s+' C'+(u+h)+' '+v+' '+(x-h)+' '+y+' '+x+' '+y},'M'+a[0].join(' '))}
function cards(){
 const a=stats(now),b=stats(prev)
 return '<div class="stats">'+a.map((v,i)=>{
 const diff=i===3?v-b[i]:b[i]?v/b[i]-1:0,down=diff<0,vals=series.map(r=>r[i+1]),low=Math.min(...vals),hi=Math.max(...vals)
 const path=curve(vals.map((n,j)=>[j*99/(vals.length-1),32-28*(n-low)/(hi-low||1)]))
 const tone=['#e5b6ff','#9060dc','#e988a5','#3fa895'][i]
 return '<article class="stat"><div class="line muted">'+icon(['BadgeDollarSign','ChartNoAxesCombined','ShoppingBag','RotateCcw'][i])+metrics[i]+'</div><strong>'+fmt(v,i)+'</strong><svg class="spark" viewBox="0 0 100 38" preserveAspectRatio="none"><defs><linearGradient id="g'+i+'" x2="0%" y2="100%"><stop stop-color="'+tone+'" stop-opacity=".37"/><stop offset="100%" stop-color="'+tone+'" stop-opacity="0"/></linearGradient></defs><path d="'+path+' L99 38H0Z" fill="url(#g'+i+')"/><path d="'+path+'" stroke="'+tone+'" fill="none" stroke-width="2"/></svg><span class="pill '+((i===3?diff>0:down)?'bad':'')+'">'+(i!==3&&!b[i]?'N/A':(diff?icon(down?'ArrowDownRight':'ArrowUpRight',15):'')+(Math.abs(diff)*100).toFixed(1)+(i===3?' pts':'%'))+'</span><small>vs. 2024</small></article>'
 }).join('')+'</div>'
}
function graph(){
 const el=$('.graph');if(!el)return
 const old=monthly(prev),v=[series,old].map(d=>d.map(r=>r[metric+1])),max=Math.max(...v.flat(),.01),step=10**Math.floor(Math.log10(max/4)),top=Math.ceil(max/4/step)*4*step
 const w=Math.max(el.clientWidth,245),h=w<400?186:215,x=i=>46+(w-65)*i/(series.length-1),y=n=>12+(h-42)*(1-n/top)
 let svg='<svg viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none" role="img" aria-label="Monthly comparison"><defs><linearGradient id="fade" x2="0%" y2="100%"><stop stop-color="#ab73f7" stop-opacity=".29"/><stop offset="100%" stop-color="#b787fe" stop-opacity=".02"/></linearGradient></defs>'
 for(let i=0;i<=4;i++){let n=i*top/4,t=y(n);svg+='<path d="M46 '+t+' H'+(w-18)+'" stroke="#e6e1ed" stroke-dasharray="4 4"/><text x="39" y="'+(t+4)+'" text-anchor="end" fill="#786f85" font-size="11">'+(metric===3?pct(n):metric===2?n:'$'+(n>=1000?+(n/1000).toFixed(1)+'k':n))+'</text>'}
 const path=v.map(a=>curve(a.map((n,i)=>[x(i),y(n)])))
 svg+='<path d="'+path[0]+' V'+y(0)+' H46Z" fill="url(#fade)"/><path d="'+path[1]+'" fill="none" stroke="#e991af" stroke-width="2.5" stroke-dasharray="5 5"/><path d="'+path[0]+'" stroke="#8650ce" stroke-width="3" fill="none"/>'
 series.forEach(([label],i)=>{const dx=x(1)-x(0);svg+='<circle cx="'+x(i)+'" cy="'+y(v[0][i])+'" r="4" fill="#8650ce" stroke="white" stroke-width="2"/>'+((w>455||i%2===0)?'<text x="'+x(i)+'" y="'+(h-6)+'" text-anchor="middle" fill="#786f85" font-size="11">'+label+'</text>':'')+'<rect x="'+Math.max(0,x(i)-dx/2)+'" y="0" width="'+(Math.min(w,x(i)+dx/2)-Math.max(0,x(i)-dx/2))+'" height="'+h+'" fill="transparent" data-i="'+i+'"/>'})
 el.innerHTML=svg+'</svg><div class="tip" hidden></div>'
 el.querySelectorAll('rect').forEach(r=>r.onpointerenter=r.onclick=()=>{let i=+r.dataset.i,t=$('.tip');t.hidden=false;t.style.left=Math.max(0,Math.min(w-140,x(i)-64))+'px';t.innerHTML='<b>'+series[i][0]+'</b><br>2025 &nbsp; '+fmt(v[0][i],metric)+'<br>2024 &nbsp; '+fmt(v[1][i],metric)})
 el.onpointerleave=()=>$('.tip').hidden=true
}
function charts(){
 const group=$('#cat').value?'Channel':'Category',labels=group==='Channel'?list(orders,'Channel'):cats,total=stats(now)[0];let start=0
 const segments=labels.map((k,i)=>{let share=total?sum(now.filter(r=>r[group]===k),'NetSales')/total:0;const stop=start+share*100,part=colors[i]+' '+start+'% '+stop+'%';start=stop;return {share,part}})
 return '<div class="charts"><article><div class="line between"><h2>Performance trend</h2><select aria-label="Trend metric" class="small" onchange="metric=+this.value;graph()">'+metrics.map((m,i)=>'<option value="'+i+'" '+(i===metric?'selected':'')+'>'+m+'</option>').join('')+'</select></div><div class="legend"><span><i class="dot" style="--color:#8650ce"></i>2025</span><span><i class="dot" style="--color:#e991af"></i>2024</span></div><div class="graph"></div></article><article><div class="line between"><h2>Sales by '+group.toLowerCase()+'</h2><button class="link" onclick="reset()">Reset</button></div><div class="ring" style="background:'+(total?'conic-gradient('+segments.map(x=>x.part).join(',')+')':'#eee')+'"><div class="center"><small>Net sales</small><b>'+cash(total)+'</b></div></div><div class="segments">'+labels.map((k,i)=>'<button onclick="pick(\''+(group==='Channel'?'channel':'cat')+'\',\''+k+'\')"><span><i class="dot" style="--color:'+colors[i]+'"></i>'+k+'</span><b>'+pct(segments[i].share)+'</b></button>').join('')+'</div></article></div>'
}
function reset(){document.querySelectorAll('.filters select').forEach(s=>s.selectedIndex=0);go(tab)}
function pick(id,k){$('#'+id).value=k;render()}
function photo(k){let i=names.indexOf(k);return '<div class="photo" style="--tone:'+['#c2a1df','#f18dab','#eab274','#9dc1ae','#e9b096','#c1bfcf','#bb96c1','#cab4d3'][i]+'"><div class="bottle k'+i+'"></div></div>'}
function table(h,body){return '<div class="scroll"><table><thead><tr>'+h.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+body+'</tbody></table></div>'}
function ranking(){
 let data=list(now,'Product').map(k=>{const r=now.filter(d=>d.Product===k);return [k,r[0].Category,...stats(r)]}).sort((a,b)=>b[2+(tab?sort:0)]-a[2+(tab?sort:0)])
 return '<article><div class="line between head"><h2>'+(tab?'Product performance':'Top products')+'</h2>'+(tab?'<select class="small" aria-label="Sort by" onchange="sort=+this.value;render()">'+metrics.map((m,i)=>'<option value="'+i+'" '+(i===sort?'selected':'')+'>Sort by '+m.toLowerCase()+'</option>').join('')+'</select>':'<button class="link" onclick="go(1)">View products '+icon('ArrowRight',16)+'</button>')+'</div>'+table(['Product','Orders','Net sales','Gross profit','Margin','Return rate',''],data.slice(0,tab?8:4).map(([k,c,s,p,n,r])=>'<tr class="interact" onclick="detail('+names.indexOf(k)+')"><td><div class="item">'+photo(k)+'<div>'+k+'<small>'+c+'</small></div></div></td><td>'+num(n)+'</td><td class="money">'+cash(s)+'</td><td>'+cash(p)+'</td><td>'+(s?pct(p/s):'—')+'</td><td>'+pct(r)+'</td><td><button class="link" aria-label="Explore '+k+'">'+icon('ChevronRight')+'</button></td></tr>').join(''))+'</article>'
}
function show(html){$('#detail').innerHTML=html;$('dialog').showModal()}
$('#close').onclick=()=>$('dialog').close()
$('#help').onclick=()=>show('<h2>Reading the numbers</h2><p>Each sample order contains one product, sometimes in multiple units. Prices are in USD after discounts.</p><p><b>Net sales</b> exclude fully refunded orders. <b>Gross profit</b> subtracts the product cost for kept units. Returns go back into stock. Shipping, overhead and taxes are excluded.</p><p><b>Return rate</b> is the share of orders returned. Changes are in percentage points. Other changes are relative to the same period in 2024.</p><p>Export CSV downloads matching orders. On Returns it includes only refunded orders.</p>')
function detail(i){
 const k=names[i],d=now.filter(r=>r.Product===k),[s,p,n,r]=stats(d)
 show('<h2>'+k+'</h2>'+[['Orders',n],['Billed',cash(sum(d,'Billed'))],['Refunded',cash(sum(d,'Billed')-s)],['Net sales',cash(s)],['Gross profit',cash(p)],['Return rate',pct(r)]].map(([l,v])=>'<div class="line between row">'+l+'<b>'+v+'</b></div>').join('')+'<p>'+sum(d,'Returned')+' of '+n+' orders were returned.</p><button onclick="inspectProduct('+i+')">View orders '+icon('ArrowRight')+'</button>')
}
function inspectProduct(i){$('dialog').close();go(2);$('#q').value=names[i];find(names[i])}
function find(q){page=0;search=q.toLowerCase().trim();ledger()}
function ledger(){
 filtered=now.filter(d=>(tab===2||d.Returned)&&[d.OrderID,d.Product].join(' ').toLowerCase().includes(search)).reverse()
 let max=Math.max(1,Math.ceil(filtered.length/10))
 $('#ledger').innerHTML=(filtered.length?table(['Order ID','Date','Product','Channel','Billed','Net sales','Status'],filtered.slice(10*page,10*page+10).map(d=>'<tr>'+[d.OrderID,d.Date,d.Product,d.Channel,cash(d.Billed),cash(d.NetSales),d.Returned?'<span class="pill bad">Returned</span>':'<span class="pill">Kept</span>'].map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')):'<p>No matching orders. Try a different product or ID.</p>')+'<div class="line between foot"><small>'+num(filtered.length)+' orders</small><div class="line"><button class="small" '+(!page?'disabled':'')+' onclick="page--;ledger()">Previous</button>'+ (page+1)+' / '+max+'<button class="small" '+(page+1>=max?'disabled':'')+' onclick="page++;ledger()">Next</button></div></div>'
 $('#csv').disabled=!filtered.length
}
function render(){
 now=rows('2025');prev=rows('2024');series=monthly(now);filtered=now;$('#csv').disabled=false
 $('h1').textContent=tab?tabs[tab]:'Sales overview'
 document.querySelectorAll('nav button').forEach((el,i)=>el.classList.toggle('on',tab===i))
 $('#view').innerHTML=cards()+(tab===0?charts():'')+(tab<2?ranking():(tab===3?'<p class="notice"><b>'+cash(sum(now,'Billed')-sum(now,'NetSales'))+' refunded</b> across '+sum(now,'Returned')+' returned orders. The cards above include all orders in your selection.</p>':'')+'<article><div class="line between head"><h2>'+(tab===3?'Refunded orders':'Order history')+'</h2><input type="search" id="q" placeholder="Search product or order ID" oninput="find(this.value)"></div><div id="ledger"></div></article>')
 if(tab>=2)ledger();else graph()
}
$('#csv').onclick=()=>{
 if(!filtered.length)return
 const file=[Object.keys(filtered[0]),...filtered.map(x=>Object.values(x))].map(r=>r.join(',')).join('\r\n')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([file],{type:'text/csv'}));a.download='Glossera-'+tabs[tab]+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
window.addEventListener('resize',graph);render()
