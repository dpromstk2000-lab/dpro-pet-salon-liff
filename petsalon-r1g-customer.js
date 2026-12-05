/* Local integration candidate: existing customer page, no writes or new identity state. */
(() => {
'use strict';
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const addDays=(d,n)=>{const t=new Date(d+'T00:00:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10);};
const addMonths=(d,n)=>{const t=new Date(d+'T00:00:00Z');const day=t.getUTCDate();t.setUTCDate(1);t.setUTCMonth(t.getUTCMonth()+n);t.setUTCDate(Math.min(day,new Date(Date.UTC(t.getUTCFullYear(),t.getUTCMonth()+1,0)).getUTCDate()));return t.toISOString().slice(0,10);};
function mount(){const list=document.getElementById('dayList');if(!list||document.getElementById('r1g-date-jump'))return;
 const section=document.createElement('div');section.id='r1g-date-jump';section.hidden=true;const l=document.createElement('label');l.textContent='表示開始日';const date=document.createElement('input');date.type='date';l.append(date);const b=document.createElement('button');b.type='button';b.className='btn secondary';b.textContent='この日から予約可能日を表示';const note=document.createElement('p');note.setAttribute('role','status');section.append(l,b,note);list.before(section);
 const refresh=()=>{const m=state.settings?.booking_horizon_months;if(!Number.isInteger(m)||m<2||m>6){section.hidden=true;return;}section.hidden=false;date.min=today();date.max=addMonths(today(),m);if(!date.value)date.value=date.min;};
 const obs=new MutationObserver(refresh);obs.observe(list,{childList:true});refresh();
 b.addEventListener('click',async()=>{refresh();if(section.hidden||!date.value||date.value<date.min||date.value>date.max){note.textContent='受付期間内の日付を選択してください。';return;}const from=date.value;b.disabled=true;try{const r=await apiGet('/api/public/available-days?days=28&from='+encodeURIComponent(from));if(r.shop_code!==CONFIG.SHOP_CODE)throw Error('店舗が一致しません。');if(date.value!==from)throw Error('日付が変更されました。');state.selectedDate='';state.selectedTime='';state.availableTimes=[];state.days=(r.days||[]).filter(d=>d.date>=date.min&&d.date<=date.max);renderTimes();renderDays();updateSummary();note.textContent='予約可能日を取得しました。';}catch(e){note.textContent=e.message||'取得失敗';}finally{b.disabled=false;}});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
})();
