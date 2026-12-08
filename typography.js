/* ===== Foundations > Typography 데이터 (Figma: Foundation / Typography) =====
   [Role, Usage, Token, Size, Line Height, Letter Spacing] */
window.TYPO_TOKENS = {
  pc: { badge: "Desktop", desc: "Desktop 환경의 정보 밀도와 화면 폭을 고려하여 정의한 Typography Scale입니다.", rows: [
    ["Display", "팝업 핵심 혜택, 프로모 강조", "text/pc/display-36", 36, 52, 0],
    ["Headline", "화면 내 헤드라인 문구에 사용", "text/pc/headline-28", 28, 42, 0],
    ["Headline-2", "강조형 섹션 타이틀에 사용 (팝업 타이틀)", "text/pc/headline-2-26", 26, 40, 0],
    ["Title", "화면 내 주요 타이틀에 사용", "text/pc/title-22", 22, 32, 0],
    ["Subtitle", "큰 단락을 구분하는 서브 타이틀에 사용", "text/pc/subtitle-18", 18, 28, 0],
    ["Body-1", "기본 본문 및 중간 단락 타이틀에 사용", "text/pc/body-1-16", 16, 26, 0],
    ["Body-2", "부가적인 본문 및 보조 정보에 사용", "text/pc/body-2-14", 14, 24, 0],
    ["Label", "서브 정보로 활용", "text/pc/label-13", 13, 20, 0],
    ["Caption", "보조 설명, 메타 정보, 카드 서브 텍스트에 사용", "text/pc/caption-12", 12, 18, 0]
  ] },
  mo: { badge: "Mobile", desc: "Mobile 환경의 화면 폭과 읽기 흐름을 고려하여 정의한 Typography Scale입니다.", rows: [
    ["Headline", "화면 내 헤드라인 문구에 사용", "text/mo/headline-22", 22, 32, 0],
    ["Title", "큰 단락을 구분하는 주요 타이틀에 사용", "text/mo/title-18", 18, 28, 0],
    ["Subtitle", "중간 단락 타이틀 및 기본 본문에 사용", "text/mo/subtitle-16", 16, 26, 0],
    ["Body-1", "기본 본문 및 부가 정보에 사용", "text/mo/body-1-14", 14, 24, 0],
    ["Body-2", "서브 정보 및 보조 설명에 사용", "text/mo/body-2-13", 13, 20, 0],
    ["Caption", "보조 설명, 메타 정보, 카드 서브 텍스트에 사용", "text/mo/caption-12", 12, 18, 0],
    ["Caption-Tight", "매우 작은 보조 정보 및 제한적 예외 케이스에 사용", "text/mo/caption-tight-10", 10, 16, 0]
  ] }
};
(function () {
  const T = window.TYPO_TOKENS, esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  ["pc", "mo"].forEach((k) => {
    const el = document.getElementById("ty" + k.toUpperCase());
    if (!el) return;
    const d = T[k];
    el.innerHTML = `<p class="lead"><b>${k.toUpperCase()}</b><span class="tag">${d.badge}</span>&nbsp; ${esc(d.desc)}</p>
      <div class="ty-table">
        <div class="ty-row ty-head"><span>Role</span><span>Usage</span><span>Style Preview</span><span>Size</span><span>Line Height</span><span>Letter Spacing</span></div>
        ${d.rows.map(([role, use, tok, size, lh, ls]) => `<div class="ty-row">
          <b class="r" data-l="Role">${esc(role)}</b>
          <span class="u" data-l="Usage">${esc(use)}</span>
          <div class="p" data-l="Style Preview"><button type="button" class="ty-tok" data-tok="${esc(tok)}" title="클릭해서 토큰명 복사">${esc(tok)}</button><div class="ty-sample ty-font" style="font-size:${size}px;line-height:${lh}px;letter-spacing:${ls}px">Noto Sans CJK KR 노토산스</div></div>
          <span class="n" data-l="Size">${size}</span><span class="n" data-l="Line Height">${lh}</span><span class="n" data-l="Letter Spacing">${ls}</span>
        </div>`).join("")}
      </div>`;
  });
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".ty-tok"); if (!b) return;
    const t = b.dataset.tok;
    try { navigator.clipboard && navigator.clipboard.writeText(t); } catch (err) {}
    if (window.showToast) showToast(`${t} 복사됨`);
  });
  document.querySelectorAll("[data-weights] [data-w]").forEach((b) => b.addEventListener("click", () => {
    const box = b.closest("[data-weights]");
    box.querySelectorAll("[data-w]").forEach((x) => x.classList.toggle("on", x === b));
    document.getElementById("foundations-typography").style.setProperty("--ty-w", b.dataset.w);
  }));
})();
