/* Local integration candidate: requires existing owner.html apiGet/apiPost/shopCode/adminCode. */
(() => {
'use strict';
function mount(){
  const nav=document.querySelector('.settings-index-list'), stack=document.querySelector('.settings-panel-stack');
  if(!nav||!stack||document.getElementById('settings-panel-r1g'))return;
  const el=(tag,text)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;return n;};
  const panel=el('div');panel.id='settings-panel-r1g';panel.className='settings-panel';
  const btn=el('button','予約期間・日別上限・サイズ料金');btn.type='button';btn.className='settings-index-btn';btn.dataset.settingsPanel='r1g';nav.append(btn);stack.append(panel);
  const card=el('div');card.className='card';panel.append(card);
  card.append(el('h2','予約期間・日別上限・サイズ別料金'),el('p','店舗設定を取得してから編集してください。ホテルは1泊・一時預かりの単価を設定できます。追加メニューは明示選択分のみ参考料金として扱います。'));
  const feedback=el('p');feedback.setAttribute('role','status');card.append(feedback);
  const controls=el('div');card.append(controls);
  let scope=null, settings=null, busy=false;
  const say=t=>feedback.textContent=t;
  const check=()=>{if(scope!==shopCode())throw Error('店舗が変更されました。設定を再取得してください。');};
  const get=async(path,p={})=>{check();const r=await apiGet(path,{admin_code:adminCode(),...p});check();if(r.shop_code!==scope)throw Error('店舗の応答が一致しません。');return r;};
  const post=async(path,p)=>{check();const r=await apiPost(path,{shop_code:scope,admin_code:adminCode(),...p});check();if(r.shop_code!==scope)throw Error('店舗の応答が一致しません。');return r;};
  const act=async(fn)=>{if(busy)return;busy=true;const buttons=[...card.querySelectorAll('button')].filter(b=>!b.disabled);buttons.forEach(b=>b.disabled=true);try{await fn();}catch(e){say(e.message||'処理に失敗しました。');}finally{busy=false;buttons.forEach(b=>b.disabled=false);}};
  const button=(parent,label,fn)=>{const b=el('button',label);b.type='button';b.className='btn secondary';b.addEventListener('click',()=>act(fn));parent.append(b);return b;};
  const input=(parent,label,type,value='')=>{const l=el('label',label),i=el('input');i.type=type;i.value=value??'';l.append(i);parent.append(l);return i;};
  const select=(parent,label,options,val)=>{const l=el('label',label),s=el('select');options.forEach(([v,t])=>{const o=el('option',t);o.value=v;s.append(o);});s.value=val??'';l.append(s);parent.append(l);return s;};
  const num=(i,min,max,nullable=true)=>{if(i.value===''){if(nullable)return null;throw Error('入力してください。');}const n=Number(i.value);if(!Number.isInteger(n)||n<min||n>max)throw Error('入力値が範囲外です。');return n;};
  const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Tokyo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  const maxDate=()=>{const d=new Date(today()+'T00:00:00Z');const day=d.getUTCDate();d.setUTCDate(1);d.setUTCFullYear(d.getUTCFullYear()+1);const end=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();d.setUTCDate(Math.min(day,end));return d.toISOString().slice(0,10);};
  async function refresh(){scope=shopCode();settings=null;controls.replaceChildren();const r=await get('/api/admin/settings');settings=r.settings||{};render();say('店舗設定を取得しました。');}
  button(card,'設定を取得・再取得',refresh);
  function section(title){const s=el('section');s.style.cssText='border-top:1px solid #ccd8d2;padding:16px 0;display:grid;gap:8px';s.append(el('h3',title));controls.append(s);return s;}
  function render(){controls.replaceChildren();
    if(settings.r1f_rules_enabled===true){const s=section('基本予約ルール');const months=select(s,'予約受付期間',[2,3,4,5,6].map(x=>[String(x),`${x}か月先まで`]),String(settings.booking_horizon_months));const groups=input(s,'基本予約組数上限（空欄＝制限なし）','number',settings.max_reservation_groups_per_day);button(s,'予約期間・組数を保存',async()=>{const p={booking_horizon_months:num(months,2,6,false),max_reservation_groups_per_day:num(groups,1,100)};await post('/api/admin/settings/update',p);const r=await get('/api/admin/settings');if(r.settings.booking_horizon_months!==p.booking_horizon_months||r.settings.max_reservation_groups_per_day!==p.max_reservation_groups_per_day)throw Error('保存後の照合に失敗しました。');say('保存・再取得確認済み。');});
    const d=section('日別受付上限');const date=input(d,'対象日','date',today());date.min=today();date.max=maxDate();const h=input(d,'頭数上限（空欄＝基本設定）','number'),g=input(d,'組数上限（空欄＝基本設定）','number');let loadedDate=null;const save=button(d,'日別上限を保存',async()=>{if(loadedDate!==date.value)throw Error('対象日の設定を取得してください。');const p={limit_date:date.value,max_heads:num(h,0,100),max_groups:num(g,0,100)};await post('/api/admin/daily-limits/save',p);const r=await get('/api/admin/daily-limits',{from:p.limit_date,to:p.limit_date});const row=r.days.find(x=>x.limit_date===p.limit_date);if(!row||row.max_heads!==p.max_heads||row.max_groups!==p.max_groups)throw Error('保存後の照合に失敗しました。');say('日別上限を保存・再取得確認済み。');});save.disabled=true;
    date.addEventListener('change',()=>{loadedDate=null;h.value='';g.value='';save.disabled=true;});button(d,'対象日の設定を取得',async()=>{const selected=date.value;if(!selected||selected<today()||selected>maxDate())throw Error('対象日が範囲外です。');const r=await get('/api/admin/daily-limits',{from:selected,to:selected});if(date.value!==selected)throw Error('日付が変更されました。');const row=r.days.find(x=>x.limit_date===selected);h.value=row?.max_heads??'';g.value=row?.max_groups??'';loadedDate=selected;save.disabled=false;say('対象日の設定を取得しました。');});
    }else section('予約期間・日別上限').append(el('p','この店舗では未有効です。従来設定を使用してください。'));
    if(settings.r1g_pricing_enabled===true){const p=section('サロン・ホテル・オプションのサイズ別料金');const list=el('div');p.append(list);button(p,'メニュー取得',async()=>{list.replaceChildren();const r=await get('/api/admin/services');for(const row of r.services.filter(x=>['salon','trimming','option'].includes(x.category)||(x.category==='hotel'&&['hotel_night','day_care'].includes(x.service_code)))){const box=el('div');box.style.cssText='border:1px solid #ccd8d2;padding:12px;margin:8px 0';box.append(el('b',row.service_name),el('p','空欄は未設定。3サイズすべて空欄なら従来の基本料金。'));const a=['small','medium','large'].map((k,i)=>input(box,['小型犬','中型犬','大型犬'][i]+'（円）','number',row['price_'+k]));button(box,'この料金を保存',async()=>{const payload={service_code:row.service_code,price_small:num(a[0],0,9999999),price_medium:num(a[1],0,9999999),price_large:num(a[2],0,9999999)};await post('/api/admin/services/size-prices/save',payload);const fresh=(await get('/api/admin/services')).services.find(x=>x.service_code===row.service_code);if(!fresh||['price_small','price_medium','price_large'].some(k=>fresh[k]!==payload[k]))throw Error('保存後の照合に失敗しました。');say('料金保存・再取得確認済み。');});list.append(box);}});
    const c=section('登録ペットのサイズ区分');const q=input(c,'顧客・ペット検索','search');const results=el('div');c.append(results);button(c,'検索',async()=>{results.replaceChildren();if(!q.value.trim())throw Error('検索語を入力してください。');const r=await get('/api/admin/customers/search',{q:q.value.trim(),limit:30});for(const customer of r.customers||[])for(const pet of customer.pets||[]){const box=el('div');box.append(el('b',`${customer.owner_name} / ${pet.pet_name}`));const sel=select(box,'サイズ',[['','未設定'],['small','小型犬'],['medium','中型犬'],['large','大型犬']],pet.price_size_class);button(box,'サイズを保存',async()=>{const size=sel.value||null;const r=await post('/api/admin/pets/size/save',{customer_id:customer.id,pet_id:pet.id,price_size_class:size});if(r.pet.id!==pet.id||r.pet.price_size_class!==size)throw Error('保存結果が一致しません。');say('サイズを保存しました。');});results.append(box);}});
    }else section('サイズ別料金').append(el('p','この店舗では未有効です。'));
  }
  btn.addEventListener('click',()=>{activateSettingsPanel('r1g');});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
})();
