const toast = document.getElementById("toast");
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(showToast.t);
  showToast.t = setTimeout(() => toast.classList.remove("show"), 1600);
}

/* ---------- Color swatches ---------- */
const grid = document.getElementById("colorGrid");
(grid ? window.BRAND_COLORS || [] : []).forEach(({ name, hex }) => {
  const b = document.createElement("button");
  b.className = "swatch";
  b.innerHTML = `<div class="chip" style="background:${hex}"></div>
    <div class="meta"><div class="name">${name}</div><div class="hex">${hex}</div></div>`;
  b.onclick = () => { navigator.clipboard?.writeText(hex); showToast(`${hex} 복사됨`); };
  grid.appendChild(b);
});

document.addEventListener("click", (e) => {
  const c = e.target.closest("[data-copy]"); if (!c) return;
  const v = c.dataset.copy;
  try { navigator.clipboard && navigator.clipboard.writeText(v); } catch (err) {}
  showToast(`${v} 복사됨`);
});

/* ---------- Component spec tables (화면에 실제 적용된 값을 읽어서 표시) ---------- */
function specTable(el, head, rows) {
  el.innerHTML = `<table><thead><tr><th></th>${head.map((h) => `<th>${h}</th>`).join("")}</tr></thead>
    <tbody>${rows.map(([k, vals]) => `<tr><th>${k}</th>${vals.map((v) => `<td>${v}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
}
function renderSpecs(page) {
  const btns = [...page.querySelectorAll(".btn[data-size]")];
  const bs = page.querySelector('.spec[data-spec="button"]');
  if (bs && btns.length) {
    const cs = btns.map((b) => getComputedStyle(b));
    specTable(bs, btns.map((b) => b.dataset.size), [
      ["Height", cs.map((c) => c.height)],
      ["Radius", cs.map((c) => c.borderTopLeftRadius)],
      ["Font size", cs.map((c) => c.fontSize)],
      ["Padding X", cs.map((c) => c.paddingLeft)]
    ]);
  }
  const inp = page.querySelector("[data-spec-input]");
  const is = page.querySelector('.spec[data-spec="input"]');
  if (inp && is) {
    const c = getComputedStyle(inp);
    specTable(is, ["Default"], [["Height", [c.height]], ["Radius", [c.borderTopLeftRadius]], ["Font size", [c.fontSize]]]);
  }
}

/* ---------- Router ----------
   #/overview  #/brand/logo  #/foundations/spacing
   #/components  #/components/pc  #/components/pc/button  #/components/mo/input */
function route() {
  const m = location.hash.match(/^#\/(\w+)(?:\/(\w+))?(?:\/(\w+))?/) || [];
  const top = m[1] || "overview";
  let key = top, plat = null, section = m[2];
  if (top === "components" && (m[2] === "pc" || m[2] === "mo")) {
    plat = m[2]; key = `components-${plat}`; section = m[3];
  }
  const pages = [...document.querySelectorAll("[data-page]")];
  if (!pages.some((p) => p.dataset.page === key)) { key = "overview"; plat = null; section = null; }
  const shown = pages.find((p) => p.dataset.page === key);
  pages.forEach((p) => (p.hidden = p !== shown));
  // 컴포넌트 · Foundations는 한 번에 하나씩: #/components/pc/gnb, #/foundations/color (경로가 없으면 첫 번째)
  const pre = plat ? `components-${plat}-` : (top === "foundations" || top === "brand" || top === "icons") ? `${top}-` : null;
  if (pre) {
    const secs = [...shown.querySelectorAll(".section")];
    if (!section || !secs.some((s) => s.id === pre + section)) section = secs[0].id.replace(pre, "");
    secs.forEach((s) => (s.hidden = s.id !== pre + section));
  }

  // 사이드바 상태
  document.querySelectorAll("[data-route]").forEach((a) => a.classList.toggle("active", a.dataset.route === top));
  document.querySelectorAll(".side-group").forEach((g) => {
    const on = g.dataset.group === top;
    g.classList.toggle("open", on || g.dataset.keep === "1");
    g.querySelector(":scope > .side-link").classList.toggle("active", on);
  });
  document.querySelectorAll(".sub-group").forEach((g) => {
    const on = g.dataset.sub === plat;
    g.classList.toggle("open", on || g.dataset.keep === "1");
    g.querySelector(":scope > .sub-toggle").classList.toggle("active", on);
  });
  const base = plat ? `#/${top}/${plat}/` : `#/${top}/`;
  document.querySelectorAll(".side-sub a").forEach((a) =>
    a.classList.toggle("active", !!section && (a.getAttribute("href") === base + section || (a.dataset.match || "").split(",").includes(section))));

  const TITLES = { overview: "Overview", brand: "Brand", foundations: "Foundations", icons: "Library", components: "Components" };
  document.getElementById("topbarTitle").textContent = (TITLES[top] || "Overview") + (plat ? ` · ${plat.toUpperCase()}` : "");
  document.body.classList.remove("nav-open");

  renderSpecs(shown);
  renderGnb(shown);
  renderFooter(shown);
  renderMoFooter(shown);
  const id = plat ? `components-${plat}-${section}` : `${top}-${section}`;
  const target = section && document.getElementById(id);
  if (pre) window.scrollTo(0, 0); else if (target) target.scrollIntoView(); else window.scrollTo(0, 0);
}

/* ---------- GNB: 목업 복제 · 화면 맞춤 축소 · 치수 표시 ---------- */
const gnbTpl = document.getElementById("gnb-tpl");
document.querySelectorAll("[data-gnb]").forEach((slot) => {
  slot.appendChild(gnbTpl.content.cloneNode(true));
  if (slot.dataset.gnb === "compact") slot.querySelectorAll(".gnb-top, .gnb-main").forEach((n) => n.remove());
});
function renderGnb(page) {
  if (!page || !page.querySelector(".fit")) return;
  // 1) 컨테이너 폭에 맞춰 축소 (최소 0.5배, 그 이하는 가로 스크롤)
  page.querySelectorAll(".fit").forEach((fit) => {
    const size = fit.querySelector(".fit-size"), inner = fit.querySelector(".fit-inner");
    const w = inner.offsetWidth, h = inner.offsetHeight;
    const k = Math.min(1, Math.max(0.5, fit.clientWidth / w));
    inner.style.transform = `scale(${k})`;
    size.style.width = w * k + "px"; size.style.height = h * k + "px";
  });
  // 2) 스펙: 간격 박스 + 치수 라벨 + 표 (실제 렌더된 값에서 읽음)
  const sp = page.querySelector("[data-gnb-spec]");
  if (!sp) return;
  if (!sp.dataset.done) {
    sp.querySelectorAll(".gnb-menu, .gnb-sub").forEach((nav) => {
      const items = [...nav.children];
      items.slice(1).forEach((it, i) => {
        const prev = items[i], left = prev.offsetLeft + prev.offsetWidth, width = parseFloat(getComputedStyle(nav).columnGap);
        const box = document.createElement("span");
        box.className = "gap-box"; box.style.left = left + "px"; box.style.width = width + "px";
        box.innerHTML = `<i>${width}</i>`;
        nav.appendChild(box);
      });
      // 라벨을 프레임 밖(메인 메뉴는 위, 세부 메뉴는 아래)으로 빼기 위한 거리
      const k = sp.getBoundingClientRect().width / sp.offsetWidth || 1, fr = sp.querySelector(".gnb-frame").getBoundingClientRect(), nr = nav.getBoundingClientRect();
      const off = nav.classList.contains("gnb-menu") ? (nr.top - fr.top) / k + 18 : (fr.bottom - nr.bottom) / k + 18;
      nav.querySelectorAll(".gap-box").forEach((b) => b.style.setProperty("--off", off + "px"));
      void 0;
      items.slice(0, 0).forEach(() => {
      });
    });
    sp.dataset.done = "1";
  }
  const px = (el) => el.offsetHeight, frame = sp.querySelector(".gnb-frame");
  const v = {
    w: sp.querySelector(".gnb-container").offsetWidth,
    all: frame.offsetHeight,
    top: px(frame.querySelector(".gnb-top")), main: px(frame.querySelector(".gnb-main")), sub: px(frame.querySelector(".gnb-lnb"))
  };
  sp.querySelectorAll("[data-m]").forEach((e) => (e.textContent = v[e.dataset.m]));
  const menu = getComputedStyle(frame.querySelector(".gnb-menu span")), sub = getComputedStyle(frame.querySelector(".gnb-sub span"));
  const chip = getComputedStyle(frame.querySelector(".gnb-shortcuts span"));
  const gm = parseFloat(getComputedStyle(frame.querySelector(".gnb-menu")).columnGap), gs = parseFloat(getComputedStyle(frame.querySelector(".gnb-sub")).columnGap);
  const t = (c) => `${c.fontSize} / ${c.fontWeight} / ${c.letterSpacing}`;
  const out = page.querySelector('.spec[data-spec="gnb"]');
  specTable(out, ["값"], [
    ["Content width", [`${v.w}px`]],
    ["Page margin (1920px 기준)", [`${(1920 - v.w) / 2}px (좌우)`]],
    ["Height · Default", [`${v.all}px`]],
    ["　Top (브랜드 · 관련 서비스)", [`${v.top}px`]],
    ["　Main (주요 메뉴 · 공통 기능)", [`${v.main}px`]],
    ["　Sub (세부 메뉴 · 바로가기)", [`${v.sub}px`]],
    ["Height · Scrolled", [`${v.sub}px`]],
    ["Gap · 주요 메뉴", [`${gm}px`]],
    ["Gap · 세부 메뉴", [`${gs}px`]],
    ["Type · 주요 메뉴", [t(menu)]],
    ["Type · 세부 메뉴", [t(sub)]],
    ["Type · 바로가기", [t(chip)]],
    ["Color", ["Brand #3617ce · Text #000 · Line #efefef / #e7e7e7 · Chip #f2f2f2"]]
  ]);
}
const ftTpl = document.getElementById("ft-tpl");
document.querySelectorAll("[data-footer]").forEach((s) => s.appendChild(ftTpl.content.cloneNode(true)));
function renderFooter(page) {
  if (!page || !page.querySelector("[data-footer]")) return;
  // Anatomy: 각 영역의 실제 위치에 번호 마커 배치
  const an = page.querySelector("[data-ft-anatomy]");
  if (an) {
    an.querySelectorAll(".mk").forEach((m) => m.remove());
    const r0 = an.getBoundingClientRect(), k = r0.width / an.offsetWidth || 1;
    [[1, ".ft-menu", "l"], [2, ".ft-right", "r"], [3, ".ft-logo-row", "l"], [4, ".ft-lines", "l"], [5, ".ft-copy", "l"]].forEach(([n, sel, side]) => {
      const t = an.querySelector(sel).getBoundingClientRect();
      const m = document.createElement("span");
      m.className = `mk ${side}`; m.style.top = ((t.top + t.height / 2 - r0.top) / k - 13) + "px";
      m.innerHTML = side === "l" ? `<i class="n">${n}</i><i class="ln"></i>` : `<i class="ln"></i><i class="n">${n}</i>`;
      an.appendChild(m);
    });
  }
  // Spec: 치수선 + 안쪽 여백 + 표
  const sp = page.querySelector("[data-ft-spec]");
  if (!sp) return;
  const frame = sp.querySelector(".gnb-frame"), H = frame.offsetHeight;
  sp.querySelectorAll(".pad-box").forEach((b) => b.remove());
  sp.querySelectorAll(".dim-h, .auto-zone").forEach((e) => (e.style.height = H + "px"));
  const w1 = frame.querySelector(".ft-wrap1"), w2 = frame.querySelector(".ft-wrap2");
  const pad = (e, p) => parseFloat(getComputedStyle(e)[p]);
  [[w1.offsetTop, pad(w1, "paddingTop")], [w1.offsetTop + w1.offsetHeight - pad(w1, "paddingBottom"), pad(w1, "paddingBottom")],
   [w2.offsetTop + 1, pad(w2, "paddingTop")], [w2.offsetTop + w2.offsetHeight - pad(w2, "paddingBottom"), pad(w2, "paddingBottom")]].forEach(([top, hgt], i) => {
    const b = document.createElement("span");
    b.className = "pad-box"; b.style.top = top + "px"; b.style.height = hgt + "px";
    b.style.setProperty("--dy", (i === 1 ? -8 : i === 2 ? 8 : 0) + "px");
    b.innerHTML = `<i>${hgt}</i>`; frame.appendChild(b);
  });
  const v = { w: frame.querySelector(".ft-container").offsetWidth, all: H };
  sp.querySelectorAll("[data-m]").forEach((e) => (e.textContent = v[e.dataset.m]));
  const cs = (s) => getComputedStyle(frame.querySelector(s));
  const t = (c) => `${c.fontSize} / ${c.fontWeight} / ${c.letterSpacing}`;
  specTable(page.querySelector('.spec[data-spec="footer"]'), ["값"], [
    ["Content width", [`${v.w}px`]],
    ["Page margin (1920px 기준)", [`${(1920 - v.w) / 2}px (좌우)`]],
    ["Height", [`${H}px`]],
    ["Padding · 상단 그룹 (위/아래)", [`${pad(w1, "paddingTop")}px / ${pad(w1, "paddingBottom")}px`]],
    ["Padding · 하단 그룹 (위/아래)", [`${pad(w2, "paddingTop")}px / ${pad(w2, "paddingBottom")}px`]],
    ["Divider", [cs(".ft-wrap2").borderTopWidth + " " + "#e4e4e4"]],
    ["Type · 정책 링크", [t(cs(".ft-menu span"))]],
    ["Type · 사업자 정보", [`${cs(".ft-lines p").fontSize} / ${cs(".ft-lines p").lineHeight} · #888`]],
    ["Type · Copyright", [t(cs(".ft-copy"))]],
    ["Button · 보조 / English", [`${cs(".ft-btn").height} / ${cs(".ft-dark").height}`]],
    ["Color", ["Text #333 · Info #888 · Line #ccc / #e4e4e4 · Dark #3b394f"]]
  ]);
}

/* ---------- MO Footer: 목업 복제 · Anatomy 마커 · Spec 치수 (실제 렌더 값에서 읽음) ---------- */
const ftmTpl = document.getElementById("ftm-tpl");
document.querySelectorAll("[data-mfooter]").forEach((s) => s.appendChild(ftmTpl.content.cloneNode(true)));
function renderMoFooter(page) {
  if (!page || !page.querySelector("[data-mfooter]")) return;
  const el = (cls, css, html) => { const e = document.createElement("span"); e.className = cls; Object.assign(e.style, css); if (html) e.innerHTML = html; return e; };
  const an = page.querySelector("[data-mf-anatomy]");
  if (an) {
    an.querySelectorAll(".mfk").forEach((m) => m.remove());
    const ar = an.getBoundingClientRect(), mf = an.querySelector(".mf").getBoundingClientRect();
    if (ar.width > 0 && mf.left - ar.left > 60) {
      [[1, ".mf-policy", "l"], [2, ".mf-tit b", "l"], [3, ".mf-link", "r"], [4, ".mf-co", "r"], [5, ".mf-copy", "l"], [6, ".mf", "r"]].forEach(([n, sel, side]) => {
        const t = an.querySelector(sel).getBoundingClientRect(), top = t.top + t.height / 2 - ar.top - 13;
        const m = el(`mfk ${side}`, { top: top + "px" }, side === "l" ? `<i class="n">${n}</i><i class="ln"></i>` : `<i class="ln"></i><i class="n">${n}</i>`);
        if (side === "l") { m.style.left = "0px"; m.style.width = (t.left - ar.left) + "px"; }
        else { m.style.right = "0px"; m.style.width = (ar.right - t.right) + "px"; }
        an.appendChild(m);
      });
    }
  }
  const sp = page.querySelector("[data-mf-spec]");
  if (!sp) return;
  sp.querySelectorAll(".mfs-pad, .mfs-line, .mfs-b").forEach((e) => e.remove());
  const mfEl = sp.querySelector(".mf"), sr = sp.getBoundingClientRect(), r = mfEl.getBoundingClientRect();
  const cs = getComputedStyle(mfEl), pt = parseFloat(cs.paddingTop), pb = parseFloat(cs.paddingBottom), pl = parseFloat(cs.paddingLeft);
  const L = r.left - sr.left, T = r.top - sr.top, W = r.width, H = r.height;
  const gapOf = (sel) => parseFloat(getComputedStyle(mfEl.querySelector(sel)).rowGap);
  if (sr.width > 0 && L > 60) {
    sp.append(
      el("mfs-pad", { left: L + "px", top: T + "px", width: W + "px", height: pt + "px" }),
      el("mfs-pad", { left: L + "px", top: T + H - pb + "px", width: W + "px", height: pb + "px" }),
      el("mfs-pad", { left: L + "px", top: T + pt + "px", width: pl + "px", height: H - pt - pb + "px" }),
      el("mfs-pad", { left: L + W - pl + "px", top: T + pt + "px", width: pl + "px", height: H - pt - pb + "px" }),
      el("mfs-line", { left: L + "px", top: T - 26 + "px", width: W + "px", height: "1px" }),
      el("mfs-line", { left: L + "px", top: T - 29 + "px", width: "1px", height: "7px" }),
      el("mfs-line", { left: L + W - 1 + "px", top: T - 29 + "px", width: "1px", height: "7px" }),
      el("mfs-b", { left: L + W / 2 - 30 + "px", top: T - 46 + "px" }, `${Math.round(W)} (fill)`),
      el("mfs-line", { left: L + W + 28 + "px", top: T + "px", width: "1px", height: H + "px" }),
      el("mfs-line", { left: L + W + 25 + "px", top: T + "px", width: "7px", height: "1px" }),
      el("mfs-line", { left: L + W + 25 + "px", top: T + H - 1 + "px", width: "7px", height: "1px" }),
      el("mfs-b", { left: L + W + 38 + "px", top: T + H / 2 - 7 + "px" }, `${Math.round(H)} (hug)`),
      el("mfs-b p", { left: L + W / 2 - 6 + "px", top: T + pt / 2 - 7 + "px" }, `${pt}`),
      el("mfs-b p", { left: L + W / 2 - 6 + "px", top: T + H - pb / 2 - 7 + "px" }, `${pb}`),
      el("mfs-b p", { left: L - 34 + "px", top: T + H / 2 - 7 + "px" }, `${pl}`)
    );
  }
  const num = (sel, p) => parseFloat(getComputedStyle(mfEl.querySelector(sel))[p]);
  const f = (sel) => { const c = getComputedStyle(mfEl.querySelector(sel)); return `${c.fontSize} / ${c.fontWeight} / ${c.lineHeight}`; };
  specTable(page.querySelector('.spec[data-spec="mfooter"]'), ["값"], [
    ["Width", [`${Math.round(W)}px (fill)`]],
    ["Height", [`${Math.round(H)}px (hug)`]],
    ["Padding (상/하)", [`${pt}px / ${pb}px`]],
    ["Padding (좌/우)", [`${pl}px / ${parseFloat(cs.paddingRight)}px`]],
    ["Gap · 영역 사이", [`${gapOf(".mf-in")}px`]],
    ["Gap · 업체명 ↔ 목록", [`${gapOf(".mf-blk")}px`]],
    ["Gap · 정책 링크 / 구분선", [`${num(".mf-policy", "columnGap")}px / 1×10`]],
    ["Typography · 제목", [f(".mf-tit b")]],
    ["Typography · 목록", [f(".mf-list p")]],
    ["Background / Border", [`#F5F5F5 / ${cs.borderTopWidth} #E1E1E1`]]
  ]);
}

window.addEventListener("resize", () => { const p = document.querySelector("[data-page]:not([hidden])"); renderGnb(p); renderFooter(p); renderMoFooter(p); });

window.addEventListener("hashchange", route);

// 1단 그룹 버튼(Brand / Foundations / Components): 이 페이지 안이면 접기·펼치기, 아니면 이동
document.querySelectorAll("[data-toggle]").forEach((btn) =>
  btn.addEventListener("click", () => {
    const g = btn.parentElement, name = btn.dataset.toggle;
    if (location.hash.startsWith(`#/${name}`)) {
      g.classList.toggle("open"); g.dataset.keep = g.classList.contains("open") ? "1" : "";
    } else location.hash = `#/${name}`;
  }));

// 2단 그룹 버튼(PC / MO): 해당 플랫폼 안이면 접기·펼치기, 아니면 이동
document.querySelectorAll("[data-subtoggle]").forEach((btn) =>
  btn.addEventListener("click", () => {
    const g = btn.parentElement, plat = btn.dataset.subtoggle;
    if (location.hash.startsWith(`#/components/${plat}`)) {
      g.classList.toggle("open"); g.dataset.keep = g.classList.contains("open") ? "1" : "";
    } else location.hash = `#/components/${plat}`;
  }));
route();

/* ---------- Image slots: 교체 + 브라우저 저장 ---------- */
const KEY = "ds-slots-v1";
let saved = {};
try { saved = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) {}
document.querySelectorAll("[data-slot]").forEach((slot) => {
  const img = slot.querySelector("img");
  if (saved[slot.dataset.slot]) { dropSources(img); img.src = saved[slot.dataset.slot]; }
});
function dropSources(img) { const p = img.parentElement; if (p && p.tagName === "PICTURE") p.querySelectorAll("source").forEach((s) => s.remove()); }

const picker = document.createElement("input");
picker.type = "file"; picker.accept = "image/*";
let targetSlot = null;
document.querySelectorAll("[data-slot]").forEach((slot) =>
  slot.addEventListener("click", (e) => {
    if (!document.body.classList.contains("edit")) return;
    e.preventDefault(); targetSlot = slot; picker.click();
  }));
picker.onchange = () => {
  const f = picker.files[0];
  if (!f || !targetSlot) return;
  const r = new FileReader();
  r.onload = () => {
    { const im = targetSlot.querySelector("img"); dropSources(im); im.src = r.result; }
    saved[targetSlot.dataset.slot] = r.result;
    try { localStorage.setItem(KEY, JSON.stringify(saved)); showToast("교체 완료 (이 브라우저에 저장됨)"); }
    catch (e) { showToast("교체됨 (용량이 커서 저장은 안 됨)"); }
    picker.value = "";
  };
  r.readAsDataURL(f);
};

/* E: 편집 모드 / R(편집 모드에서): 교체한 이미지 초기화 */
document.addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || /input|textarea/i.test(e.target.tagName) || e.target.isContentEditable) return;
  const k = e.key.toLowerCase();
  if (k === "e") {
    document.body.classList.toggle("edit");
    showToast(document.body.classList.contains("edit")
      ? "편집 모드 ON — 로고/이미지를 클릭해 교체 (R: 초기화)" : "편집 모드 OFF");
  } else if (k === "r" && document.body.classList.contains("edit")) {
    try { localStorage.removeItem(KEY); } catch (e) {}
    location.reload();
  }
});

/* ---------- 모바일 메뉴 서랍 ---------- */
const openNav = () => document.body.classList.add("nav-open");
const closeNav = () => document.body.classList.remove("nav-open");
document.getElementById("menuBtn").addEventListener("click", openNav);
document.getElementById("drawerClose").addEventListener("click", closeNav);
document.getElementById("backdrop").addEventListener("click", closeNav);
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeNav(); });
window.addEventListener("resize", () => { if (innerWidth > 900) closeNav(); });
