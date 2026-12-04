(() => {
  const KEY='tableflow_modules_v1';
  const defaults={
    online:[
      {id:7101,source:'Zomato',customer:'Aarav Mehta',items:[{name:'Smoky Paneer Tikka',qty:1,price:280},{name:'Iced Peach Tea',qty:2,price:150}],status:'New',payment:'Paid'},
      {id:7102,source:'Swiggy',customer:'Meera Joshi',items:[{name:'Truffle Mushroom Pasta',qty:1,price:420}],status:'Preparing',payment:'Paid'},
      {id:7103,source:'Direct',customer:'Walk-in delivery',items:[{name:'Burrata Garden Salad',qty:2,price:310}],status:'Ready',payment:'Pending'}
    ],
    stock:[
      {id:1,name:'Paneer',unit:'kg',qty:8,min:3,price:280,supplier:'Fresh Dairy Co.'},
      {id:2,name:'Mushrooms',unit:'kg',qty:2,min:3,price:190,supplier:'Green Basket'},
      {id:3,name:'Tomatoes',unit:'kg',qty:12,min:4,price:45,supplier:'Green Basket'},
      {id:4,name:'Pasta',unit:'kg',qty:6,min:2,price:110,supplier:'City Foods'},
      {id:5,name:'Tea leaves',unit:'kg',qty:1,min:1.5,price:360,supplier:'City Foods'},
      {id:6,name:'Cooking oil',unit:'L',qty:14,min:5,price:135,supplier:'Wholesale Mart'}
    ],
    staff:[
      {id:1,name:'Ananya Rao',role:'Manager',shift:'Morning',phone:'',active:true},
      {id:2,name:'Kabir Shah',role:'Cashier',shift:'Evening',phone:'',active:true},
      {id:3,name:'Riya Patil',role:'Kitchen',shift:'Morning',phone:'',active:true}
    ],
    expenses:[{id:1,label:'Vegetable purchase',amount:1250,date:new Date().toISOString().slice(0,10)}]
  };
  let data;try{data=JSON.parse(localStorage.getItem(KEY))||defaults}catch{data=defaults}
  for(const k of Object.keys(defaults))if(!Array.isArray(data[k]))data[k]=defaults[k];
  const $=s=>document.querySelector(s),money=n=>'₹'+Number(n||0).toLocaleString('en-IN',{maximumFractionDigits:2});
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const total=o=>o.items.reduce((s,i)=>s+i.qty*i.price,0),save=()=>localStorage.setItem(KEY,JSON.stringify(data));
  const pill=s=>'<span class="pill '+(['New','Preparing','Low stock','Pending'].includes(s)?'orange':['Rejected','Cancelled'].includes(s)?'red':'')+'">'+esc(s)+'</span>';
  const heading=(tag,title,desc,action='')=>'<div class="heading"><div><span class="eyebrow">'+tag+'</span><h1>'+title+'</h1><p>'+desc+'</p></div>'+action+'</div>';
  const stat=(a,b,c)=>'<div class="stat"><label>'+a+'</label><strong>'+b+'</strong><small>'+c+'</small></div>';
  const panel=(title,body)=>'<div class="panel"><h2>'+title+'</h2>'+body+'</div>';
  let activePage='';
  function nav(page){activePage=page;document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.dataset.page===page));$('#crumb').textContent=({online:'Online Orders',kitchen:'Kitchen Display',inventory:'Inventory',analytics:'Analytics',staff:'Staff',pos:'POS'}[page]||page);render()}
  function onlinePage(){
    const statuses=['New','Accepted','Preparing','Ready','Picked Up','Rejected'];
    const rows=data.online.slice().reverse().map(o=>'<tr><td>#'+o.id+'</td><td>'+esc(o.source)+'</td><td>'+esc(o.customer)+'</td><td>'+o.items.map(i=>esc(i.name)+' × '+i.qty).join('<br>')+'</td><td>'+money(total(o))+'</td><td>'+pill(o.status)+'</td><td><select data-online-status="'+o.id+'">'+statuses.map(x=>'<option '+(o.status===x?'selected':'')+'>'+x+'</option>').join('')+'</select></td></tr>').join('');
    return heading('DELIVERY CHANNELS','Online orders','Unified inbox for simulated Zomato, Swiggy and direct orders.','<button class="btn" data-mod="add-online">＋ Simulate incoming order</button>')+'<div class="stats">'+stat('Total orders',data.online.length,'All channels')+stat('Zomato',data.online.filter(o=>o.source==='Zomato').length,'Simulated orders')+stat('Swiggy',data.online.filter(o=>o.source==='Swiggy').length,'Simulated orders')+stat('Needs attention',data.online.filter(o=>['New','Accepted'].includes(o.status)).length,'New / accepted')+'</div>'+panel('Order inbox','<div class="toolbar"><select id="onlineFilter"><option>All platforms</option><option>Zomato</option><option>Swiggy</option><option>Direct</option></select><select id="onlineStatusFilter"><option>All statuses</option>'+statuses.map(x=>'<option>'+x+'</option>').join('')+'</select></div><table><tr><th>ORDER</th><th>CHANNEL</th><th>CUSTOMER</th><th>ITEMS</th><th>TOTAL</th><th>STATUS</th><th>UPDATE</th></tr>'+(rows||'<tr><td colspan="7">No orders yet.</td></tr>')+'</table><p class="muted">Demo data only. Live order ingestion requires authorized partner API access.</p>');
  }
  function kitchenPage(){
    const active=data.online.filter(o=>!['Picked Up','Rejected','Cancelled'].includes(o.status));
    return heading('KITCHEN OPERATIONS','Kitchen display','Preparation board for online orders.','<button class="btn secondary" data-mod="refresh">↻ Refresh board</button>')+'<div class="stats">'+stat('In queue',active.length,'Not completed')+stat('New',active.filter(o=>o.status==='New').length,'Awaiting acceptance')+stat('Preparing',active.filter(o=>o.status==='Preparing').length,'In kitchen')+stat('Ready',active.filter(o=>o.status==='Ready').length,'Awaiting pickup')+'</div><div class="menu-grid">'+(active.map(o=>'<article class="item"><span class="pill">'+esc(o.source)+' · #'+o.id+'</span><h3>'+esc(o.customer)+'</h3><p>'+o.items.map(i=>esc(i.name)+' × '+i.qty).join('<br>')+'</p><b>'+money(total(o))+'</b><p>'+pill(o.status)+'</p><div class="toolbar"><select data-kitchen-status="'+o.id+'">'+['New','Accepted','Preparing','Ready','Picked Up'].map(x=>'<option '+(o.status===x?'selected':'')+'>'+x+'</option>').join('')+'</select></div></article>').join('')||'<p class="muted">Kitchen queue is clear.</p>')+'</div>';
  }
  function inventoryPage(){
    const low=data.stock.filter(x=>x.qty<=x.min).length;
    return heading('STOCK CONTROL','Inventory','Track ingredients, suppliers, purchases and low-stock alerts.','<button class="btn" data-mod="add-stock">＋ Add ingredient</button>')+'<div class="stats">'+stat('Ingredients',data.stock.length,'Tracked items')+stat('Low stock',low,'At or below reorder level')+stat('Stock value',money(data.stock.reduce((s,x)=>s+x.qty*x.price,0)),'Estimated purchase value')+stat('Suppliers',new Set(data.stock.map(x=>x.supplier)).size,'Listed suppliers')+'</div>'+panel('Ingredient stock','<table><tr><th>INGREDIENT</th><th>ON HAND</th><th>REORDER AT</th><th>SUPPLIER</th><th>UNIT COST</th><th>STATUS</th><th>ADJUST</th></tr>'+data.stock.map(x=>'<tr><td>'+esc(x.name)+'</td><td>'+x.qty+' '+esc(x.unit)+'</td><td>'+x.min+' '+esc(x.unit)+'</td><td>'+esc(x.supplier)+'</td><td>'+money(x.price)+'/'+esc(x.unit)+'</td><td>'+(x.qty<=x.min?pill('Low stock'):pill('In stock'))+'</td><td><button class="btn secondary" data-stock-adjust="'+x.id+'">Update</button></td></tr>').join('')+'</table>');
  }
  function analyticsPage(){
    let base={};try{base=JSON.parse(localStorage.getItem('tableflow')||'{}')||{}}catch{}
    const onlineRevenue=data.online.filter(o=>['Picked Up','Ready'].includes(o.status)).reduce((s,o)=>s+total(o),0),bills=base.bills||[],billRevenue=bills.reduce((s,b)=>s+(Number(b.total)||0),0);
    const platform=['Zomato','Swiggy','Direct'].map(p=>({name:p,value:data.online.filter(o=>o.source===p).reduce((s,o)=>s+total(o),0)})),max=Math.max(1,...platform.map(x=>x.value));
    return heading('BUSINESS INTELLIGENCE','Analytics & reports','Local summary of recorded bills, delivery orders and expenses.')+'<div class="stats">'+stat('Recorded bills',money(billRevenue),'From Billing section')+stat('Completed / ready delivery',money(onlineRevenue),'Simulated order value')+stat('Expenses entered',money(data.expenses.reduce((s,x)=>s+x.amount,0)),'Manual entries')+stat('Estimated combined sales',money(billRevenue+onlineRevenue),'Not profit')+'</div>'+panel('Sales by channel',platform.map(x=>'<div style="margin:14px 0"><div style="display:flex;justify-content:space-between;font-size:12px"><b>'+x.name+'</b><b>'+money(x.value)+'</b></div><div style="height:12px;background:#edf1ed;border-radius:10px;overflow:hidden;margin-top:6px"><div style="height:100%;width:'+(x.value/max*100)+'%;background:#235c45"></div></div></div>').join(''))+panel('Expense log','<button class="btn" data-mod="add-expense">＋ Add expense</button><table><tr><th>DESCRIPTION</th><th>DATE</th><th>AMOUNT</th></tr>'+data.expenses.slice().reverse().map(x=>'<tr><td>'+esc(x.label)+'</td><td>'+esc(x.date)+'</td><td>'+money(x.amount)+'</td></tr>').join('')+'</table><p class="muted">Basic operational report, not audited accounting or net profit calculation.</p>');
  }
  function posPage(){
    let base={};try{base=JSON.parse(localStorage.getItem('tableflow')||'{}')||{}}catch{}
    const open=(base.orders||[]).filter(o=>!['Served','Completed','Cancelled'].includes(o.status));
    return heading('POINT OF SALE','POS checkout','Turn dine-in and takeaway orders into saved bills.','<button class="btn" data-mod="quick-sale">＋ Quick sale</button>')+'<div class="stats">'+stat('Open orders',open.length,'Awaiting checkout')+stat('Bills saved',(base.bills||[]).length,'From Billing')+stat('Payment types','Cash / UPI','Split tender on checkout')+stat('Mode','Offline','Stored in this browser')+'</div>'+panel('Orders ready for checkout',open.length?'<table><tr><th>ORDER</th><th>TABLE</th><th>ITEMS</th><th>AMOUNT</th><th>ACTION</th></tr>'+open.map(o=>'<tr><td>#'+o.id+'</td><td>'+esc(o.table)+'</td><td>'+o.items.map(i=>esc(i.name)+' × '+i.qty).join('<br>')+'</td><td>'+money(total(o))+'</td><td><button class="btn" data-checkout="'+o.id+'">Create bill</button></td></tr>').join('')+'</table>':'<p class="muted">No open dine-in orders to bill.</p>')+'<p class="muted">For itemized billing, discounts, GST and receipt reprints, use Billing. This POS shares its saved bill store.</p>';
  }
  function staffPage(){return heading('TEAM OPERATIONS','Staff management','Maintain staff records, roles and shift assignments.','<button class="btn" data-mod="add-staff">＋ Add staff member</button>')+'<div class="stats">'+stat('Team members',data.staff.length,'Registered locally')+stat('Active staff',data.staff.filter(x=>x.active).length,'Marked active')+stat('Morning shift',data.staff.filter(x=>x.shift==='Morning'&&x.active).length,'Active members')+stat('Evening shift',data.staff.filter(x=>x.shift==='Evening'&&x.active).length,'Active members')+'</div>'+panel('Team directory','<table><tr><th>NAME</th><th>ROLE</th><th>SHIFT</th><th>PHONE</th><th>STATUS</th><th>ACTION</th></tr>'+data.staff.map(x=>'<tr><td>'+esc(x.name)+'</td><td>'+esc(x.role)+'</td><td>'+esc(x.shift)+'</td><td>'+esc(x.phone||'—')+'</td><td>'+pill(x.active?'Active':'Inactive')+'</td><td><button class="btn secondary" data-staff-toggle="'+x.id+'">'+(x.active?'Deactivate':'Activate')+'</button></td></tr>').join('')+'</table><p class="muted">Role labels are for planning only. Secure accounts and permissions need backend authentication.</p>')}
  function render(){if(!activePage)return;const views={online:onlinePage,kitchen:kitchenPage,inventory:inventoryPage,pos:posPage,analytics:analyticsPage,staff:staffPage};$('#app').innerHTML=views[activePage]()}
  function addModal(title,fields,onSave){
    const modal=$('#modal');modal.classList.remove('hidden');
    modal.innerHTML='<div class="dialog"><h2>'+title+'</h2><form id="moduleForm"><div class="fields">'+fields.map(f=>'<label class="field">'+f.label+(f.options?'<select name="'+f.name+'">'+f.options.map(v=>'<option>'+v+'</option>').join('')+'</select>':'<input name="'+f.name+'" type="'+(f.type||'text')+'" '+(f.required?'required':'')+' value="'+(f.value??'')+'">')+'</label>').join('')+'</div><div class="actions"><button type="button" class="btn secondary" data-mod="close">Cancel</button><button class="btn">Save</button></div></form></div>';
    $('#moduleForm').onsubmit=e=>{e.preventDefault();onSave(Object.fromEntries(new FormData(e.target)));save();modal.classList.add('hidden');render()};
  }
  document.addEventListener('click',e=>{
    const navButton=e.target.closest('nav button[data-page]');
    if(navButton&&['online','kitchen','inventory','analytics','staff','pos'].includes(navButton.dataset.page)){e.preventDefault();e.stopImmediatePropagation();nav(navButton.dataset.page);return}
    if(!activePage)return;
    const action=e.target.closest('[data-mod]')?.dataset.mod;
    if(action==='close')$('#modal').classList.add('hidden');
    if(action==='refresh')render();
    if(action==='quick-sale')addModal('Quick POS sale',[{name:'customer',label:'Customer name',value:'Walk-in'},{name:'item',label:'Item',required:true},{name:'price',label:'Amount (₹)',type:'number',required:true},{name:'payment',label:'Payment method',options:['Cash','UPI','Card','Other']}],v=>{let db={};try{db=JSON.parse(localStorage.getItem('tableflow')||'{}')||{}}catch{}db.bills=db.bills||[];const amount=Number(v.price)||0;db.bills.push({id:Date.now(),customer:v.customer,payment:v.payment,date:new Date().toLocaleString('en-IN'),items:[{name:v.item,qty:1,price:amount}],subtotal:amount,discount:0,tax:0,total:amount,gst:0});localStorage.setItem('tableflow',JSON.stringify(db))});
    if(action==='add-online')addModal('Simulate incoming order',[{name:'source',label:'Platform',options:['Zomato','Swiggy','Direct']},{name:'customer',label:'Customer',required:true},{name:'item',label:'Item name',required:true},{name:'price',label:'Item price (₹)',type:'number',required:true},{name:'qty',label:'Quantity',type:'number',value:1},{name:'payment',label:'Payment',options:['Paid','Pending']}],v=>data.online.push({id:Date.now(),source:v.source,customer:v.customer,items:[{name:v.item,price:Number(v.price),qty:Math.max(1,Number(v.qty)||1)}],status:'New',payment:v.payment}));
    if(action==='add-stock')addModal('Add ingredient',[{name:'name',label:'Ingredient name',required:true},{name:'unit',label:'Unit (kg, L, pcs)',value:'kg'},{name:'qty',label:'Current quantity',type:'number',value:0},{name:'min',label:'Reorder level',type:'number',value:1},{name:'price',label:'Unit cost (₹)',type:'number',value:0},{name:'supplier',label:'Supplier'}],v=>data.stock.push({...v,id:Date.now(),qty:Number(v.qty),min:Number(v.min),price:Number(v.price)}));
    if(action==='add-expense')addModal('Add expense',[{name:'label',label:'Description',required:true},{name:'amount',label:'Amount (₹)',type:'number',required:true},{name:'date',label:'Date',type:'date',value:new Date().toISOString().slice(0,10)}],v=>data.expenses.push({...v,id:Date.now(),amount:Number(v.amount)}));
    if(action==='add-staff')addModal('Add staff member',[{name:'name',label:'Full name',required:true},{name:'role',label:'Role',options:['Manager','Cashier','Kitchen','Waiter','Delivery coordinator']},{name:'shift',label:'Shift',options:['Morning','Evening','Night']},{name:'phone',label:'Phone'}],v=>data.staff.push({...v,id:Date.now(),active:true}));
    const checkout=e.target.closest('[data-checkout]');
    if(checkout){let db={};try{db=JSON.parse(localStorage.getItem('tableflow')||'{}')||{}}catch{}const order=(db.orders||[]).find(o=>String(o.id)===checkout.dataset.checkout);if(order){const amount=order.items.reduce((sum,i)=>sum+i.qty*i.price,0);addModal('Checkout order #'+order.id,[{name:'customer',label:'Customer',value:'Dine-in'},{name:'cash',label:'Cash amount (₹)',type:'number',value:amount},{name:'upi',label:'UPI / other amount (₹)',type:'number',value:0}],v=>{const cash=Number(v.cash)||0,upi=Number(v.upi)||0;if(Math.abs(cash+upi-amount)>0.01){alert('Cash + UPI must equal the order total of '+money(amount));return}db.bills=db.bills||[];db.bills.push({id:Date.now(),customer:v.customer,payment:cash&&upi?'Split (Cash + UPI)':cash?'Cash':'UPI',date:new Date().toLocaleString('en-IN'),items:order.items,subtotal:amount,discount:0,tax:0,total:amount,gst:0,cashPaid:cash,upiPaid:upi});order.status='Served';localStorage.setItem('tableflow',JSON.stringify(db))})}}
    const adjust=e.target.closest('[data-stock-adjust]');
    if(adjust){const item=data.stock.find(x=>x.id==adjust.dataset.stockAdjust);addModal('Update stock: '+item.name,[{name:'qty',label:'New quantity ('+item.unit+')',type:'number',value:item.qty},{name:'supplier',label:'Supplier',value:item.supplier}],v=>{item.qty=Math.max(0,Number(v.qty)||0);item.supplier=v.supplier})}
    const toggle=e.target.closest('[data-staff-toggle]');
    if(toggle){const person=data.staff.find(x=>x.id==toggle.dataset.staffToggle);person.active=!person.active;save();render()}
  },true);
  document.addEventListener('change',e=>{
    if(e.target.dataset.onlineStatus){const o=data.online.find(x=>x.id==e.target.dataset.onlineStatus);o.status=e.target.value;save();render()}
    if(e.target.dataset.kitchenStatus){const o=data.online.find(x=>x.id==e.target.dataset.kitchenStatus);o.status=e.target.value;save();render()}
    if(e.target.id==='onlineFilter'||e.target.id==='onlineStatusFilter'){const platform=$('#onlineFilter').value,status=$('#onlineStatusFilter').value;document.querySelectorAll('#app tbody tr').forEach(row=>{const txt=row.innerText;row.style.display=(platform==='All platforms'||txt.includes(platform))&&(status==='All statuses'||txt.includes(status))?'':'none'})}
  });
  const navEl=document.querySelector('aside nav');
  if(navEl)[['online','⇄ Online Orders'],['kitchen','▤ Kitchen Display'],['inventory','▣ Inventory'],['pos','▤ POS Checkout'],['analytics','▥ Analytics'],['staff','♙ Staff']].forEach(([page,label])=>{if(!navEl.querySelector('[data-page="'+page+'"]')){const b=document.createElement('button');b.dataset.page=page;b.textContent=label;navEl.appendChild(b)}});
})();