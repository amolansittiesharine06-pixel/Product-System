'use strict';
const KEY='case5_products_records';
const FIELDS=["product_name", "category", "price", "stock"];
const SAMPLE=[{"product_name": "Notebook", "category": "School Supplies", "price": "45.50", "stock": "20"}, {"product_name": "Ballpen", "category": "School Supplies", "price": "12.00", "stock": "50"}, {"product_name": "USB Flash Drive", "category": "Electronics", "price": "250.00", "stock": "0"}];
const form=document.getElementById('recordForm');
const panel=document.getElementById('formPanel'), detail=document.getElementById('detailPanel');
let records=JSON.parse(localStorage.getItem(KEY)||'null');
if(!Array.isArray(records)){records=SAMPLE.map((r,i)=>Object.assign({id:i+1},r));save();}
function save(){localStorage.setItem(KEY,JSON.stringify(records));}
function esc(x){return String(x??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
function hidePanels(){panel.hidden=true;detail.hidden=true;}
function render(){
 const body=document.getElementById('recordsBody');body.innerHTML='';
 document.getElementById('emptyMessage').hidden=records.length!==0;
 records.slice().sort((a,b)=>b.id-a.id).forEach(r=>{
  const tr=document.createElement('tr');
  let row='<td>'+r.id+'</td>';
  FIELDS.forEach(f=>{let value=(f==='price'?Number(r[f]).toFixed(2):r[f]);row+='<td>'+esc(value)+'</td>';});
  row+='<td><button data-a="view" data-id="'+r.id+'">View</button> <button data-a="edit" data-id="'+r.id+'">Edit</button> <button class="danger" data-a="delete" data-id="'+r.id+'">Delete</button></td>';
  tr.innerHTML=row;body.appendChild(tr);
 });
}
function openForm(r=null){
 form.reset();document.getElementById('errors').innerHTML='';document.getElementById('recordId').value=r?r.id:'';
 FIELDS.forEach(f=>{if(r)form.elements[f].value=r[f];});
 document.getElementById('formTitle').textContent=r?'Edit Record':'Add Record';
 detail.hidden=true;panel.hidden=false;
}
function validate(v){
 const e=[];FIELDS.forEach(f=>{if(String(v[f]??'').trim()==='')e.push(f.replaceAll('_',' ')+' is required.');});
 if(!/^(0|[1-9]\\d*)(\\.\\d{1,2})?$/.test(v.price))e.push('Price must be 0 or more with at most two decimal places.');if(!/^(0|[1-9]\\d*)$/.test(v.stock))e.push('Stock must be a whole number of 0 or more.');
 return e;
}
document.getElementById('addBtn').addEventListener('click',()=>openForm());
document.getElementById('cancelBtn').addEventListener('click',hidePanels);
document.getElementById('backBtn').addEventListener('click',hidePanels);
document.getElementById('resetBtn').addEventListener('click',()=>{if(confirm('Restore the original sample records? Current browser records will be replaced.')){records=SAMPLE.map((r,i)=>Object.assign({id:i+1},r));save();render();hidePanels();}});
form.addEventListener('submit',ev=>{
 ev.preventDefault();const v={};FIELDS.forEach(f=>v[f]=form.elements[f].value.trim());
 const problems=validate(v);if(problems.length){document.getElementById('errors').innerHTML=problems.map(x=>'<p>'+esc(x)+'</p>').join('');return;}
 const id=Number(document.getElementById('recordId').value);
 if(id)records=records.map(r=>r.id===id?Object.assign({id},v):r);
 else records.push(Object.assign({id:Math.max(0,...records.map(r=>r.id))+1},v));
 save();render();hidePanels();
});
document.getElementById('recordsBody').addEventListener('click',ev=>{
 const b=ev.target.closest('button[data-a]');if(!b)return;
 const id=Number(b.dataset.id),r=records.find(x=>x.id===id);if(!r)return;
 if(b.dataset.a==='edit')openForm(r);
 if(b.dataset.a==='view'){
  panel.hidden=true;detail.hidden=false;
  let out='<p><strong>ID:</strong> '+r.id+'</p>';
  FIELDS.forEach(f=>out+='<p><strong>'+esc(f.replaceAll('_',' '))+':</strong> '+esc(f==='price'?Number(r[f]).toFixed(2):r[f])+'</p>');
  document.getElementById('detailContent').innerHTML=out;
 }
 if(b.dataset.a==='delete'&&confirm('Delete record '+r[FIELDS[0]]+' (ID '+id+')?')){records=records.filter(x=>x.id!==id);save();render();hidePanels();}
});
render();
