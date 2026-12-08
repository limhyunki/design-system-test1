/* ===== Foundations > Color 데이터 (Figma: Foundation / Color) =====
   값을 바꾸면 Color 페이지가 그대로 다시 그려져요. Semantic은 {그룹/단계} 참조를 Primitive에서 찾아 HEX로 풀어서 보여줘요. */
window.COLOR_TOKENS = {
  primitive: [
    { name: "Brand", tag: "Primary", desc: "서비스의 아이덴티티를 표현하는 대표 색상군이며, brand.700을 기준 컬러로 사용합니다.",
      steps: [[900,"#2E229C"],[800,"#3617CE"],[700,"#4130DF"],[600,"#6759E5"],[500,"#8D83EC"],[400,"#AAA3EC"],[300,"#D9D6F9"],[200,"#EFEEFF"],[100,"#F5F4FC"]] },
    { name: "Neutral", tag: "Gray Scale", desc: "텍스트, 배경, 경계 등 기본 UI 구성에 사용되는 중립 컬러입니다.",
      steps: [[1000,"#000000"],[900,"#1A1A1A"],[800,"#2E2E2E"],[700,"#444444"],[600,"#666666"],[500,"#909090"],[400,"#BFBFBF"],[300,"#E1E1E1"],[200,"#EFEFEF"],[100,"#F5F5F7"],[50,"#F7F7F7"],["white","#FFFFFF"]] },
    { name: "Red", tag: "Error", desc: "오류, 경고 등 주의가 필요한 상태를 표현하는 컬러입니다.",
      steps: [[900,"#FF0000"],[800,"#FF3333"],[700,"#FF4D4D"],[500,"#FF6666"],[400,"#FF9999"],[200,"#FFD9D9"],[100,"#FFEBEB"]] },
    { name: "Sky", tag: "Accent", half: true, desc: "보조 강조, 카테고리 구분, 데이터 시각화 등 포인트 표현에 사용합니다.", steps: [[500,"#2E96E6"],[400,"#55ADEC"],[300,"#84C5F3"]] },
    { name: "Violet", tag: "Accent", half: true, desc: "보조 강조, 카테고리 구분, 데이터 시각화 등 포인트 표현에 사용합니다.", steps: [[500,"#7A6EE9"],[400,"#9E95EF"],[300,"#BEB9F5"]] },
    { name: "Green", tag: "Accent", half: true, desc: "보조 강조, 카테고리 구분, 데이터 시각화 등 포인트 표현에 사용합니다.", steps: [[500,"#5BB881"],[400,"#82CC9F"],[300,"#AADEBB"]] },
    { name: "Teal", tag: "Accent", half: true, desc: "보조 강조, 카테고리 구분, 데이터 시각화 등 포인트 표현에 사용합니다.", steps: [[500,"#15B4B4"],[400,"#45C9C9"],[300,"#7ADADA"]] }
  ],
  semantic: [
    { name: "Text", desc: "텍스트의 중요도와 상태에 따라 사용하는 컬러입니다.", items: [
      ["primary","{Neutral/1000}"],["secondary","{Neutral/700}"],["tertiary","{Neutral/600}"],["quaternary","{Neutral/500}"],["medium","{Neutral/400}"],["muted","{Neutral/300}"],
      ["inverse","{Neutral/white}","컬러 또는 어두운 배경 위 텍스트에 사용"],["brand","{Brand/700}","강조 텍스트"],["brand muted","{Brand/500}","세컨더리 버튼"],["error","{Red/900}","경고/에러/주의 텍스트"],["point","{Red/700}","금액, 필수 입력 표시 전용"]] },
    { name: "Icon", desc: "아이콘의 중요도와 상태에 따라 사용하는 컬러입니다.", items: [
      ["primary","{Neutral/1000}"],["secondary","{Neutral/700}"],["tertiary","{Neutral/600}"],["quaternary","{Neutral/500}"],["medium","{Neutral/400}"],["muted","{Neutral/300}"],["inverse","{Neutral/white}"],["brand","{Brand/700}"],["error","{Red/900}"],["point","{Red/700}"]] },
    { name: "Background / Primary", desc: "브랜드 톤을 반영한 강조 배경에 사용하는 컬러입니다.", items: [
      ["subtle","{Brand/100}"],["soft","{Brand/200}"],["muted","{Brand/300}"],["medium","{Brand/400}"],["strong","{Brand/700}"],["bold","{Brand/900}"]] },
    { name: "Background / Neutral", desc: "기본 화면 배경, 섹션 구분, 중립 배경 표현에 사용하는 컬러입니다.", items: [
      ["default","{Neutral/white}"],["subtle-pc","{Neutral/50}"],["subtle","{Neutral/100}"],["soft","{Neutral/200}"],["muted","{Neutral/300}"],["medium","{Neutral/400}"],["strong","{Neutral/500}"]] },
    { name: "Overlay", desc: "팝업, 모달, 바텀시트 등 레이어 UI 뒤에 사용하는 Dim 배경 컬러입니다.", items: [
      ["default",null,"",{ hex: "#00000080", rgba: "rgba(0, 0, 0, 0.5)" }],["strong",null,"",{ hex: "#000000BF", rgba: "rgba(0, 0, 0, 0.75)" }]] },
    { name: "Border / Primary", desc: "선택, 활성, 브랜드 강조 상태에 사용하는 보더 컬러입니다.", items: [
      ["soft","{Brand/200}"],["medium","{Brand/500}"],["strong","{Brand/700}"]] },
    { name: "Border / Neutral", desc: "기본적인 구분선, 입력 필드, 영역 분리에 사용하는 컬러입니다.", items: [
      ["default","{Neutral/white}"],["subtle","{Neutral/100}"],["soft","{Neutral/200}"],["muted","{Neutral/300}"],["medium","{Neutral/400}"],["strong","{Neutral/500}"],["bold","{Neutral/700}"],["black","{Neutral/1000}"]] },
    { name: "Border / State", desc: "오류 및 경고 상태의 보더 표현에 사용합니다.", items: [
      ["default","{Neutral/300}"],["focused","{Brand/700}"],["error","{Red/900}"]] },
    { name: "Accent", desc: "보조 강조와 시각적 포인트 표현에 사용하는 컬러입니다.", items: [
      ["Brand","{Brand/700}"],["Sky","{Sky/500}"],["Violet","{Violet/500}"],["Green","{Green/500}"],["Teal","{Teal/500}"],["Red","{Red/500}"],["Point","{Red/700}"]] }
  ],
  component: [
    { name: "Field / Text", desc: "입력 필드 내 텍스트 및 도움말의 상태에 따라 적용되는 컬러입니다.", items: [
      ["default","{Neutral/1000}"],["disabled","{Neutral/500}"],["placeholder","{Neutral/400}"],["focused","{Brand/700}"],["error","{Red/900}"]] }
  ]
};

