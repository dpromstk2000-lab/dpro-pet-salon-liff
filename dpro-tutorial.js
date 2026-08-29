/* DPRO TUTORIAL STANDARD V1.1 / PETSALON BATCH-08 R3
 * Version: PETSALON-B08-R3-FIRST10-RUNTIME-V1.2-20260829
 * Safety: UI visibility/tab navigation only; no fetch; no form submit; no business-action auto click.
 */
(() => {
  "use strict";
  if (window.__DPRO_TUTORIAL_RUNTIME_INSTALLED__) return;
  window.__DPRO_TUTORIAL_RUNTIME_INSTALLED__ = true;

  const content = window.DPRO_TUTORIAL_CONTENT;
  const steps = content?.tutorial?.steps || [];
  if (steps.length !== 10) {
    console.error("DPRO TUTORIAL CONTRACT ERROR: First10 must contain exactly 10 steps", steps.length);
    return;
  }
  const PAGE = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  if (PAGE !== String(content.tutorial.start_page || "owner.html").toLowerCase()) return;

  const cfg = window.DPRO_PETSALON_CONFIG || {};
  const params = new URLSearchParams(location.search);
  const facility = String(params.get("shop_code") || cfg.SHOP_CODE || "pet_salon_demo").trim();
  const guideVersion = String(content.guideVersion || content.tutorial.guide_version || "V1");
  const tutorialId = String(content.tutorial.id || "first10");
  const progressKey = `dpro_tutorial_progress:${content.productId || "SYSTEM"}:${facility}:owner`;
  const sessionPrefix = `dpro_tutorial_session:${content.productId || "SYSTEM"}:${facility}`;
  const allowedTabs = new Set(content.tutorial.route_policy?.open_tab_allowed || ["dashboard","manual","customerSearch","followups"]);
  const state = {
    active:false,index:0,target:null,focusTarget:null,lastFocus:null,repositionRaf:0,
    drag:null,manuallyPlaced:false,routing:false,resolution:null,lastResolution:null
  };

  const safeParse = value => { try { return JSON.parse(value || "null"); } catch { return null; } };
  const readProgress = () => safeParse(localStorage.getItem(progressKey)) || { state:"NOT_STARTED", guide_version:guideVersion, step_index:0 };
  const writeProgress = patch => {
    const prev = readProgress();
    const next = { ...prev, ...patch, guide_version:guideVersion, tutorial_id:tutorialId, step_count:steps.length, updated_at:new Date().toISOString() };
    localStorage.setItem(progressKey, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent("dpro:tutorial-state", { detail: next }));
    return next;
  };
  const writeSession = index => {
    sessionStorage.setItem(`${sessionPrefix}:tutorial_session_id`, tutorialId);
    sessionStorage.setItem(`${sessionPrefix}:journey_id`, "first10-owner");
    sessionStorage.setItem(`${sessionPrefix}:step_index`, String(index));
    sessionStorage.setItem(`${sessionPrefix}:guide_version`, guideVersion);
  };
  const clearSession = () => {
    for (const k of ["tutorial_session_id","journey_id","step_index","guide_version"]) sessionStorage.removeItem(`${sessionPrefix}:${k}`);
  };

  function buildUi() {
    if (document.getElementById("dproTutorialLayer")) return;
    const launcher=document.createElement("button");
    launcher.type="button";launcher.id="dproTutorialLauncher";launcher.className="dpro-tutorial-launcher";
    launcher.textContent="？ 10分ガイド";launcher.setAttribute("aria-label","最初の10分操作ガイドを開く");
    (document.querySelector(".hero-actions") || document.body).appendChild(launcher);

    const welcome=document.createElement("section");
    welcome.id="dproTutorialWelcome";welcome.className="dpro-tutorial-welcome";welcome.hidden=true;
    welcome.setAttribute("aria-label","最初の10分ガイド");
    const hero=document.querySelector(".hero");
    if(hero?.parentNode)hero.insertAdjacentElement("afterend",welcome);else document.body.appendChild(welcome);

    const layer=document.createElement("div");
    layer.id="dproTutorialLayer";layer.className="dpro-tutorial-layer";layer.hidden=true;
    layer.innerHTML=`
      <div class="dpro-tutorial-dim" aria-hidden="true"></div>
      <div class="dpro-tutorial-focus" id="dproTutorialFocus" aria-hidden="true"></div>
      <section class="dpro-tutorial-card" id="dproTutorialCard" role="dialog" aria-modal="true" aria-labelledby="dproTutorialTitle">
        <div class="dpro-tutorial-card-top">
          <div><div class="dpro-tutorial-kicker" id="dproTutorialKicker"></div><h2 id="dproTutorialTitle"></h2></div>
          <span class="dpro-tutorial-drag-handle" id="dproTutorialDragHandle" aria-label="説明カードを移動" title="ドラッグして移動">↕ 移動</span>
          <button class="dpro-tutorial-close" id="dproTutorialClose" type="button" aria-label="ガイドを閉じる">×</button>
        </div>
        <p id="dproTutorialBody"></p>
        <div class="dpro-tutorial-hint" id="dproTutorialHint" aria-live="polite"></div>
        <div class="dpro-tutorial-progress"><div class="dpro-tutorial-progress-track"><div class="dpro-tutorial-progress-bar" id="dproTutorialProgress"></div></div><div class="dpro-tutorial-progress-text" id="dproTutorialProgressText"></div></div>
        <div class="dpro-tutorial-actions" id="dproTutorialActions"></div>
      </section>
      <div class="dpro-tutorial-live" id="dproTutorialLive" aria-live="polite"></div>`;
    document.body.appendChild(layer);

    launcher.addEventListener("click",openWelcome);
    document.getElementById("dproTutorialClose").addEventListener("click",closeTour);
    installCardDrag();
    window.addEventListener("resize",queuePosition,{passive:true});
    window.addEventListener("scroll",queuePosition,{passive:true});
    document.addEventListener("keydown",onKeyDown,true);
    document.addEventListener("click",guardClicks,true);
    document.addEventListener("submit",guardSubmit,true);
  }

  function welcomeMarkup(progress) {
    const resumable = progress.state === "IN_PROGRESS" && Number.isFinite(Number(progress.step_index)) && Number(progress.step_index) >= 0 && Number(progress.step_index) < steps.length;
    const replayable = progress.state === "COMPLETED" || progress.state === "SKIPPED";
    const title = replayable ? "基本操作をもう一度確認できます" : resumable ? "ガイドの続きがあります" : "最初の10分で基本操作を確認";
    const text = "「今日の管理」からLINE案内まで、毎日使う場所を10枚の短い案内で確認します。予約登録・進捗変更・LINE送信などの業務データ変更は行いません。";
    return `<h2>${title}</h2><p>${text}</p><div class="dpro-tutorial-actions">
      ${resumable?'<button type="button" class="dpro-tutorial-btn" data-dpro-welcome="resume">続きから</button>':''}
      <button type="button" class="dpro-tutorial-btn ${resumable?'secondary':''}" data-dpro-welcome="start">${replayable?'最初から見る':'最初から'}</button>
      <button type="button" class="dpro-tutorial-btn ghost" data-dpro-welcome="later">あとで見る</button>
    </div>`;
  }
  function openWelcome(){
    if(state.active)return;
    const box=document.getElementById("dproTutorialWelcome"),progress=readProgress();
    box.innerHTML=welcomeMarkup(progress);box.hidden=false;
    box.querySelector('[data-dpro-welcome="resume"]')?.addEventListener("click",()=>startTour(Number(progress.step_index)||0));
    box.querySelector('[data-dpro-welcome="start"]')?.addEventListener("click",()=>startTour(0,{replay:true}));
    box.querySelector('[data-dpro-welcome="later"]')?.addEventListener("click",()=>{writeProgress({state:"SKIPPED",step_index:Number(progress.step_index)||0,skipped_at:new Date().toISOString()});box.hidden=true;launcherFocus();});
    box.querySelector("button")?.focus();
  }
  function launcherFocus(){try{document.getElementById("dproTutorialLauncher")?.focus();}catch{}}
  function rememberReturnFocus(){const active=document.activeElement;state.lastFocus=active?.closest?.("#dproTutorialWelcome")?document.getElementById("dproTutorialLauncher"):active;}
  function restoreReturnFocus(){try{state.lastFocus?.focus?.();}catch{}const active=document.activeElement;if(!state.lastFocus||active!==state.lastFocus||state.lastFocus.offsetParent===null)launcherFocus();}
  function maybeShowWelcome(){
    const progress=readProgress();
    if(progress.guide_version!==guideVersion){writeProgress({state:"NOT_STARTED",step_index:0,completed_at:null,skipped_at:null});return openWelcome();}
    if(progress.state==="NOT_STARTED"||progress.state==="IN_PROGRESS")openWelcome();
  }

  function alignTabForStep(step){
    const tabName=String(step?.safe_query_parameters?.open_tab||"");
    if(!allowedTabs.has(tabName))return false;
    let tab=null;try{tab=document.querySelector(`.tab[data-tab="${CSS.escape(tabName)}"]`);}catch{}
    if(!tab)return false;
    if(!tab.classList.contains("active")){
      state.routing=true;
      try{tab.click();}finally{state.routing=false;}
    }
    return true;
  }

  function startTour(index=0,{replay=false}={}){
    document.getElementById("dproTutorialWelcome").hidden=true;
    rememberReturnFocus();resetCardDrag();
    state.index=Math.max(0,Math.min(Number(index)||0,steps.length-1));
    alignTabForStep(steps[state.index]);
    state.active=true;document.getElementById("dproTutorialLayer").hidden=false;
    writeProgress({state:"IN_PROGRESS",step_index:state.index,started_at:replay?new Date().toISOString():(readProgress().started_at||new Date().toISOString()),completed_at:null,skipped_at:null});
    writeSession(state.index);renderStep();
  }
  function closeTour(){
    if(!state.active)return;stopCardDrag();cleanupTarget();state.active=false;
    document.getElementById("dproTutorialLayer").hidden=true;
    writeProgress({state:"IN_PROGRESS",step_index:state.index});writeSession(state.index);
    restoreReturnFocus();
  }
  function skipTour(){
    if(!state.active)return;stopCardDrag();cleanupTarget();state.active=false;
    document.getElementById("dproTutorialLayer").hidden=true;clearSession();
    writeProgress({state:"SKIPPED",step_index:state.index,skipped_at:new Date().toISOString()});
    const box=document.getElementById("dproTutorialWelcome");
    box.innerHTML='<h2>ガイドをスキップしました</h2><p>業務データは変更されていません。必要な時は「最初から見る」で再開できます。</p><div class="dpro-tutorial-actions"><button type="button" class="dpro-tutorial-btn" data-dpro-replay>最初から見る</button><button type="button" class="dpro-tutorial-btn ghost" data-dpro-done>閉じる</button></div>';
    box.hidden=false;box.querySelector('[data-dpro-replay]')?.addEventListener('click',()=>startTour(0,{replay:true}));box.querySelector('[data-dpro-done]')?.addEventListener('click',()=>{box.hidden=true;launcherFocus();});box.querySelector('button')?.focus();
  }
  function completeTour(){
    cleanupTarget();state.active=false;document.getElementById("dproTutorialLayer").hidden=true;clearSession();
    writeProgress({state:"COMPLETED",step_index:steps.length,completed_at:new Date().toISOString(),skipped_at:null});
    const box=document.getElementById("dproTutorialWelcome");
    box.innerHTML='<h2>最初の10分ガイド 完了</h2><p>毎日は「今日の管理」から始めれば大丈夫です。予約やLINE送信などの業務データは変更していません。</p><div class="dpro-tutorial-actions"><button type="button" class="dpro-tutorial-btn" data-dpro-replay>もう一度見る</button><button type="button" class="dpro-tutorial-btn ghost" data-dpro-done>閉じる</button></div>';
    box.hidden=false;box.querySelector('[data-dpro-replay]')?.addEventListener('click',()=>startTour(0,{replay:true}));box.querySelector('[data-dpro-done]')?.addEventListener('click',()=>{box.hidden=true;launcherFocus();});box.querySelector('button')?.focus();
  }
  function cleanupTarget(){
    state.focusTarget?.classList?.remove("dpro-tutorial-target-active");
    if(state.target&&state.target!==state.focusTarget)state.target.classList?.remove("dpro-tutorial-target-active");
    state.focusTarget=null;state.target=null;
  }

  function safeQuery(selector){try{return selector?document.querySelector(selector):null;}catch{return null;}}
  function isRenderable(el){
    if(!el||!el.isConnected)return false;
    const cs=getComputedStyle(el);if(cs.display==="none"||cs.visibility==="hidden"||cs.visibility==="collapse")return false;
    const r=el.getBoundingClientRect();return r.width>0&&r.height>0;
  }
  function inViewport(el){
    if(!isRenderable(el))return false;const r=el.getBoundingClientRect();const vv=viewportBox();
    return r.bottom>vv.top&&r.right>vv.left&&r.top<vv.top+vv.height&&r.left<vv.left+vv.width;
  }
  function resolveTarget(step){
    const primary=safeQuery(step.primary_selector);
    if(isRenderable(primary)){
      const mode=inViewport(primary)?"primary":"primary-scrolled";
      state.lastResolution={step_id:step.id,selector:step.primary_selector,mode};return primary;
    }
    for(const selector of step.fallback_selectors||[]){
      const el=safeQuery(selector);if(isRenderable(el)){state.lastResolution={step_id:step.id,selector,mode:"fallback"};return el;}
    }
    state.lastResolution={step_id:step.id,selector:null,mode:"description-only"};return null;
  }
  function preferredFocusTarget(target){
    if(!target)return null;const r=target.getBoundingClientRect();const isLarge=r.width>innerWidth*.62||r.height>innerHeight*.42;
    if(!isLarge)return target;return target.querySelector?.(".card-head,.next-board-head,h2,h1,[role=heading]")||target;
  }

  function renderStep(){
    cleanupTarget();const step=steps[state.index];if(!step)return completeTour();alignTabForStep(step);
    const target=resolveTarget(step);state.target=target;state.focusTarget=preferredFocusTarget(target);
    if(target){
      const visual=state.focusTarget||target;visual.classList.add("dpro-tutorial-target-active");
      if(!inViewport(visual))visual.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center',inline:'nearest'});
    }
    document.getElementById("dproTutorialKicker").textContent=`First10 ・ ${state.index+1}/${steps.length}`;
    document.getElementById("dproTutorialTitle").textContent=step.title;document.getElementById("dproTutorialBody").textContent=step.body;
    document.getElementById("dproTutorialProgress").style.width=`${Math.round(((state.index+1)/steps.length)*100)}%`;
    document.getElementById("dproTutorialProgressText").textContent=`${state.index+1} / ${steps.length}`;
    document.getElementById("dproTutorialLive").textContent=`${step.title}。${step.body}`;
    const hint=document.getElementById("dproTutorialHint");hint.className="dpro-tutorial-hint";hint.textContent="";
    if(!target){hint.textContent="対象が見つからないため、安全な説明表示に切り替えました。通常操作や業務データには影響しません。";hint.classList.add("show");}
    else if(state.lastResolution?.mode==="fallback"){hint.textContent="主対象が非表示のため、安全な代替位置を表示しています。";hint.classList.add("show");}
    const actions=document.getElementById("dproTutorialActions");actions.innerHTML="";
    if(state.index>0)actions.appendChild(button("戻る","secondary",()=>goTo(state.index-1)));
    const primary=step.advance==="COMPLETE_BUTTON"?button("完了する","",completeTour):button("次へ","",()=>goTo(state.index+1));
    actions.appendChild(primary);actions.appendChild(button("スキップ","ghost",skipTour));actions.appendChild(button("閉じる","ghost",closeTour));
    queuePosition();setTimeout(queuePosition,220);primary.focus();
  }
  function button(label,variant,fn){const b=document.createElement("button");b.type="button";b.className=`dpro-tutorial-btn ${variant||""}`.trim();b.textContent=label;b.addEventListener("click",fn);return b;}
  function goTo(next){
    const n=Math.max(0,Math.min(Number(next)||0,steps.length-1));state.index=n;alignTabForStep(steps[n]);
    writeProgress({state:"IN_PROGRESS",step_index:n});writeSession(n);renderStep();
  }

  function viewportBox(){const vv=window.visualViewport;return{left:vv?.offsetLeft||0,top:vv?.offsetTop||0,width:vv?.width||innerWidth,height:vv?.height||innerHeight};}
  function clampDraggedCard(card,left=null,top=null){
    if(!card)return null;const margin=innerWidth<=760?8:10,vp=viewportBox(),r=card.getBoundingClientRect();
    const rawLeft=left==null?r.left:left,rawTop=top==null?r.top:top;
    const maxLeft=vp.left+Math.max(margin,vp.width-r.width-margin),maxTop=vp.top+Math.max(margin,vp.height-r.height-margin);
    const nextLeft=Math.min(Math.max(rawLeft,vp.left+margin),maxLeft),nextTop=Math.min(Math.max(rawTop,vp.top+margin),maxTop);
    card.style.setProperty("left",`${Math.round(nextLeft)}px`,"important");card.style.setProperty("top",`${Math.round(nextTop)}px`,"important");
    card.style.setProperty("right","auto","important");card.style.setProperty("bottom","auto","important");card.style.setProperty("transform","none","important");return{left:nextLeft,top:nextTop};
  }
  function stopCardDrag(pointerId=null){
    if(!state.drag)return;if(pointerId!=null&&state.drag.pointerId!==pointerId)return;const{handle,pointerId:activePointerId}=state.drag;state.drag=null;
    document.getElementById("dproTutorialCard")?.classList.remove("is-dragging");try{if(handle?.hasPointerCapture?.(activePointerId))handle.releasePointerCapture(activePointerId);}catch{}
  }
  function resetCardDrag(){stopCardDrag();state.manuallyPlaced=false;const card=document.getElementById("dproTutorialCard");if(!card)return;card.classList.remove("is-dragged","is-dragging");for(const prop of["left","top","right","bottom","transform","width"])card.style.removeProperty(prop);}
  function installCardDrag(){
    const card=document.getElementById("dproTutorialCard"),handle=document.getElementById("dproTutorialDragHandle");if(!card||!handle||handle.dataset.dproDragReady==="1")return;handle.dataset.dproDragReady="1";
    handle.addEventListener("pointerdown",event=>{if(!event.isPrimary||(event.pointerType==="mouse"&&event.button!==0))return;const r=card.getBoundingClientRect();state.manuallyPlaced=true;card.classList.add("is-dragged","is-dragging");card.style.setProperty("width",`${Math.min(r.width,viewportBox().width-16)}px`,"important");const start=clampDraggedCard(card,r.left,r.top);state.drag={pointerId:event.pointerId,handle,offsetX:event.clientX-start.left,offsetY:event.clientY-start.top};try{handle.setPointerCapture(event.pointerId);}catch{}event.preventDefault();event.stopPropagation();});
    handle.addEventListener("pointermove",event=>{if(!state.drag||state.drag.pointerId!==event.pointerId)return;clampDraggedCard(card,event.clientX-state.drag.offsetX,event.clientY-state.drag.offsetY);event.preventDefault();event.stopPropagation();});
    const finish=event=>{if(!state.drag||state.drag.pointerId!==event.pointerId)return;const left=Number.isFinite(event.clientX)?event.clientX-state.drag.offsetX:null,top=Number.isFinite(event.clientY)?event.clientY-state.drag.offsetY:null;clampDraggedCard(card,left,top);stopCardDrag(event.pointerId);event.preventDefault();event.stopPropagation();};
    handle.addEventListener("pointerup",finish);handle.addEventListener("pointercancel",finish);handle.addEventListener("lostpointercapture",event=>stopCardDrag(event.pointerId));window.visualViewport?.addEventListener("resize",queuePosition,{passive:true});
  }

  function queuePosition(){if(!state.active)return;cancelAnimationFrame(state.repositionRaf);state.repositionRaf=requestAnimationFrame(positionUi);}
  function clamp(v,min,max){return Math.max(min,Math.min(max,v));}
  function intersectionArea(a,b,pad=0){const left=Math.max(a.left,b.left-pad),top=Math.max(a.top,b.top-pad),right=Math.min(a.right,b.right+pad),bottom=Math.min(a.bottom,b.bottom+pad);return Math.max(0,right-left)*Math.max(0,bottom-top);}
  function positionUi(){
    const focus=document.getElementById("dproTutorialFocus"),card=document.getElementById("dproTutorialCard");if(!focus||!card)return;const target=state.focusTarget||state.target;
    if(!target||!target.isConnected){focus.className="dpro-tutorial-focus is-fallback";if(state.manuallyPlaced){clampDraggedCard(card);return;}card.dataset.placement="center";card.style.left="50%";card.style.top="50%";card.style.right="auto";card.style.bottom="auto";card.style.transform="translate(-50%,-50%)";return;}
    focus.className="dpro-tutorial-focus";focus.style.transform="none";const r=target.getBoundingClientRect(),pad=7;
    focus.style.left=`${Math.max(4,r.left-pad)}px`;focus.style.top=`${Math.max(4,r.top-pad)}px`;focus.style.width=`${Math.max(18,Math.min(innerWidth-8,r.width+pad*2))}px`;focus.style.height=`${Math.max(18,Math.min(innerHeight-8,r.height+pad*2))}px`;
    if(state.manuallyPlaced){clampDraggedCard(card);return;}
    const vp=10,gap=18,cw=Math.min(card.offsetWidth||380,innerWidth-vp*2),ch=Math.min(card.offsetHeight||300,innerHeight-vp*2),fr={left:r.left-pad,top:r.top-pad,right:r.right+pad,bottom:r.bottom+pad};
    const fullR=(state.target&&state.target.isConnected)?state.target.getBoundingClientRect():r,fullRect={left:fullR.left-pad,top:fullR.top-pad,right:fullR.right+pad,bottom:fullR.bottom+pad};
    if(innerWidth<=760){const targetCenter=(r.top+r.bottom)/2,placeTop=targetCenter>innerHeight/2;card.dataset.placement=placeTop?"top-dock":"bottom-dock";card.style.left="8px";card.style.right="8px";card.style.top=placeTop?"8px":"auto";card.style.bottom=placeTop?"auto":"8px";card.style.transform="none";return;}
    const centeredTop=clamp(r.top+(r.height-ch)/2,vp,innerHeight-ch-vp),centeredLeft=clamp(r.left+(r.width-cw)/2,vp,innerWidth-cw-vp);
    const candidates=[{name:"right",left:r.right+gap,top:centeredTop,rank:0},{name:"left",left:r.left-cw-gap,top:centeredTop,rank:1},{name:"below",left:centeredLeft,top:r.bottom+gap,rank:2},{name:"above",left:centeredLeft,top:r.top-ch-gap,rank:3},{name:"right-dock",left:innerWidth-cw-vp,top:centeredTop,rank:4},{name:"left-dock",left:vp,top:centeredTop,rank:5},{name:"bottom-dock",left:centeredLeft,top:innerHeight-ch-vp,rank:6},{name:"top-dock",left:centeredLeft,top:vp,rank:7}].map(c=>{const left=clamp(c.left,vp,innerWidth-cw-vp),top=clamp(c.top,vp,innerHeight-ch-vp),rect={left,top,right:left+cw,bottom:top+ch};return{...c,left,top,focusOverlap:intersectionArea(rect,fr,10),targetOverlap:intersectionArea(rect,fullRect,8),distance:Math.hypot((left+cw/2)-(r.left+r.width/2),(top+ch/2)-(r.top+r.height/2))};});
    candidates.sort((a,b)=>a.focusOverlap-b.focusOverlap||a.targetOverlap-b.targetOverlap||a.rank-b.rank||a.distance-b.distance);const best=candidates[0];card.dataset.placement=best.name;card.style.left=`${best.left}px`;card.style.top=`${best.top}px`;card.style.right="auto";card.style.bottom="auto";card.style.transform="none";
  }

  function guardClicks(event){
    if(state.routing)return;if(!state.active)return;if(event.target.closest?.("#dproTutorialCard,#dproTutorialWelcome,#dproTutorialLauncher"))return;
    event.preventDefault();event.stopPropagation();event.stopImmediatePropagation();
    const hint=document.getElementById("dproTutorialHint");if(hint){hint.textContent="ガイド中は業務データを変更しないため、商品画面の操作を一時的に保護しています。「次へ」で進めてください。";hint.classList.add("show");}
  }
  function guardSubmit(event){if(!state.active)return;event.preventDefault();event.stopPropagation();event.stopImmediatePropagation();}
  function onKeyDown(event){if(!state.active)return;if(event.key==="Escape"){event.preventDefault();closeTour();return;}if(event.key==="Tab")trapFocus(event);}
  function trapFocus(event){const card=document.getElementById("dproTutorialCard");if(!card)return;const nodes=[...card.querySelectorAll('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter(x=>!x.disabled&&x.offsetParent!==null);if(!nodes.length)return;const first=nodes[0],last=nodes[nodes.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}}

  async function waitForAuthUi(timeout=5000){const start=Date.now();while(Date.now()-start<timeout){if(document.getElementById("dproAuthSessionBar")||window.DPRO_AUTH?.session)return true;await new Promise(r=>setTimeout(r,80));}return false;}
  async function boot(){
    buildUi();await waitForAuthUi();
    window.DPRO_TUTORIAL=Object.freeze({
      version:"PETSALON-B08-R3-FIRST10-RUNTIME-V1.2-20260829",product:content.productId,guideVersion,progressKey,stepCount:steps.length,
      start:()=>startTour(0),resume:()=>startTour(Math.min(Number(readProgress().step_index)||0,steps.length-1)),replay:()=>startTour(0,{replay:true}),skip:skipTour,open:openWelcome,
      readProgress,diagnostics:()=>({stepCount:steps.length,index:state.index,active:state.active,resolution:state.lastResolution,progress:readProgress()})
    });
    maybeShowWelcome();
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});else boot();
})();
