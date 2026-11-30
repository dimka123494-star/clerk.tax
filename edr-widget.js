/* ============================================================================
   Блок «Перевірте контрагента» — перевірка компанії за ЄДРПОУ або назвою.
   Відкриває forwardcarua.com/perevirka-kompanii (сервіс ТОВ «ФОРВАРД КАР ЮА»):
   картка ЄДР, санкції й реєстр боржників — безкоштовно, аналіз ризиків з PDF — платно.
   Підключення: <div data-edr-check data-src="suprovid" data-title="…" data-text="…"></div>
                <script src="/edr-widget.js" defer></script>
   ============================================================================ */
(function () {
  "use strict";
  var BASE = "https://forwardcarua.com/perevirka-kompanii";
  var UTM = "clerk-tax";
  var C = {"bg": "#ffffff", "border": "rgba(0,0,0,.12)", "radius": "14px", "r2": "10px", "font": "'DM Sans',system-ui,sans-serif", "text": "#1a1a2e", "muted": "#5f6b7a", "accent": "#0a0f0d", "onAccent": "#ffffff", "ring": "rgba(16,185,129,.25)", "check": "#10B981"};

  var css =
    ".edr-ck{background:" + C.bg + ";border:1px solid " + C.border + ";border-radius:" + C.radius + ";padding:24px 26px;margin:0;font-family:" + C.font + ";color:" + C.text + ";text-align:left}" +
    ".edr-ck h3{margin:0 0 6px;font-size:22px;font-weight:800;line-height:1.25;letter-spacing:-.01em;color:" + C.text + "}" +
    ".edr-ck p{margin:0 0 16px;font-size:15.5px;color:" + C.muted + ";line-height:1.55}" +
    ".edr-ck form{display:flex;gap:10px;flex-wrap:wrap}" +
    ".edr-ck input{flex:1 1 260px;min-width:0;border:1.5px solid " + C.border + ";border-radius:" + C.r2 + ";padding:14px 15px;font:500 16px/1.2 " + C.font + ";color:" + C.text + ";background:#fff}" +
    ".edr-ck input:focus{outline:none;border-color:" + C.accent + ";box-shadow:0 0 0 3px " + C.ring + "}" +
    ".edr-ck button{border:0;border-radius:" + C.r2 + ";padding:14px 24px;background:" + C.accent + ";color:" + C.onAccent + ";font:700 16px/1.2 " + C.font + ";cursor:pointer;white-space:nowrap}" +
    ".edr-ck button:hover{filter:brightness(1.08)}" +
    ".edr-ck ul{display:flex;flex-wrap:wrap;gap:6px 18px;margin:14px 0 0;padding:0;list-style:none;font-size:14px;color:" + C.muted + "}" +
    ".edr-ck li:before{content:'✓ ';color:" + C.check + ";font-weight:700}" +
    ".edr-ck .edr-err{color:#b91c1c;font-size:14px;margin:8px 0 0;display:none}" +
    ".edr-ck small{display:block;margin-top:12px;font-size:12.5px;color:" + C.muted + "}" +
    "@media(max-width:480px){.edr-ck{padding:20px}.edr-ck button{flex:1 1 100%}}";

  function build(el) {
    var src = el.getAttribute("data-src") || "site";
    var box = document.createElement("div");
    box.className = "edr-ck";
    box.innerHTML =
      "<h3></h3><p></p>" +
      '<form novalidate><label style="position:absolute;left:-9999px" for="edr-' + src + '">Код ЄДРПОУ або назва компанії</label>' +
      '<input id="edr-' + src + '" name="q" autocomplete="off" inputmode="search" maxlength="120" placeholder="Код ЄДРПОУ або назва компанії">' +
      '<button type="submit">Перевірити компанію</button></form>' +
      '<div class="edr-err" role="alert">Введіть 8 цифр коду ЄДРПОУ або щонайменше 3 літери назви</div>' +
      "<ul><li>Стан у ЄДР і керівник</li><li>Санкції РНБО</li><li>Реєстр боржників</li><li>Суди й банкрутство</li></ul>" +
      "<small>Перевірка відкриється на forwardcarua.com — сервісі нашої компанії ТОВ «ФОРВАРД КАР ЮА». Картка компанії — безкоштовно.</small>";
    box.querySelector("h3").textContent = el.getAttribute("data-title") || "Перевірте контрагента перед угодою";
    box.querySelector("p").textContent = el.getAttribute("data-text") || "Перед договором чи передоплатою: чи діє компанія, хто керівник, чи немає санкцій, боргів, банкрутства й судів.";
    var form = box.querySelector("form"), inp = box.querySelector("input"), err = box.querySelector(".edr-err");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var q = String(inp.value || "").replace(/[«»"“”„']/g, " ").replace(/^\s*(ТОВАРИСТВО З ОБМЕЖЕНОЮ ВІДПОВІДАЛЬНІСТЮ|ПРИВАТНЕ ПІДПРИЄМСТВО|ТОВ|ТзОВ|ПП|ПрАТ|ПАТ|АТ|ДП|КП|ФГ)\s+/i, "").trim().replace(/\s+/g, " ");
      var digits = q.replace(/\D/g, "");
      if (/^[\d\s-]+$/.test(q)) { if (digits.length !== 8) q = ""; else q = digits; }
      else if (q.replace(/[^A-Za-zА-Яа-яІіЇїЄєҐґ]/g, "").length < 3) q = "";
      if (!q) { err.style.display = "block"; inp.focus(); return; }
      err.style.display = "none";
      var url = BASE + "?q=" + encodeURIComponent(q) + "&utm_source=" + UTM + "&utm_medium=referral&utm_campaign=" + encodeURIComponent(src) + "#pkSearch";
      try { if (typeof gtag === "function") gtag("event", "check_company_click", { source: src }); } catch (x) {}
      var w = window.open(url, "_blank", "noopener");
      if (!w) location.href = url;
    });
    el.replaceWith(box);
  }

  function init() {
    var els = document.querySelectorAll("[data-edr-check]");
    if (!els.length) return;
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    for (var i = 0; i < els.length; i++) build(els[i]);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
