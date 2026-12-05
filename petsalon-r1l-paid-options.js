/* Explicit paid options only; concern notes are unchanged. */
window.PetSalonPaidOptions=(()=>{
 const valid=s=>s&&s.category==='option'&&s.is_active===true&&/^[a-z0-9_-]{1,80}$/.test(s.service_code||'');
 const fmt=v=>Number.isInteger(v)&&v>=0?v.toLocaleString('ja-JP')+'円':'要見積';
 function mount(host,rows,scope,primary,onChange){
  const old=host.querySelector('[data-paid-options]');if(old)old.remove();
  const box=document.createElement('fieldset');box.dataset.paidOptions='1';box.dataset.shop=scope;box.style.margin='12px 0';
  const title=document.createElement('legend');title.textContent='有料追加メニュー（任意・参考料金）';box.append(title);
  const seen=new Set();for(const s of rows.filter(valid)){
   if(seen.has(s.service_code))continue;seen.add(s.service_code);
   const label=document.createElement('label');label.style.display='block';const input=document.createElement('input');input.type='checkbox';input.value=s.service_code;input.dataset.paidCode='1';input.disabled=primary()===s.service_code;
   const tiers=[s.price_small,s.price_medium,s.price_large];const price=tiers.some(v=>v!=null)?tiers.map((v,i)=>['小型','中型','大型'][i]+' '+fmt(v)).join(' / '):fmt(s.base_price);
   label.append(input,document.createTextNode(' '+s.service_name+'：'+price));box.append(label);
   input.addEventListener('change',()=>{if(box.querySelectorAll('input:checked').length>10){input.checked=false;notice.textContent='追加メニューは10件までです。';}else notice.textContent='';onChange();});
  }
  const notice=document.createElement('p');notice.setAttribute('role','status');notice.textContent=seen.size?'確定料金ではありません。':'登録済みの追加メニューはありません。';box.append(notice);host.append(box);return box;
 }
 function codes(host,scope,primary){const box=host.querySelector('[data-paid-options]');if(!box||box.dataset.shop!==scope)return [];return [...box.querySelectorAll('input[data-paid-code]:checked')].map(e=>e.value).filter(v=>v!==primary).slice(0,10);}
 function clear(host){host?.querySelectorAll('[data-paid-options] input:checked').forEach(e=>e.checked=false);}
 return {mount,codes,clear};
})();