(function () {
  const T = window.COLOR_TOKENS;
  const resolve = (ref) => {
    const m = /^\{(\w+)\/(\w+)\}$/.exec(ref || "");
    if (!m) return "";
    const g = T.primitive.find((x) => x.name.toLowerCase() === m[1].toLowerCase());
    const s = g && g.steps.find((st) => String(st[0]).toLowerCase() === m[2].toLowerCase());
    return s ? s[1] : "";
  };
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  function cw(title, sub, hex, note, alpha) {
    const chip = alpha ? `<span class="chip alpha"><i style="background:${hex}"></i></span>` : `<span class="chip" style="background:${hex}"></span>`;
    return `<button class="cw" type="button" data-hex="${hex}" title="${hex} 복사">${chip}<b>${esc(title)}</b><small>${esc(sub).replace("\n", "<br>")}</small>${note ? `<span class="nt">${esc(note)}</span>` : ""}</button>`;
  }
  function block(name, tag, desc, cells, half, sem) {
    const n = (cells.match(/class="cw"/g) || []).length, cols = n > 9 ? Math.ceil(n / 2) : n;
    return `<div class="cw-block${half ? " half" : ""}${sem ? " sem" : ""}"><h3>${esc(name)}${tag ? `<span class="tag">${esc(tag)}</span>` : ""}</h3><p class="d">${esc(desc)}</p><div class="cw-grid" style="--cols:${cols}">${cells}</div></div>`;
  }
  const prim = T.primitive.map((g) => block(g.name, g.tag, g.desc, g.steps.map(([s, hex]) => cw(s, hex, hex)).join(""), g.half)).join("");
  const sem = (list) => list.map((g) => block(g.name, "", g.desc, g.items.map(([n, ref, note, raw]) => {
    if (raw) return cw(n, `${raw.hex} / ${raw.rgba}`, raw.hex, note, true);
    return cw(n, `${resolve(ref)}\n${ref.replace(/[{}]/g, "")}`, resolve(ref), note);
  }).join(""), false, true)).join("");
  const set = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };
  set("cwPrimitive", prim); set("cwSemantic", sem(T.semantic)); set("cwComponent", sem(T.component));

  document.addEventListener("click", (e) => {
    const c = e.target.closest(".cw");
    if (!c) return;
    const hex = c.dataset.hex;
    try { navigator.clipboard && navigator.clipboard.writeText(hex); } catch (err) {}
    if (window.showToast) showToast(`${hex} 복사됨`);
  });
  document.querySelectorAll("[data-tabs]").forEach((box) =>
    box.querySelectorAll("[data-tab]").forEach((btn) => btn.addEventListener("click", () => {
      box.querySelectorAll("[data-tab]").forEach((b) => b.classList.toggle("on", b === btn));
      box.querySelectorAll("[data-panel]").forEach((p) => (p.hidden = p.dataset.panel !== btn.dataset.tab));
    })));
})();
