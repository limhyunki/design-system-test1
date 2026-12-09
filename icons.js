/* Icons 데이터: assets/icons-lib/<category>-<name>.svg (Figma icon/<category>/<name>/<size>) */
window.ICON_LIB = {
 "display": {
  "size": 96,
  "names": [
   "bill",
   "card",
   "consultation",
   "delivery",
   "device",
   "device-complete",
   "device-request",
   "device-signal-off",
   "device-verified",
   "error",
   "esim",
   "esim-change",
   "identity",
   "identity-check",
   "image",
   "info-input",
   "internet",
   "loading",
   "mnp-agreement",
   "no-data",
   "no-image",
   "no-video",
   "number-select",
   "phone-notification",
   "qr-scan",
   "reboot",
   "request-form",
   "service-confirm",
   "sim-activate",
   "sim-card",
   "sim-insert",
   "sim-into-tray",
   "sim-tray",
   "sim-tray-eject",
   "sim-tray-insert",
   "success"
  ]
 },
 "spot": {
  "size": 48,
  "names": [
   "activated",
   "bill",
   "capture",
   "card",
   "consultation",
   "delivery",
   "device",
   "device-activation-settings",
   "device-buy",
   "device-complete",
   "device-exchange",
   "device-internet",
   "device-notification",
   "device-request",
   "device-signal-off",
   "device-verified",
   "error",
   "esim",
   "esim-change",
   "identity",
   "identity-check",
   "image",
   "info-input",
   "internet-iptv",
   "kakao",
   "loading",
   "mnp-agreement",
   "no-data",
   "no-image",
   "no-video",
   "notification",
   "number-select",
   "reboot",
   "request-form",
   "service-confirm",
   "service-opening",
   "sim-activate",
   "sim-card",
   "sim-insert",
   "sim-into-tray",
   "sim-tray",
   "sim-tray-insert",
   "sim_into_tray",
   "success",
   "video"
  ]
 },
 "ui": {
  "size": 24,
  "names": [
   "back",
   "calendar",
   "call",
   "cancel-money",
   "cart",
   "chat",
   "chevron-double-left",
   "chevron-double-right",
   "chevron-down",
   "chevron-left",
   "chevron-right",
   "chevron-up",
   "clock",
   "close",
   "close-fill",
   "filter",
   "gift",
   "group",
   "heart-chat",
   "help",
   "help-fill",
   "home",
   "info",
   "info-fill",
   "internet",
   "like",
   "location",
   "minus",
   "money",
   "nav-close",
   "notice-chat",
   "notification",
   "plus",
   "plus-fill",
   "point",
   "refresh",
   "search",
   "share",
   "step-number",
   "store",
   "sync",
   "volume"
  ]
 }
};

(function () {
  const meta = {
    display: { label: "Display", size: 96, token: (n) => `icon/display/${n}/96`, note: "96px · 안내·완료·오류 등 화면 중심 대형 아이콘" },
    spot: { label: "Spot", size: 48, token: (n) => `icon/spot/${n}/48`, note: "48px · 리스트·카드 안의 중형 아이콘" },
    ui: { label: "UI", size: 24, token: (n) => `icon/UI/${n}`, note: "24px 기준 · 20·16px 등 사이즈 변형은 Figma 참고" },
  };
  const file = (c, n) => `assets/icons-lib/${c}-${n}.svg`;
  let panel;
  function copy(text, msg) {
    const fallback = () => {
      const t = document.createElement("textarea");
      t.value = text; t.style.cssText = "position:fixed;opacity:0;top:0;left:0";
      document.body.appendChild(t); t.select();
      let ok = false; try { ok = document.execCommand("copy"); } catch (e) {}
      t.remove(); showToast(ok ? msg : "복사에 실패했어요. 다운로드를 이용해 주세요");
    };
    if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(() => showToast(msg), fallback);
    else fallback();
  }
  function ensurePanel() {
    if (panel) return panel;
    panel = document.createElement("div");
    panel.className = "ic-panel"; panel.hidden = true;
    panel.innerHTML = `<div class="ic-panel-bg" data-close></div><div class="ic-panel-box" role="dialog" aria-modal="true">
      <button class="ic-panel-x" data-close type="button" aria-label="닫기">×</button>
      <div class="ic-panel-view"><img alt=""></div>
      <div class="ic-panel-name"></div><div class="ic-panel-sub"></div>
      <div class="ic-panel-btns">
        <button type="button" data-act="dl">SVG 다운로드</button>
        <button type="button" data-act="svg">SVG 코드 복사</button>
        <button type="button" data-act="name">이름 복사</button>
      </div></div>`;
    document.body.appendChild(panel);
    panel.addEventListener("click", (e) => {
      if (e.target.closest("[data-close]")) { panel.hidden = true; return; }
      const b = e.target.closest("[data-act]"); if (!b) return;
      const { c, n } = panel.dataset, token = meta[c].token(n);
      if (b.dataset.act === "name") { copy(token, `${token} 복사됨`); return; }
      const text = panel._svg;
      if (!text) { showToast("SVG를 아직 불러오는 중이에요. 잠시 후 다시 눌러주세요"); return; }
      if (b.dataset.act === "svg") { copy(text, "SVG 코드 복사됨"); return; }
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([text], { type: "image/svg+xml" }));
      a.download = `${c}-${n}.svg`; a.click(); URL.revokeObjectURL(a.href);
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") panel.hidden = true; });
    return panel;
  }
  function open(c, n) {
    const p = ensurePanel(); p.dataset.c = c; p.dataset.n = n;
    const im = p.querySelector("img"); im.src = file(c, n); im.style.width = (c === "ui" ? 96 : c === "spot" ? 128 : 160) + "px";
    p.querySelector(".ic-panel-name").textContent = meta[c].token(n);
    p.querySelector(".ic-panel-sub").textContent = `${meta[c].label} · ${meta[c].size}px · ${c}-${n}.svg`;
    p._svg = ""; p.hidden = false;
    fetch(file(c, n)).then((r) => r.text()).then((t) => { if (p.dataset.n === n && p.dataset.c === c) p._svg = t; }).catch(() => {});
  }
  function render(c) {
    const host = document.querySelector(`[data-ic-grid="${c}"]`); if (!host) return;
    const q = (document.querySelector(`[data-ic-search="${c}"]`)?.value || "").trim().toLowerCase();
    const list = ICON_LIB[c].names.filter((n) => n.includes(q));
    host.innerHTML = list.map((n) => `<button class="ic-card" type="button" data-n="${n}" title="${meta[c].token(n)}">
      <span class="ic-thumb"><img src="${file(c, n)}" alt="${n}" width="${Math.min(meta[c].size, 64)}" height="${Math.min(meta[c].size, 64)}"></span><span class="ic-name">${n}</span></button>`).join("")
      || `<p class="ic-empty">검색 결과가 없어요.</p>`;
    const cnt = document.querySelector(`[data-ic-count="${c}"]`); if (cnt) cnt.textContent = `${list.length} / ${ICON_LIB[c].names.length}`;
  }
  Object.keys(meta).forEach((c) => {
    render(c);
    document.querySelector(`[data-ic-search="${c}"]`)?.addEventListener("input", () => render(c));
    document.querySelector(`[data-ic-grid="${c}"]`)?.addEventListener("click", (e) => {
      const b = e.target.closest(".ic-card"); if (b) open(c, b.dataset.n);
    });
  });
})();
