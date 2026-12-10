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
  const m = location.hash.match(/^#\/(\w+)(?:\/([\w-]+))?(?:\/([\w-]+))?/) || [];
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
  document.querySelectorAll(".sub-sub").forEach((g) => {
    const on = !!g.querySelector("a.active");
    g.classList.toggle("has-active", on);
    g.classList.toggle("open", on || g.dataset.keep === "1");
  });

  const TITLES = { overview: "Overview", brand: "Brand", foundations: "Foundations", icons: "Library", components: "Components" };
  document.getElementById("topbarTitle").textContent = (TITLES[top] || "Overview") + (plat ? ` · ${plat.toUpperCase()}` : "");
  document.body.classList.remove("nav-open");

  renderSpecs(shown);
  renderGnb(shown);
  renderFooter(shown);
  renderMoFooter(shown);
  renderRadio(shown);
  renderToggle(shown);
  renderButtons(shown);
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

/* ---------- Radio / Checkbox: Anatomy 마커 · Spec 치수 (실제 렌더 값에서 읽음) ---------- */
function renderRadio(page) {
  if (!page) return;
  page.querySelectorAll("[data-rd-root]").forEach((root) => {
    if (root.offsetParent === null) return;
    const isCk = root.dataset.rdKind === "checkbox";
    const mk = (cls, css, html) => { const e = document.createElement("span"); e.className = cls; Object.assign(e.style, css); if (html) e.innerHTML = html; return e; };
    const an = root.querySelector("[data-rd-anatomy]");
    an.querySelectorAll(".rdk").forEach((m) => m.remove());
    const ar = an.getBoundingClientRect(), rds = an.querySelectorAll(".rd");
    if (ar.width > 400) {
      const pt = (el, fx, fy) => { const r = el.getBoundingClientRect(); return [r.left - ar.left + r.width * fx, r.top - ar.top + r.height * fy]; };
      const add = (n, [x, y], dir, len) => {
        const m = mk("rdk", { left: x + "px", top: y + "px" });
        const ln = mk("ln"), dt = mk("dt"), nn = mk("n", {}, n);
        if (dir === "l") { Object.assign(ln.style, { left: -len + "px", top: "-1px", width: len + "px", borderTopWidth: "2px" }); Object.assign(nn.style, { left: -len - 24 + "px", top: "-12px" }); }
        if (dir === "u") { Object.assign(ln.style, { left: "-1px", top: -len + "px", height: len + "px", borderLeftWidth: "2px" }); Object.assign(nn.style, { left: "-12px", top: -len - 24 + "px" }); }
        if (dir === "d") { Object.assign(ln.style, { left: "-1px", top: "0px", height: len + "px", borderLeftWidth: "2px" }); Object.assign(nn.style, { left: "-12px", top: len + "px" }); }
        Object.assign(dt.style, { left: "-4px", top: "-4px" });
        m.append(ln, dt, nn); an.appendChild(m);
      };
      const c1 = rds[0].querySelector(".rd-c"), c2 = rds[1].querySelector(".rd-c"), t1 = rds[0].querySelector(".rd-t");
      add(1, pt(c1, 0, 0.5), "l", 66);
      add(2, pt(c1, 0.5, 0.5), "u", 62);
      add(3, pt(t1, 0.5, 1), "d", 40);
      add(4, pt(c2, 0.5, 1), "d", 40);
    }
    const rows = [], px = (v) => v + "px", fmt = (v, r) => String(r ? Math.round(v) : Math.round(v * 10) / 10);
    root.querySelectorAll("[data-rd-spec]").forEach((sp) => {
      const box = sp.querySelector(".rd-spec-box"); box.querySelectorAll(".rb, .rl, .rg").forEach((e) => e.remove());
      const rd = box.querySelector(".rd"), br = box.getBoundingClientRect(), r = rd.getBoundingClientRect();
      const u = parseFloat(getComputedStyle(rd).getPropertyValue("--u")) || 1, cEl = rd.querySelector(".rd-c"), c = cEl.getBoundingClientRect(), t = rd.querySelector(".rd-t").getBoundingClientRect();
      const L = r.left - br.left, T = r.top - br.top, W = r.width, H = r.height, on = rd.classList.contains("on"), sm = rd.classList.contains("sm");
      const cw = c.width, cl = c.left - br.left, tl = t.left - br.left;
      const R = (cls, css, html) => { const e = document.createElement("span"); e.className = cls; Object.assign(e.style, css); if (html) e.innerHTML = html; box.appendChild(e); };
      R("rl", { left: px(L), top: px(T - 14), width: px(W), height: "1px" }); R("rl", { left: px(L), top: px(T - 17), width: "1px", height: "7px" }); R("rl", { left: px(L + W - 1), top: px(T - 17), width: "1px", height: "7px" });
      R("rb", { left: px(L + W / 2 - 24), top: px(T - 34) }, `${Math.round(W / u)} (hug)`);
      R("rl", { left: px(L + W + 18), top: px(T), width: "1px", height: px(H) }); R("rl", { left: px(L + W + 15), top: px(T), width: "7px", height: "1px" }); R("rl", { left: px(L + W + 15), top: px(T + H - 1), width: "7px", height: "1px" });
      R("rb", { left: px(L + W + 28), top: px(T + H / 2 - 7) }, `${Math.round(H / u)} (hug)`);
      R("rl", { left: px(cl), top: px(T + H + 14), width: px(cw), height: "1px" }); R("rl", { left: px(cl), top: px(T + H + 11), width: "1px", height: "7px" }); R("rl", { left: px(cl + cw - 1), top: px(T + H + 11), width: "1px", height: "7px" });
      R("rb", { left: px(cl + cw / 2 - 8), top: px(T + H + 24) }, `${Math.round(cw / u)}`);
      R("rg", { left: px(cl + cw), top: px(T), width: px(tl - cl - cw), height: px(H) });
      R("rl p", { left: px((cl + cw + tl) / 2), top: px(T + H), width: "1px", height: "46px" });
      R("rb p", { left: px((cl + cw + tl) / 2 - 20), top: px(T + H + 46) }, `gap ${Math.round((tl - cl - cw) / u)}`);
      let mark, markTxt;
      if (isCk) {
        const p = cEl.querySelector(".ck-s path"), bb = p.getBBox(), vb = cEl.querySelector(".ck-s").viewBox.baseVal.width, sc = parseFloat(getComputedStyle(cEl.querySelector(".ck-s")).width) / vb / u;
        const sw = parseFloat(getComputedStyle(p).strokeWidth) * sc;
        markTxt = `${fmt(bb.width * sc, !sm)}×${fmt(bb.height * sc, !sm)} · ${Math.round(sw * 10) / 10}px`;
        mark = on || sm ? `check ${markTxt}` : "border 1 · #BFBFBF";
      } else {
        const dotW = on ? parseFloat(getComputedStyle(cEl, "::after").width) / u : 0;
        markTxt = on ? `${Math.round(dotW)}px` : "—"; mark = on ? `점 ${Math.round(dotW)}` : "border 1";
      }
      R("rl", { left: px(cl + cw / 2), top: px(T + (H - cw) / 2 - 56), width: "1px", height: px(56) });
      R("rb", { left: px(cl + cw / 2 - 30), top: px(T + (H - cw) / 2 - 76) }, mark);
      R("rb t", { left: px(tl), top: px(T + H + 24) }, "Medium 14 / 24");
      rows.push([sp.querySelector(".rd-spec-t b").textContent, [`${Math.round(W / u)}px (hug)`, `${Math.round(H / u)}px (hug)`, `${Math.round(cw / u)}px`, markTxt, `${Math.round((tl - cl - cw) / u)}px`]]);
    });
    const tb = root.querySelector("[data-rd-table]");
    if (tb && rows.length) specTable(tb, ["Width", "Height", isCk ? "체크 버튼" : "라디오 버튼", isCk ? "체크 표시" : "선택 점", "Gap"], rows);
  });
}

/* ---------- Toggle: Anatomy 마커 · Spec 치수 (실제 렌더 값에서 읽음) ---------- */
function renderToggle(page) {
  if (!page) return;
  page.querySelectorAll("[data-tg-root]").forEach((root) => {
    if (root.offsetParent === null) return;
    const mk = (cls, css, html) => { const e = document.createElement("span"); e.className = cls; Object.assign(e.style, css); if (html) e.innerHTML = html; return e; };
    const an = root.querySelector("[data-tg-anatomy]");
    an.querySelectorAll(".rdk").forEach((m) => m.remove());
    const ar = an.getBoundingClientRect(), tgs = an.querySelectorAll(".tg");
    if (ar.width > 400) {
      const pt = (el, fx, fy) => { const r = el.getBoundingClientRect(); return [r.left - ar.left + r.width * fx, r.top - ar.top + r.height * fy]; };
      const add = (n, [x, y], dir, len) => {
        const m = mk("rdk", { left: x + "px", top: y + "px" });
        const ln = mk("ln"), dt = mk("dt"), nn = mk("n", {}, n);
        if (dir === "l") { Object.assign(ln.style, { left: -len + "px", top: "-1px", width: len + "px", borderTopWidth: "2px" }); Object.assign(nn.style, { left: -len - 24 + "px", top: "-12px" }); }
        if (dir === "u") { Object.assign(ln.style, { left: "-1px", top: -len + "px", height: len + "px", borderLeftWidth: "2px" }); Object.assign(nn.style, { left: "-12px", top: -len - 24 + "px" }); }
        if (dir === "d") { Object.assign(ln.style, { left: "-1px", top: "0px", height: len + "px", borderLeftWidth: "2px" }); Object.assign(nn.style, { left: "-12px", top: len + "px" }); }
        Object.assign(dt.style, { left: "-4px", top: "-4px" });
        m.append(ln, dt, nn); an.appendChild(m);
      };
      add(1, pt(tgs[0].querySelector(".tg-l"), 0, 0.5), "l", 66);
      add(2, pt(tgs[0].querySelector(".tg-t"), 0.5, 1), "d", 44);
      add(3, pt(tgs[0].querySelector(".tg-h"), 0.5, 0), "u", 60);
      add(4, pt(tgs[1].querySelector(".tg-t"), 0.5, 1), "d", 44);
    }
    const px = (v) => v + "px", n1 = (v) => String(Math.round(v * 10) / 10), rows = [];
    root.querySelectorAll("[data-tg-spec]").forEach((sp) => {
      const box = sp.querySelector(".rd-spec-box"); box.querySelectorAll(".rb, .rl, .rg").forEach((e) => e.remove());
      const tg = box.querySelector(".tg"), br = box.getBoundingClientRect(), r = tg.getBoundingClientRect();
      const u = parseFloat(getComputedStyle(tg).getPropertyValue("--u")) || 1, T0 = tg.querySelector(".tg-t").getBoundingClientRect(), H0 = tg.querySelector(".tg-h").getBoundingClientRect(), lab = tg.querySelector(".tg-l");
      const on = tg.classList.contains("on"), L = r.left - br.left, T = r.top - br.top, W = r.width, Hh = r.height;
      const tl = T0.left - br.left, tw = T0.width, tt = T0.top - br.top, th = T0.height, hl = H0.left - br.left, hw = H0.width;
      const R = (cls, css, html) => { const e = document.createElement("span"); e.className = cls; Object.assign(e.style, css); if (html) e.innerHTML = html; box.appendChild(e); };
      const pad = (on ? (T0.right - H0.right) : (H0.left - T0.left)) / u, padT = (H0.top - T0.top) / u;
      R("rl", { left: px(L), top: px(T - 14), width: px(W), height: "1px" }); R("rl", { left: px(L), top: px(T - 17), width: "1px", height: "7px" }); R("rl", { left: px(L + W - 1), top: px(T - 17), width: "1px", height: "7px" });
      R("rb", { left: px(L + W / 2 - 24), top: px(T - 34) }, lab ? `${Math.round(W / u)} (hug)` : `${Math.round(W / u)}`);
      R("rl", { left: px(L + W + 18), top: px(T), width: "1px", height: px(Hh) }); R("rl", { left: px(L + W + 15), top: px(T), width: "7px", height: "1px" }); R("rl", { left: px(L + W + 15), top: px(T + Hh - 1), width: "7px", height: "1px" });
      R("rb", { left: px(L + W + 28), top: px(T + Hh / 2 - 7) }, `${Math.round(Hh / u)}`);
      // 핸들 폭
      R("rl", { left: px(hl), top: px(tt + th + 14), width: px(hw), height: "1px" }); R("rl", { left: px(hl), top: px(tt + th + 11), width: "1px", height: "7px" }); R("rl", { left: px(hl + hw - 1), top: px(tt + th + 11), width: "1px", height: "7px" });
      R("rb", { left: px(hl + hw / 2 - 20), top: px(tt + th + 24) }, `핸들 ${Math.round(hw / u)}`);
      if (!lab) {
        // 안쪽 여백 (pt / pr or pl)
        R("rg", { left: px(on ? tl + tw - pad * u : tl), top: px(tt + padT * u), width: px(pad * u), height: px(th - padT * 2 * u), background: "rgba(229,25,155,.16)", border: "0" });
        R("rg", { left: px(on ? hl : tl + pad * u), top: px(tt), width: px(hw), height: px(padT * u), background: "rgba(229,25,155,.16)", border: "0" });
        R("rl p", { left: px(on ? tl + tw - pad * u / 2 : tl + pad * u / 2), top: px(tt + th - padT * u), width: "1px", height: px(52 + padT * u) });
        R("rb p", { left: px(on ? tl + tw - pad * u / 2 - 16 : tl + pad * u / 2 - 14), top: px(tt + th + 52 + padT * u) }, `${on ? "pr" : "pl"} ${Math.round(pad)}`);
        R("rl p", { left: px(tl - 40), top: px(tt + padT * u / 2), width: px(40 + (on ? hl - tl : pad * u)), height: "1px" });
        R("rb p", { left: px(tl - 40 - 34), top: px(tt + padT * u / 2 - 7) }, `pt ${Math.round(padT)}`);
        R("rb", { left: px(tl - 78), top: px(tt - 22) }, "r 원형 (full)");
        R("rl", { left: px(hl + 6), top: px(H0.bottom - br.top), width: "1px", height: px(60) });
        R("rb", { left: px(hl - 4), top: px(H0.bottom - br.top + 60) }, "shadow y1 · blur1");

      }
      if (lab) {
        const l = lab.getBoundingClientRect(), ll = l.left - br.left;
        R("rg", { left: px(ll + l.width), top: px(T), width: px(tl - ll - l.width), height: px(Hh) });
        R("rl p", { left: px((ll + l.width + tl) / 2), top: px(T + Hh), width: "1px", height: px(76) });
        R("rb p", { left: px((ll + l.width + tl) / 2 - 20), top: px(T + Hh + 76) }, `gap ${Math.round((tl - ll - l.width) / u)}`);
        R("rl", { left: px(ll), top: px(T + Hh + 14), width: px(l.width), height: "1px" }); R("rl", { left: px(ll), top: px(T + Hh + 11), width: "1px", height: "7px" }); R("rl", { left: px(ll + l.width - 1), top: px(T + Hh + 11), width: "1px", height: "7px" });
        R("rb", { left: px(ll - 6), top: px(T + Hh + 24) }, `text ${Math.round(l.width / u)} (고정)`);
        const ex = (Hh - l.height) / 2;
        R("rg", { left: px(ll), top: px(T), width: px(l.width), height: px(ex), background: "rgba(15,165,165,.15)", border: "0" });
        R("rg", { left: px(ll), top: px(T + Hh - ex), width: px(l.width), height: px(ex), background: "rgba(15,165,165,.15)", border: "0" });
        R("rb t", { left: px(ll - 20), top: px(T - 56) }, "Regular 13 / 20");
        R("rl", { left: px(ll + l.width / 2), top: px(T - 38), width: "1px", height: px(38 + Hh / 2 - 16) });
      }
      rows.push([sp.querySelector(".rd-spec-t b").textContent, [`${Math.round(W / u)}px${lab ? " (hug)" : ""}`, `${Math.round(Hh / u)}px`, `${Math.round(tw / u)}×${Math.round(th / u)}px`, `${Math.round(hw / u)}px · shadow y1 blur1`, `${n1(pad)}px`, lab ? `${Math.round((tl - lab.getBoundingClientRect().right + br.left) / u)}px` : "—"]]);
    });
    const tb = root.querySelector("[data-tg-table]");
    if (tb && rows.length) specTable(tb, ["Width", "Height", "트랙", "핸들", "핸들 여백", "라벨 Gap"], rows);
  });
}

/* ---------- Button: Anatomy 마커 · Spec 치수 (실제 렌더 값에서 읽음) ---------- */
function renderButtons(page) {
  if (!page) return;
  page.querySelectorAll("[data-bt-root]").forEach((root) => {
    if (root.offsetParent === null) return;
    const mk = (cls, css, html) => { const e = document.createElement("span"); e.className = cls; Object.assign(e.style, css); if (html) e.innerHTML = html; return e; };
    const an = root.querySelector("[data-bt-anatomy]");
    an.querySelectorAll(".rdk").forEach((m) => m.remove());
    const ar = an.getBoundingClientRect(), b = an.querySelectorAll(".bt");
    if (ar.width > 500) {
      const pt = (el, fx, fy) => { const r = el.getBoundingClientRect(); return [r.left - ar.left + r.width * fx, r.top - ar.top + r.height * fy]; };
      const add = (n, [x, y], dir, len) => {
        const m = mk("rdk", { left: x + "px", top: y + "px" });
        const ln = mk("ln"), dt = mk("dt"), nn = mk("n", {}, n);
        if (dir === "l") { Object.assign(ln.style, { left: -len + "px", top: "-1px", width: len + "px", borderTopWidth: "2px" }); Object.assign(nn.style, { left: -len - 24 + "px", top: "-12px" }); }
        if (dir === "r") { Object.assign(ln.style, { left: "0px", top: "-1px", width: len + "px", borderTopWidth: "2px" }); Object.assign(nn.style, { left: len + "px", top: "-12px" }); }
        if (dir === "u") { Object.assign(ln.style, { left: "-1px", top: -len + "px", height: len + "px", borderLeftWidth: "2px" }); Object.assign(nn.style, { left: "-12px", top: -len - 24 + "px" }); }
        if (dir === "d") { Object.assign(ln.style, { left: "-1px", top: "0px", height: len + "px", borderLeftWidth: "2px" }); Object.assign(nn.style, { left: "-12px", top: len + "px" }); }
        Object.assign(dt.style, { left: "-4px", top: "-4px" });
        m.append(ln, dt, nn); an.appendChild(m);
      };
      add(1, pt(b[0], 0.08, 0.5), "l", 80);
      add(2, pt(b[0].querySelector(".bt-l"), 0.5, 0), "u", 56);
      add(3, pt(b[1], 0.5, 1), "d", 52);
      add(4, pt(b[2], 0.92, 0.5), "r", 80);
    }
    const px = (v) => v + "px", rows = [];
    root.querySelectorAll("[data-bt-spec]").forEach((sp) => {
      const box = sp.querySelector(".bt-spec-box"); box.querySelectorAll(".rb, .rl, .rg").forEach((e) => e.remove());
      const bt = box.querySelector(".bt"), lab = bt.querySelector(".bt-l"), br = box.getBoundingClientRect(), r = bt.getBoundingClientRect(), lr = lab.getBoundingClientRect();
      const cs = getComputedStyle(bt), u = parseFloat(cs.getPropertyValue("--u")) || 1;
      const L = r.left - br.left, T = r.top - br.top, W = r.width, H = r.height, pl = parseFloat(cs.paddingLeft), lh = parseFloat(getComputedStyle(lab).lineHeight);
      const R = (cls, css, html) => { const e = document.createElement("span"); e.className = cls; Object.assign(e.style, css); if (html) e.innerHTML = html; box.appendChild(e); };
      const wl = sp.dataset.wl, hl = sp.dataset.hl, ex = (H - lh) / 2;
      const fw = cs.fontWeight >= 500 ? "Medium" : "Regular", typo = `${fw} ${Math.round(parseFloat(cs.fontSize) / u)} / ${Math.round(lh / u)}`;
      // 너비 · 높이
      R("rl", { left: px(L), top: px(T - 16), width: px(W), height: "1px" }); R("rl", { left: px(L), top: px(T - 19), width: "1px", height: "7px" }); R("rl", { left: px(L + W - 1), top: px(T - 19), width: "1px", height: "7px" });
      R("rb", { left: px(L + W / 2 - 40), top: px(T - 38) }, `${Math.round(W / u)} (${wl.replace(/^\d+ ?\(?|\)$/g, "") || "hug"})`.replace("(예시 너비", "(예시 너비"));
      R("rl", { left: px(L + W + 18), top: px(T), width: "1px", height: px(H) }); R("rl", { left: px(L + W + 15), top: px(T), width: "7px", height: "1px" }); R("rl", { left: px(L + W + 15), top: px(T + H - 1), width: "7px", height: "1px" });
      R("rb", { left: px(L + W + 28), top: px(T + H / 2 - 7) }, hl && hl.includes("(") ? hl : `${Math.round(H / u)}`);
      // 좌우 여백
      const pw = pl, o = parseFloat(cs.borderLeftWidth) || 0;
      R("rg", { left: px(L), top: px(T), width: px(pw), height: px(H), background: "rgba(229,25,155,.16)" });
      R("rg", { left: px(L + W - pw), top: px(T), width: px(pw), height: px(H), background: "rgba(229,25,155,.16)" });
      R("rl p", { left: px(L + pw / 2), top: px(T + H), width: "1px", height: px(34) });
      R("rb p", { left: px(L + pw / 2 - 26), top: px(T + H + 34) }, `pl/pr ${Math.round(pl / u)}`);
      // 라벨 영역 (auto: 세로 가운데)
      R("rg", { left: px(lr.left - br.left), top: px(T + o), width: px(lr.width), height: px(ex - o), background: "rgba(15,165,165,.18)" });
      R("rg", { left: px(lr.left - br.left), top: px(T + H - ex), width: px(lr.width), height: px(ex - o), background: "rgba(15,165,165,.18)" });
      R("rl t", { left: px(L + W - pw), top: px(T + ex / 2), width: px(40 + pw), height: "1px" });
      R("rb t", { left: px(L + W + 42), top: px(T + ex / 2 - 22) }, "auto (가운데 정렬)");
      R("rl t", { left: px(lr.left - br.left + lr.width / 2), top: px(T + H / 2), width: "1px", height: px(H / 2 + 62) });
      R("rb t", { left: px(lr.left - br.left + lr.width / 2 - 40), top: px(T + H + 62) }, typo);
      // 반경
      R("rb", { left: px(L - 46), top: px(T - 6) }, sp.dataset.rt);
      const mmax = (n) => n;
      const cWidth = Math.round(W / u), cH = Math.round(H / u);
      rows.push([sp.querySelector(".rd-spec-t b").textContent, [`${cWidth}px (${wl.includes("fill") ? "fill" : wl.includes("hug") ? "hug" : "예시"})`, `${cH}px`, `${Math.round(pl / u)}px`, `${Math.round(parseFloat(cs.borderTopLeftRadius) / u)}px${o ? " · border 1" : ""}`, typo]]);
    });
    const tb = root.querySelector("[data-bt-table]");
    if (tb && rows.length) specTable(tb, ["Width", "Height", "pl / pr", "Radius", "Label"], rows);
  });
}

window.addEventListener("resize", () => { const p = document.querySelector("[data-page]:not([hidden])"); renderGnb(p); renderFooter(p); renderMoFooter(p); renderRadio(p); renderToggle(p); renderButtons(p); });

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
document.querySelectorAll("[data-subsubtoggle]").forEach((btn) =>
  btn.addEventListener("click", () => {
    const g = btn.parentElement;
    g.classList.toggle("open"); g.dataset.keep = g.classList.contains("open") ? "1" : "";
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
