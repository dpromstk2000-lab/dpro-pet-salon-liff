/* Candidate: one-time code is sent only in POST body; LINE token travels in existing header. */
window.r1lMemberLink=function(status){
 if(status?.line_link_enabled!==true||!state.profile.line_id_token||document.getElementById('r1l-member-link'))return;
 const host=document.getElementById('customerBox');if(!host)return;
 const panel=document.createElement('section');panel.id='r1l-member-link';panel.className='card';const title=document.createElement('h3');title.textContent='電話・店頭で登録済みの方';const desc=document.createElement('p');desc.textContent='店舗で本人確認を行い、受け取った10分間有効の連携コードを入力してください。';
 const label=document.createElement('label');label.textContent='連携コード';const input=document.createElement('input');input.type='password';input.autocomplete='off';input.spellcheck=false;input.maxLength=32;label.append(input);
 const b=document.createElement('button');b.type='button';b.className='btn';b.textContent='LINE会員証に連携する';const note=document.createElement('p');note.setAttribute('role','status');panel.append(title,desc,label,b,note);host.before(panel);
 b.addEventListener('click',async()=>{const code=input.value.trim().toLowerCase();if(!/^[a-f0-9]{32}$/.test(code)){note.textContent='連携コードをご確認ください。';return;}b.disabled=true;try{const r=await apiPost('/api/public/line-link/redeem',{code});if(r.ok!==true)throw Error('連携できませんでした。');input.value='';state.customer=null;await loadCustomer({line_id_token:state.profile.line_id_token});note.textContent=state.customer?'連携処理が完了しました。会員証をご確認ください。':'連携は完了しましたが、会員証の再取得を確認できませんでした。画面を更新してください。';}catch(e){note.textContent=e.message||'連携できませんでした。';}finally{b.disabled=false;}});
};
