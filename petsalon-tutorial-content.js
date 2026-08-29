/* DPRO TUTORIAL CONTENT / PET SALON / BATCH-08 R3
 * Exactly 10 steps. Authority: accepted R1 First10 contract.
 * Business mutation: 0.
 */
(() => {
  "use strict";
  window.DPRO_TUTORIAL_CONTENT = Object.freeze({
  "productId": "PETSALON",
  "productName": "DPRO PET SALON LINE",
  "guideVersion": "PETSALON-B08-FIRST10-V1.0-20260829",
  "contractVersion": "DPRO-TUTORIAL-BATCH08-PETSALON-FIRST10-R1-V1.0",
  "updatedAt": "2026-08-29",
  "tutorial": {
    "id": "petsalon-b08-first10-owner",
    "guide_version": "PETSALON-B08-FIRST10-V1.0-20260829",
    "audience": [
      "owner"
    ],
    "start_page": "owner.html",
    "cross_page": false,
    "estimated_minutes": 10,
    "first10_count": 10,
    "business_mutation_design": 0,
    "route_policy": {
      "page": "owner.html",
      "safe_query_keys": [
        "shop_code",
        "open_tab"
      ],
      "shop_code": "pet_salon_demo",
      "open_tab_allowed": [
        "dashboard",
        "manual",
        "customerSearch",
        "followups"
      ]
    },
    "steps": [
      {
        "id": "petsalon-b08-ft10-01",
        "order": 1,
        "role_surface": "owner / page overview",
        "route": "owner.html?shop_code=pet_salon_demo&open_tab=dashboard",
        "safe_query_parameters": {
          "shop_code": "pet_salon_demo",
          "open_tab": "dashboard"
        },
        "primary_selector": ".hero",
        "fallback_selectors": [
          "body"
        ],
        "title": "管理画面の入口",
        "body": "最初にオーナー管理画面全体を確認します。ここでは保存や送信は行いません。",
        "advance": "NEXT_BUTTON",
        "mutation": "NONE",
        "resume_key": "petsalon:b08:first10:01",
        "resume_destination": "owner.html?shop_code=pet_salon_demo&open_tab=dashboard"
      },
      {
        "id": "petsalon-b08-ft10-02",
        "order": 2,
        "role_surface": "owner / today navigation",
        "route": "owner.html?shop_code=pet_salon_demo&open_tab=dashboard",
        "safe_query_parameters": {
          "shop_code": "pet_salon_demo",
          "open_tab": "dashboard"
        },
        "primary_selector": ".tab[data-tab=\"dashboard\"]",
        "fallback_selectors": [
          ".tabs",
          ".hero"
        ],
        "title": "今日の管理",
        "body": "毎日の確認は「今日の管理」から始めます。タブの場所だけを確認します。",
        "advance": "NEXT_BUTTON",
        "mutation": "UI_ONLY",
        "resume_key": "petsalon:b08:first10:02",
        "resume_destination": "owner.html?shop_code=pet_salon_demo&open_tab=dashboard"
      },
      {
        "id": "petsalon-b08-ft10-03",
        "order": 3,
        "role_surface": "owner / treatment workflow display",
        "route": "owner.html?shop_code=pet_salon_demo&open_tab=dashboard",
        "safe_query_parameters": {
          "shop_code": "pet_salon_demo",
          "open_tab": "dashboard"
        },
        "primary_selector": "#nextWorkflowCard",
        "fallback_selectors": [
          "#tab-dashboard",
          ".section.active"
        ],
        "title": "今日の施術進捗",
        "body": "「受付する → 施術開始 → お迎え可能 → お渡し完了」の流れを確認します。ガイドは各進捗ボタンを押しません。",
        "advance": "NEXT_BUTTON",
        "mutation": "NONE",
        "resume_key": "petsalon:b08:first10:03",
        "resume_destination": "owner.html?shop_code=pet_salon_demo&open_tab=dashboard"
      },
      {
        "id": "petsalon-b08-ft10-04",
        "order": 4,
        "role_surface": "owner / today tasks display",
        "route": "owner.html?shop_code=pet_salon_demo&open_tab=dashboard",
        "safe_query_parameters": {
          "shop_code": "pet_salon_demo",
          "open_tab": "dashboard"
        },
        "primary_selector": "#todayTasksBox",
        "fallback_selectors": [
          "#tab-dashboard",
          ".section.active"
        ],
        "title": "未対応タスク",
        "body": "予約希望・変更/キャンセル希望・ホテル申込・LINE送信待ちなど、未対応の確認場所を見ます。",
        "advance": "NEXT_BUTTON",
        "mutation": "NONE",
        "resume_key": "petsalon:b08:first10:04",
        "resume_destination": "owner.html?shop_code=pet_salon_demo&open_tab=dashboard"
      },
      {
        "id": "petsalon-b08-ft10-05",
        "order": 5,
        "role_surface": "owner / manual booking navigation",
        "route": "owner.html?shop_code=pet_salon_demo&open_tab=manual",
        "safe_query_parameters": {
          "shop_code": "pet_salon_demo",
          "open_tab": "manual"
        },
        "primary_selector": ".tab[data-tab=\"manual\"]",
        "fallback_selectors": [
          ".tabs",
          "#tab-manual"
        ],
        "title": "電話受付の場所",
        "body": "電話・店頭予約を扱う「電話受付」タブの場所を確認します。予約登録は行いません。",
        "advance": "NEXT_BUTTON",
        "mutation": "UI_ONLY",
        "resume_key": "petsalon:b08:first10:05",
        "resume_destination": "owner.html?shop_code=pet_salon_demo&open_tab=manual"
      },
      {
        "id": "petsalon-b08-ft10-06",
        "order": 6,
        "role_surface": "owner / manual booking form display",
        "route": "owner.html?shop_code=pet_salon_demo&open_tab=manual",
        "safe_query_parameters": {
          "shop_code": "pet_salon_demo",
          "open_tab": "manual"
        },
        "primary_selector": "#tab-manual .grid.sidebar",
        "fallback_selectors": [
          "#tab-manual"
        ],
        "title": "電話受付フォーム",
        "body": "入力欄と登録前確認の位置だけを確認します。実在する顧客情報の入力や予約登録はしません。",
        "advance": "NEXT_BUTTON",
        "mutation": "NONE",
        "resume_key": "petsalon:b08:first10:06",
        "resume_destination": "owner.html?shop_code=pet_salon_demo&open_tab=manual"
      },
      {
        "id": "petsalon-b08-ft10-07",
        "order": 7,
        "role_surface": "owner / customer search navigation",
        "route": "owner.html?shop_code=pet_salon_demo&open_tab=customerSearch",
        "safe_query_parameters": {
          "shop_code": "pet_salon_demo",
          "open_tab": "customerSearch"
        },
        "primary_selector": ".tab[data-tab=\"customerSearch\"]",
        "fallback_selectors": [
          ".tabs",
          "#tab-customerSearch"
        ],
        "title": "顧客検索の場所",
        "body": "飼い主・LINE名・ペット名・犬種などを探す「顧客検索」の場所を確認します。",
        "advance": "NEXT_BUTTON",
        "mutation": "UI_ONLY",
        "resume_key": "petsalon:b08:first10:07",
        "resume_destination": "owner.html?shop_code=pet_salon_demo&open_tab=customerSearch"
      },
      {
        "id": "petsalon-b08-ft10-08",
        "order": 8,
        "role_surface": "owner / customer search display",
        "route": "owner.html?shop_code=pet_salon_demo&open_tab=customerSearch",
        "safe_query_parameters": {
          "shop_code": "pet_salon_demo",
          "open_tab": "customerSearch"
        },
        "primary_selector": "#tab-customerSearch .card",
        "fallback_selectors": [
          "#tab-customerSearch"
        ],
        "title": "顧客・ペット検索",
        "body": "検索画面の構成だけを確認します。練習用に実在顧客の個人情報を入力する必要はありません。",
        "advance": "NEXT_BUTTON",
        "mutation": "NONE",
        "resume_key": "petsalon:b08:first10:08",
        "resume_destination": "owner.html?shop_code=pet_salon_demo&open_tab=customerSearch"
      },
      {
        "id": "petsalon-b08-ft10-09",
        "order": 9,
        "role_surface": "owner / LINE followup navigation",
        "route": "owner.html?shop_code=pet_salon_demo&open_tab=followups",
        "safe_query_parameters": {
          "shop_code": "pet_salon_demo",
          "open_tab": "followups"
        },
        "primary_selector": ".tab[data-tab=\"followups\"]",
        "fallback_selectors": [
          ".tabs",
          "#tab-followups"
        ],
        "title": "LINE案内の場所",
        "body": "次回予約・お礼・休眠対策などのLINE案内を確認するタブの場所を見ます。",
        "advance": "NEXT_BUTTON",
        "mutation": "UI_ONLY",
        "resume_key": "petsalon:b08:first10:09",
        "resume_destination": "owner.html?shop_code=pet_salon_demo&open_tab=followups"
      },
      {
        "id": "petsalon-b08-ft10-10",
        "order": 10,
        "role_surface": "owner / LINE followup list display",
        "route": "owner.html?shop_code=pet_salon_demo&open_tab=followups",
        "safe_query_parameters": {
          "shop_code": "pet_salon_demo",
          "open_tab": "followups"
        },
        "primary_selector": "#tab-followups .card",
        "fallback_selectors": [
          "#tab-followups"
        ],
        "title": "LINE案内一覧",
        "body": "案内一覧の見方だけを確認してFirst10を完了します。ガイドはLINE送信・送信済み変更を行いません。",
        "advance": "COMPLETE_BUTTON",
        "mutation": "NONE",
        "resume_key": "petsalon:b08:first10:10",
        "resume_destination": "owner.html?shop_code=pet_salon_demo&open_tab=followups"
      }
    ],
    "safety": {
      "auto_business_mutation": false,
      "auto_form_submit": false,
      "auto_action_button_click": false,
      "allowed_automatic_ui_actions": [
        "owner tab visibility only"
      ],
      "empty_state_is_valid": true,
      "real_customer_data_required": false,
      "demo_prepare_required": false,
      "forbidden_endpoints": [
        "/api/health",
        "/api/admin/system-check"
      ]
    }
  }
});
})();
