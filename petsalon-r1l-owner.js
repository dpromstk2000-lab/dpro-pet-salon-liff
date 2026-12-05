/* Candidate: owner verifies the person in store before giving a one-time code. */
(()=>{'use strict';
const original=renderCustomerSearchResults;
let epoch=0;
renderCustomerSearchResults=function(customers,q){
 const result=original.apply(this,arguments), scope=shopCode(), n=++epoch;
 const cards=document.querySelectorAll('#customerSearchResults .search-card');
 if(state.settings?.r1l_line_link_enabled!==true||state.settings?.demo_mode!==false||cards.length!==customers.length)return result;
 cards.forEach((card,i)=>{const c=customers[i];if(c.shop_code!==scope||c.line_user_id)return;
 const b=document.createElement('button'),out=document.createElement('p');b.type='button';b.className='btn secondary small';b.textContent='LINE連携コード発行';out.setAttribute('role','status');card.append(b,out);
 b.addEventListener('click',async()=>{out.textContent='';if(shopCode()!==scope||n!==epoch)return;if(!confirm('店舗でこのお客様の本人確認を済ませましたか？連携コードは本人だけに渡してください。'))return;
 b.disabled=true;try{const r=await apiPost('/api/admin/line-link/issue',{shop_code:scope,admin_code:adminCode(),customer_id:c.id,identity_checked:true});if(shopCode()!==scope||n!==epoch||r.shop_code!==scope)throw Error('店舗が変更されました。再検索してください。');if(!/^[a-f0-9]{32}$/.test(r.code))throw Error('連携コードを取得できませんでした。');out.textContent='10分・1回限り：'+r.code;setTimeout(()=>{out.textContent='';},600000);}catch(e){out.textContent=e.message||'発行できませんでした。';}finally{b.disabled=false;}});
 const clear=()=>{if(shopCode()!==scope){out.textContent='';b.disabled=true;}};document.getElementById('shopCode')?.addEventListener('change',clear,{once:true});
 });return result;
};
})();
