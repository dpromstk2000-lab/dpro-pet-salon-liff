(() => {
  "use strict";
  if (window.__DPRO_PETSALON_EVG_R8_INSTALLED__) return;
  window.__DPRO_PETSALON_EVG_R8_INSTALLED__ = true;

  const VERSION = "PETSALON-EVG-R8-V21-20260922";
  let dirty = false;
  let feedbackObserver = null;

  const $ = (id) => document.getElementById(id);

  function injectStyle() {
    if ($("petsalonEvergreenR8Style")) return;
    const style = document.createElement("style");
    style.id = "petsalonEvergreenR8Style";
    style.textContent = `
      .evg-r8-save-state{
        margin-top:10px;padding:9px 10px;border:1px solid #d8cabf;border-radius:12px;
        background:#fffaf7;color:#6f625a;font-size:11px;line-height:1.5;font-weight:800
      }
      .evg-r8-save-state.dirty{background:#fff5dd;border-color:#e4c16f;color:#7a5600}
      .evg-r8-save-state.saving{background:#eef5ff;border-color:#b8cee7;color:#315f8f}
      .evg-r8-toggle-wrap{margin-top:8px}
      .evg-r8-toggle{
        display:flex;align-items:center;gap:10px;min-height:48px;padding:10px 11px;
        border:1px solid #d8cabf;border-radius:14px;background:#fffaf7;cursor:pointer
      }
      .evg-r8-toggle input{
        appearance:none;-webkit-appearance:none;width:44px;height:25px;min-width:44px;
        margin:0;border:1px solid #b7aaa0;border-radius:999px;background:#ddd4cd;position:relative;cursor:pointer
      }
      .evg-r8-toggle input::after{
        content:"";position:absolute;left:3px;top:3px;width:17px;height:17px;border-radius:50%;
        background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.24);transition:.18s
      }
      .evg-r8-toggle input:checked{background:#8a5a3c;border-color:#8a5a3c}
      .evg-r8-toggle input:checked::after{transform:translateX(19px)}
      .evg-r8-toggle input:focus-visible{outline:3px solid rgba(138,90,60,.2);outline-offset:2px}
      .evg-r8-toggle strong{display:block;font-size:13px}
      .evg-r8-toggle small{display:block;margin-top:2px;color:#7d6f66;font-size:10px;line-height:1.45}
      .evg-r8-dependency{
        margin:12px 0;padding:12px 13px;border:1px solid #d8cabf;border-radius:14px;
        background:#fffaf7;color:#5f554f;font-size:11px;line-height:1.65
      }
      .evg-r8-dependency strong{display:block;font-size:12px;color:#4b3328;margin-bottom:4px}
      .evg-r8-dependency ul{margin:6px 0 0;padding-left:1.35em}
      .evg-r8-hidden-select{position:absolute!important;left:-9999px!important;width:1px!important;height:1px!important;opacity:0!important}
    `;
    document.head.appendChild(style);
  }

  function ensureSaveState() {
    const index = document.querySelector("#tab-settings .settings-index");
    if (!index) return null;
    let el = $("petsalonEvergreenSaveState");
    if (!el) {
      el = document.createElement("div");
      el.id = "petsalonEvergreenSaveState";
      el.className = "evg-r8-save-state";
      index.appendChild(el);
    }
    return el;
  }

  function setSaveState(mode, message) {
    const el = ensureSaveState();
    if (!el) return;
    el.className = `evg-r8-save-state ${mode || ""}`.trim();
    if (message) {
      el.textContent = message;
      return;
    }
    if (mode === "dirty") el.textContent = "● 未保存の変更があります。保存または設定再取得を行ってください。";
    else if (mode === "saving") el.textContent = "… 設定を保存しています。";
    else el.textContent = "✓ 現在の設定は保存済みです。";
  }

  function setDirty(next) {
    dirty = Boolean(next);
    setSaveState(dirty ? "dirty" : "");
  }

  function hardenAdminCode() {
    const input = $("adminCode");
    if (!input) return;
    input.setAttribute("autocomplete", "new-password");
    input.setAttribute("autocapitalize", "off");
    input.setAttribute("spellcheck", "false");
    input.setAttribute("data-1p-ignore", "true");
    input.setAttribute("data-lpignore", "true");
    input.setAttribute("name", "dpro_petsalon_owner_management_code");
  }

  function syncToggleFromSelect() {
    const select = $("setAllowMultiPetSameTime");
    const toggle = $("evgR8AllowMultiPetSameTime");
    if (!select || !toggle) return;
    toggle.checked = String(select.value) !== "false";
  }

  function ensureBooleanToggle() {
    const select = $("setAllowMultiPetSameTime");
    if (!select || $("evgR8AllowMultiPetSameTime")) return;

    select.classList.add("evg-r8-hidden-select");

    const wrap = document.createElement("div");
    wrap.className = "evg-r8-toggle-wrap";
    wrap.innerHTML = `
      <label class="evg-r8-toggle" for="evgR8AllowMultiPetSameTime">
        <input id="evgR8AllowMultiPetSameTime" type="checkbox">
        <span>
          <strong>同じ飼い主さまの多頭予約を同時間で受け付ける</strong>
          <small>OFFにすると通常予約と同じ同時間上限で判定します。</small>
        </span>
      </label>
    `;
    select.insertAdjacentElement("afterend", wrap);

    const toggle = $("evgR8AllowMultiPetSameTime");
    toggle.addEventListener("change", () => {
      select.value = toggle.checked ? "true" : "false";
      select.dispatchEvent(new Event("input", { bubbles: true }));
      select.dispatchEvent(new Event("change", { bubbles: true }));
      setDirty(true);
      updateDependencyMessage();
    });

    select.addEventListener("change", () => {
      syncToggleFromSelect();
      updateDependencyMessage();
    });

    syncToggleFromSelect();
  }

  function ensureDependencyBox() {
    const panel = $("settings-panel-rules");
    if (!panel || $("petsalonEvergreenDependency")) return;
    const card = panel.querySelector(".card") || panel;
    const actions = card.querySelector(".settings-panel-actions");
    const box = document.createElement("div");
    box.id = "petsalonEvergreenDependency";
    box.className = "evg-r8-dependency";
    box.innerHTML = `
      <strong>予約ルールの依存関係</strong>
      <div id="petsalonEvergreenDependencyMessage"></div>
      <ul>
        <li>「同時間で多頭受付」をONにしても、1日の予約上限・同時間の予約数・多頭最大頭数はすべて適用されます。</li>
        <li>予約枠は30分を基本とし、60/90/120分は店舗設定として明示的に選択した場合だけ使用します。</li>
        <li>設定を変更しても保存するまでは本番ルールへ反映されません。</li>
      </ul>
    `;
    if (actions) actions.insertAdjacentElement("beforebegin", box);
    else card.appendChild(box);
    updateDependencyMessage();
  }

  function updateDependencyMessage() {
    const el = $("petsalonEvergreenDependencyMessage");
    if (!el) return;
    const same = $("setAllowMultiPetSameTime")?.value !== "false";
    const maxDay = $("setMaxReservations")?.value || "-";
    const maxSlot = $("setMaxReservationsPerSlot")?.value || "-";
    const maxPets = $("setMaxPetsPerGroup")?.value || "-";
    const minutes = $("setSlotMinutes")?.value || "30";
    el.textContent =
      `現在：1日 ${maxDay}件 / 同時間 ${maxSlot}組 / 多頭最大 ${maxPets}頭 / ${minutes}分枠 / 同時間多頭 ${same ? "ON" : "OFF"}`;
  }

  function bindDirtyTracking() {
    const tab = $("tab-settings");
    if (!tab || tab.dataset.evgR8DirtyBound === "1") return;
    tab.dataset.evgR8DirtyBound = "1";

    const onChange = (event) => {
      const target = event.target;
      if (!(target instanceof HTMLInputElement || target instanceof HTMLSelectElement || target instanceof HTMLTextAreaElement)) return;
      if (target.id === "adminCode" || target.id === "workerUrl" || target.id === "shopCode") return;
      setDirty(true);
      updateDependencyMessage();
    };

    tab.addEventListener("input", onChange);
    tab.addEventListener("change", onChange);

    $("loadSettingsBtn")?.addEventListener("click", () => {
      setSaveState("saving", "… 保存済み設定を再取得しています。");
      window.setTimeout(() => {
        syncToggleFromSelect();
        updateDependencyMessage();
        setDirty(false);
      }, 900);
    });

    $("setRulePreset")?.addEventListener("change", () => {
      window.setTimeout(() => {
        syncToggleFromSelect();
        updateDependencyMessage();
      }, 0);
    });

    window.addEventListener("beforeunload", (event) => {
      if (!dirty) return;
      event.preventDefault();
      event.returnValue = "";
    });
  }

  function observeSaveFeedback() {
    if (feedbackObserver) return;
    const el = $("settingsSaveFeedback") || document.querySelector("#tab-settings .settings-save-feedback");
    if (!el) return;

    const sync = () => {
      const text = String(el.textContent || "");
      const cls = el.className || "";
      if (/保存中/.test(text) || /saving/.test(cls)) {
        setSaveState("saving");
        return;
      }
      if (/失敗/.test(text) || /\berr\b/.test(cls)) {
        setSaveState("dirty", "● 保存に失敗しました。変更内容は未保存です。");
        dirty = true;
        return;
      }
      if (/保存しました|変更はありません/.test(text)) {
        dirty = false;
        setSaveState("");
        syncToggleFromSelect();
        updateDependencyMessage();
      }
    };

    feedbackObserver = new MutationObserver(sync);
    feedbackObserver.observe(el, { childList: true, subtree: true, attributes: true, characterData: true });
    sync();
  }

  function boot() {
    injectStyle();
    hardenAdminCode();
    ensureSaveState();
    ensureBooleanToggle();
    ensureDependencyBox();
    bindDirtyTracking();
    observeSaveFeedback();

    [250, 700, 1500, 2600].forEach((ms) => {
      window.setTimeout(() => {
        syncToggleFromSelect();
        updateDependencyMessage();
        if (!dirty) setSaveState("");
      }, ms);
    });

    console.info(`DPRO PET SALON EVERGREEN R8 ready: ${VERSION}`);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
