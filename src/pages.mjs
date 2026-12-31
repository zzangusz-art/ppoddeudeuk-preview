// 페이지 본문. 기존 홈페이지 메뉴·내용을 그대로 옮기고(미러링), 질문형 제목과 첫 문단 직답을 더했다.
import { YP_SKI, LIFT_Y, LIFT_A, liftSeasonPct, liftPctText, rp, RENTAL_FROM } from './data.mjs';
import { BLOG, POPUP, INSTRUCTORS, INSTRUCTOR_LEAD, SITE, ABOUT, RESORTS, VISIT_TIMES, LIFT, RENTALS, RENTAL_ITEMS, HOME_PHOTOS, RATE_CARDS, LESSON_VIDEOS, HERO, LESSON_FEE, PROGRAM, STAY, GALLERY, GALLERY_CATS, USED, NOTICES, PRIVACY, FAQ } from './data.mjs';
import { esc, won, img, phImg, kdate, smOf } from './lib.mjs';
import { ICON } from './layout.mjs';

const man = n => (n % 10000 === 0 ? `${n / 10000}만원` : won(n));
const price = n => (n ? won(n) : '<span class="ask">문의</span>');
const pct = (a, b) => Math.round((1 - b / a) * 100);

// ── 공용 부품 ──
export function subHead(u, { eyebrow, title, lead, bg = 'scene/carve.webp', crumbs = [] }) {
  return `<section class="sub-hd">
  <div class="sub-bg">${img(u, 'assets/img/' + bg, '', { lazy: false, priority: true, sizes: '100vw' })}</div>
  <div class="wrap sub-hd-in">
    <nav class="crumb" aria-label="현재 위치"><a href="${u('')}">홈</a>${crumbs.map(([t, h]) => h ? `<a href="${u(h)}">${esc(t)}</a>` : `<span aria-current="page">${esc(t)}</span>`).join('')}</nav>
    ${eyebrow ? `<p class="eyebrow">${esc(eyebrow)}</p>` : ''}
    <h1>${esc(title)}</h1>
    ${lead ? `<p class="sub-lead">${esc(lead)}</p>` : ''}
  </div>
</section>`;
}
const subTabs = (u, items, cur) => `<nav class="sub-tabs" aria-label="하위 메뉴"><div class="wrap">${items.map(([t, h]) => `<a href="${u(h)}"${h === cur ? ' aria-current="page" class="is-on"' : ''}>${esc(t)}</a>`).join('')}</div></nav>`;
// 「뽀드득은 어떤 곳인가요?」 특징 목록(줄맞춤) — 업체 제공 문구
const aboutPoints = () => `<ul class="about-points">${ABOUT.points.map(([t, sub]) => `<li><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z"/></svg><span>${esc(t)}${sub ? `<small>${esc(sub)}</small>` : ''}</span></li>`).join('')}</ul>`;
const answer = (q, a) => `<div class="answer reveal"><h2 class="answer-q">${esc(q)}</h2><p>${a}</p></div>`;
export const faqList = (faqs, openFirst = true, hl = 'h3') => `<div class="faq">${faqs.map((f, i) => `<details class="acc"${openFirst && i === 0 ? ' open' : ''}><summary><span class="q">Q</span><${hl}>${esc(f.q)}</${hl}>${ICON.chev}</summary><div class="acc-body"><p>${esc(f.a)}</p></div></details>`).join('')}</div>`;
const ctaBand = u => `<section class="cta-band"><div class="wrap cta-in reveal">
  <div><h2>이용 날짜와 스키장만 알려 주세요</h2><p>리프트권·장비·의류·강습을 한 번에 견적 내 드립니다. 리프트권 할인은 이용 1일 전까지 예약이 필요합니다.</p></div>
  <div class="cta-btns"><a class="btn btn-red btn-lg" href="${u('reserve/')}">${ICON.cal}예약상담신청하기</a><a class="btn btn-ghost btn-lg" href="${u('quote/')}">${ICON.doc}견적문의</a><a class="btn btn-ghost btn-lg" href="${SITE.phoneHref}">${ICON.phone}${SITE.phone}</a></div>
</div></section>`;

// ── 요금표 ──
export function liftTable(l) {
  const multi = l.seasons.length > 1;
  const sh = (s, i) => `<th scope="col" class="hl">${esc(s)} 특별할인가${l.periods?.[i] ? `<small>${esc(l.periods[i])}</small>` : ''}</th>`;
  const head = `<thead><tr><th scope="col">이용권</th><th scope="col">구분</th><th scope="col">${esc(l.resort)} 정상가</th>${l.seasons.map(sh).join('')}${multi ? '' : '<th scope="col">할인 금액</th>'}</tr></thead>`;
  // 균일가: 위아래로 이어지는 같은 할인가를 한 칸으로(대인·소인 공통 균일가)
  const flat = l.flat && !multi, seq = l.rows.flatMap(r => [r.adult[0][1], r.child[0][1]]), span = seq.map((v, i) => { if (i && seq[i - 1] === v) return 0; let n = 1; while (seq[i + n] === v) n++; return n; });
  const body = l.rows.map((r, ri) => ['adult', 'child'].map((w, k) => { const a = r[w][0][0], si = ri * 2 + k;
    const cells = flat ? (span[si] ? `<td class="hl big flat"${span[si] > 1 ? ` rowspan="${span[si]}"` : ''}><strong>${price(seq[si])}</strong>${span[si] > 1 ? '<small>대인·소인 공통 균일가</small>' : ''}</td>` : '')
      : r[w].map(([, b]) => `<td class="hl big"><strong>${price(b)}</strong>${multi && a && b && b < a ? ` <small class="off">-${pct(a, b)}%</small>` : ''}</td>`).join('');
    const save = multi ? '' : (() => { const b = r[w][0][1]; return `<td class="save">${a && b && b < a ? `<b>${won(a - b)}</b> 할인` : ''}</td>`; })();
    return `<tr>${k === 0 ? `<th scope="rowgroup" rowspan="2" class="t">${esc(r.time)}${r.detail.length ? `<small>${r.detail.map(esc).join('<br>')}</small>` : ''}</th>` : ''}<th scope="row" class="who">${w === 'adult' ? '대인' : '소인'}</th><td class="was">${r[w].some(([, b]) => b && b < a) ? `<s>${price(a)}</s>` : price(a)}</td>${cells}${save}</tr>`; }).join('')).join('');
  return `<div class="tbl-wrap"><table class="tbl tbl-lift"><caption>${esc(l.title)} 요금표</caption>${head}<tbody>${body}</tbody></table></div>`;
}
// 휴대폰용 카드형 리프트 요금(시즌이 둘이면 시즌별 줄)
export function liftCards(l) {
  const multi = l.seasons.length > 1;
  if (l.flat && !multi && l.rows.every(r => r.adult[0][1] === r.child[0][1])) {
    const groups = []; for (const r of l.rows) { const g = groups[groups.length - 1]; if (g && g.p === r.adult[0][1]) g.rows.push(r); else groups.push({ p: r.adult[0][1], rows: [r] }); }
    return `<div class="pcards">${groups.map(g => `<div class="pcard pcard-flat"><div class="pcard-hd"><strong>${g.rows.map(r => esc(r.time)).join(' · ')}</strong><span>${g.rows.map(r => `${esc(r.time)} ${r.detail.map(esc).join(' · ')}`).join(' / ')}</span></div>
      <p class="flat-price"><small>대인·소인 공통 균일가</small><b>${price(g.p)}</b></p>
      <p class="flat-was">정상가 ${g.rows.map(r => `${esc(r.time)} 대인 <s>${won(r.adult[0][0])}</s> · 소인 ${r.child[0][0] > g.p ? `<s>${won(r.child[0][0])}</s>` : won(r.child[0][0])}`).join('<br>')}</p></div>`).join('')}</div>`;
  }
  return `${multi ? `<p class="season-key">${l.seasons.map((s, i) => `<span><b>${esc(s)}</b> ${esc(l.periods?.[i] || '')}</span>`).join('')}</p>` : ''}<div class="pcards">${l.rows.map(r => `<div class="pcard"><div class="pcard-hd"><strong>${esc(r.time)}</strong>${r.detail.length ? `<span>${r.detail.map(esc).join(' · ')}</span>` : ''}</div>
  ${['adult', 'child'].map(w => { const a = r[w][0][0]; return r[w].map(([, b], i) => `<div class="pcard-row"><span class="who">${w === 'adult' ? '대인' : '소인'}${multi ? ` <em class="sn">${esc(l.seasons[i])}</em>` : ''}</span><span class="was">${b && b < a ? won(a) : ''}</span><span class="now">${price(b)}</span>${a && b && b < a ? `<span class="off">-${pct(a, b)}%</span>` : '<span class="off"></span>'}</div>`).join(''); }).join('')}</div>`).join('')}</div>`;
}
// 리프트 특별할인 강조 배너(이용 1일 전까지 예약 + 할인율) — 용평: 비수기·성수기 / 알펜시아: 대인·소인 균일가
export function liftPromo(l, u) {
  const multi = l.seasons.length > 1, sp = liftSeasonPct(l), r0 = l.rows[0];
  const head = multi
    ? `<em>이용 1일 전까지</em> 예약하시면<br>리프트권 ${l.seasons.map((s, i) => `${esc(s)} <em class="pct">약 ${sp[i]}%</em>`).join('<br>')} 특별할인`
    : l.flat ? `<em>이용 1일 전까지</em> 예약하시면<br><em>대인·소인 구분 없이</em> 균일 특별할인가` : `<em>이용 1일 전까지</em> 예약하시면<br>리프트권 <em class="pct">${esc(l.badge)}</em> 특별할인`;
  const ex = multi
    ? `대인 4시간권 기준 정상가 <s>${won(r0.adult[0][0])}</s> → ${l.seasons.map((s, i) => `${esc(s)} <strong>${won(r0.adult[i][1])}</strong>`).join(' · ')}`
    : l.flat ? `${l.rows.filter((r, i, a) => a.findIndex(x => x.adult[0][1] === r.adult[0][1]) === i).map(r => { const same = l.rows.filter(x => x.adult[0][1] === r.adult[0][1]).map(x => x.time).join('·'); return `${esc(same)} <strong>${won(r.adult[0][1])}</strong>`; }).join(' · ')} (대인 기준)`
    : `대인 ${esc(r0.time)} 기준 <s>${won(r0.adult[0][0])}</s> → <strong>${won(r0.adult[0][1])}</strong>`;
  return `<div class="lift-promo reveal"><div class="lp-badge" aria-hidden="true"><b>${esc(l.badge)}</b><span>${multi ? '최대 할인' : '특별할인'}</span></div>
  <div class="lp-body"><p class="lp-k">뽀드득 예약 특별할인가 · ${esc(l.resort)}</p><p class="lp-h">${head}</p>
  <p class="lp-s">${esc(l.note).replace(/([다요]\.)\s+/g, '$1<br>')}<br>${ex}</p></div>
  <div class="lp-cta"><a class="btn btn-red" href="${SITE.phoneHref}">${ICON.phone}전화로 예약</a>${u ? `<a class="btn btn-line" href="${u('reserve/')}">${ICON.cal}온라인 예약</a>` : ''}<small>당일 예약은 특별할인가가 적용되지 않습니다</small></div></div>`;
}
const rentalCell = ([a, b]) => `<td class="was">${a ? `<s>${won(a)}</s>` : ''}</td><td class="hl">${b ? `<strong>${won(b)}</strong>` : price(0)}</td>`;
export function rentalTable(R) {
  const d = R.data;
  const head = `<thead><tr><th scope="col" colspan="2" rowspan="2">구분</th>${d.cols.map((c, i) => `<th scope="colgroup" colspan="2">${esc(c)}${d.colNotes ? `<small>${esc(d.colNotes[i])}</small>` : ''}</th>`).join('')}</tr><tr>${d.cols.map(() => '<th scope="col">정상가</th><th scope="col" class="hl">예약 할인가</th>').join('')}</tr></thead>`;
  const body = d.groups.map(g => g.items.map((it, i) => {
    const name = `<td class="nm"><strong>${esc(it.name)}</strong>${it.sub ? `<small>${esc(it.sub)}</small>` : ''}</td>`;
    return `<tr${i === 0 ? ` data-anchor="${R.id}-${g.key}"` : ''}>${i === 0 ? `<th scope="rowgroup" rowspan="${g.items.length}" class="t">${esc(g.group)}</th>` : ''}${name}${it.p.map(rentalCell).join('')}</tr>`;
  }).join('')).join('');
  return `<div class="tbl-wrap"><table class="tbl tbl-rental"><caption>${esc(R.title)}</caption>${head}<tbody>${body}</tbody></table></div>`;
}
export function rentalCards(R, key) {
  const d = R.data, g = d.groups.find(x => x.key === key);
  return `<div class="pcards">${g.items.map(it => `<div class="pcard"><div class="pcard-hd"><strong>${esc(it.name)}</strong>${it.sub ? `<span>${esc(it.sub)}</span>` : ''}</div>
  ${d.cols.map((c, i) => { const v = it.p[i]; return `<div class="pcard-row"><span class="who">${esc(c)}</span>${v[0] ? `<span class="was">${won(v[0])}</span><span class="now">${won(v[1])}</span>` : `<span class="now">${price(v[1])}</span>`}</div>`; }).join('')}</div>`).join('')}</div>`;
}
export function lessonTable() {
  return `<div class="tbl-wrap"><table class="tbl tbl-lesson"><caption>강습 요금(스키·보드 동일)</caption><thead><tr><th scope="col">구분</th>${LESSON_FEE.hours.map(h => `<th scope="col">${h}시간</th>`).join('')}</tr></thead><tbody>${LESSON_FEE.rows.map(r => `<tr><th scope="row">${r.name}</th>${r.p.map(p => `<td><strong>${man(p)}</strong></td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function programGroups(lv) {
  const groups = [];
  for (const r of lv.rows) { if (r.learn || !groups.length) groups.push({ steps: [], learn: r.learn, goal: r.goal }); groups[groups.length - 1].steps.push(r); }
  return groups;
}
export function programBlock(lv, i, open = false) {
  return `<details class="acc lv"${open ? ' open' : ''} id="${lv.id}"><summary><span class="lv-no">LESSON 0${i + 1}</span><h3>${esc(lv.name)}</h3><span class="lv-lead">${esc(lv.lead)}</span>${ICON.chev}</summary>
  <div class="acc-body">${programGroups(lv).map(g => `<div class="lv-g">
    <div class="lv-col"><h4>구분 · 실기능력</h4><ul class="steps">${g.steps.map(s => `<li><b>${esc(s.step)}</b>${esc(s.skill)}</li>`).join('')}</ul></div>
    <div class="lv-col"><h4>강습내용</h4><ul>${g.learn.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
    <div class="lv-col"><h4>학습목표</h4><ul>${g.goal.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div></div>`).join('')}</div></details>`;
}
function galleryItems(u, items, group) {
  return items.map((g, i) => `<figure class="gi reveal" data-cat="${esc(g.cat)}"><button type="button" class="gi-btn" data-lb="${u('assets/img/' + g.img)}" data-lb-group="${group}" data-lb-cap="${esc(g.title)}">${phImg(u, 'assets/img/' + g.img, g.title, { sizes: '(max-width: 760px) 50vw, 25vw' })}</button><figcaption><strong>${esc(g.title)}</strong><time datetime="${g.date}">${kdate(g.date)}</time></figcaption></figure>`).join('');
}
const tabsBar = (id, tabs) => `<div class="tabs" role="tablist" data-tabs="${id}">${tabs.map(([k, t], i) => `<button type="button" role="tab" id="tab-${id}-${i}" aria-controls="pane-${id}-${i}" aria-selected="${i === 0}" data-tab="${esc(k)}">${esc(t)}</button>`).join('')}</div>`;

// 강사진 카드(KSIA 자격증 이미지, 누르면 크게)
export const instCards = u => `<div class="inst-cards">${INSTRUCTORS.map(it => { const cap = [it.name, it.cred].filter(Boolean).join(' · '); return `<figure class="inst"><button type="button" class="inst-img" data-lb="${u('assets/img/' + it.img)}" data-lb-group="inst" data-lb-cap="${esc(cap)}">${img(u, 'assets/img/' + it.img, `뽀드득 강사 ${cap}`, { sizes: '(max-width: 760px) 80vw, 440px' })}</button><figcaption>${it.name ? `<b class="inst-name">${esc(it.name)}</b>` : ''}${esc(it.cred)}${it.career ? `<span class="inst-career">${esc(it.career)}</span>` : ''}</figcaption></figure>`; }).join('')}</div>`;

// 메인 갤러리: 분류별로 한 줄씩(각 최대 4장) — 업체 요청 순서
const HOME_GAL_CATS = ['장비', '의류', '장비관리', '강습'];

// ── 홈 ──
const popupHtml = u => {
  const p = POPUP; if (!p || !p.on || !(p.title || p.img)) return '';
  const link = p.link ? (/^https?:/.test(p.link) ? p.link : u(p.link.replace(/^\//, ''))) : '';
  return `<div class="pop" id="site-pop" data-pop="${esc([p.title, p.from, p.to].join('|'))}" data-from="${esc(p.from || '')}" data-to="${esc(p.to || '')}" hidden role="dialog" aria-modal="false" aria-label="${esc(p.title || '알림')}">
  <div class="pop-card">${p.img ? (link ? `<a href="${link}">` : '') + img(u, 'assets/img/' + p.img, p.title || '뽀드득 알림', { lazy: false, cls: 'pop-img' }) + (link ? '</a>' : '') : ''}
  ${p.title || p.body ? `<div class="pop-b">${p.title ? `<h2 class="pop-t">${esc(p.title)}</h2>` : ''}${p.body ? `<p>${esc(p.body).replace(/\n/g, '<br>')}</p>` : ''}${link && p.linkText ? `<a class="btn btn-red btn-sm" href="${link}">${esc(p.linkText)}</a>` : ''}</div>` : ''}
  <div class="pop-f"><button type="button" data-pop-today>오늘 하루 보지 않기</button><button type="button" data-pop-close>닫기</button></div></div></div>`;
};
export function home(u, posts = []) {
  // 기존 홈페이지 메인 바로가기 6칸(원본 아이콘 main-nav1~6) · 요금표 카드 5장(원본 이미지 sec6-bg1~5) 그대로
  const quick = [['요금안내', 'rates/lift/'], ['강습안내', 'lesson/'], ['견적문의', 'quote/'], ['예약상담신청하기', 'reserve/'], ['갤러리', 'gallery/'], ['오시는 길', 'location/']];
  const rateLinks = ['rates/lift/#yongpyong', 'rates/lift/#alpensia', 'rates/rental/#yongpyong-gear', 'rates/rental/#yongpyong-wear', 'rates/rental/#yongpyong-safety'];
  const steps = [['날짜·스키장 선택', '이용 날짜와 용평·알펜시아 중 스키장, 이용권(용평 4·6·8시간권, 알펜시아 1·2타임)을 고릅니다.'], ['렌탈·강습 선택', '스키·보드 장비, 의류, 강습 종목·인원·시간을 함께 고릅니다.'], ['확인 연락', '접수 내용을 확인해 전화나 문자로 안내드립니다. 리프트권은 이용 1일 전까지 예약해야 할인됩니다.']];
  return popupHtml(u) + `
<section class="hero${HERO.mode === 'photo' && HERO.img ? ' is-photo' : ''}" data-hero>
  ${HERO.mode === 'photo' && HERO.img ? `<picture class="hero-pic">${HERO.imgM ? `<source media="(max-width: 760px)" srcset="${u('assets/img/' + HERO.imgM)}">` : ''}<img src="${u('assets/img/' + HERO.img)}" alt="${esc(HERO.alt || '뽀드득 용평 스키 렌탈샵')}" fetchpriority="high" decoding="async"></picture>` : `<picture class="hero-pic hero-poster"><source media="(max-width: 760px)" srcset="${u('assets/video/hero-poster-m.webp')}" type="image/webp"><source srcset="${u('assets/video/hero-poster.webp')}" type="image/webp"><img src="${u('assets/video/hero-poster.jpg')}" alt="" fetchpriority="high" decoding="async"></picture><video class="hero-v" muted playsinline loop autoplay preload="auto" data-src-slow="${u('assets/video/hero-1280.mp4')}?v=1120" aria-label="뽀드득 스키 영상: 슬로프를 내려오는 스키어들, 마지막에 뽀드득 로고"><source media="(max-width: 760px)" src="${u('assets/video/hero-m.mp4')}?v=1120" type="video/mp4"><source src="${u('assets/video/hero-1920.mp4')}" type="video/mp4"></video>`}
  ${HERO.mode === 'photo' && HERO.img ? '' : `<div class="hero-ctl"><button type="button" class="icon-btn glass" data-hero-sound aria-pressed="false" aria-label="소리 켜기">${ICON.mute}</button><button type="button" class="icon-btn glass" data-hero-replay aria-label="처음부터 다시 보기">${ICON.replay}</button></div>`}
</section>

<section class="main-nav" id="quick" aria-label="바로가기"><div class="mn-wrap"><ul class="mn-list">${quick.map(([t, h], i) => `<li><a href="${u(h)}"><img src="${u(`assets/img/main/main-nav${i + 1}.png`)}" alt="" width="64" height="64"><span class="mn-txt">${t.replace('상담신청', '상담<wbr>신청')}</span></a></li>`).join('')}</ul></div></section>

<section class="sec sec-about"><div class="wrap about-grid">
  <div class="reveal">
    <p class="eyebrow">ABOUT PPODDEUDEUK</p>
    <h1 class="h2">용평렌탈샵 뽀드득은 어떤 곳인가요?</h1>
    <p class="answer-p"><strong>용평렌탈샵 뽀드득은 강원 평창군 대관령면 올림픽로 238, 용평리조트(모나 용평)·용평스키장과 알펜시아 스키장 인근에 있는 스키·스노보드 렌탈샵입니다.</strong></p>
    ${aboutPoints()}
    <ul class="facts">
      <li><b>리프트권</b><span>용평 4시간권 대인 ${won(LIFT_Y.rows[0].adult[0][0])} → ${LIFT_Y.seasons.map((s, i) => `${esc(s)} <em>${won(LIFT_Y.rows[0].adult[i][1])}</em>`).join(' · ')} <span class="tag33">1일 전 예약 ${esc(liftPctText(LIFT_Y))}</span>${LIFT_A && !LIFT_A.pending ? `<br>알펜시아 ${LIFT_A.flat ? '대인·소인 균일 ' : ''}<em>${won(Math.min(...LIFT_A.rows.map(r => r.adult[0][1]).filter(Boolean)))}</em>부터 <span class="tag33">1일 전 예약 ${esc(liftPctText(LIFT_A))}</span>` : ''}</span></li>
      <li><b>장비 렌탈</b>초급자 스키·보드 4시간권 <em>${won(RENTAL_FROM)}</em>부터</li>
      <li><b>강습</b>1:1 2시간 <em>${man(200000)}</em>, 스키·보드 동일</li>
      <li><b>위치</b>${esc(SITE.near)}</li>
    </ul>
    <a class="link-more" href="${u('about/')}">뽀드득 소개 보기 ${ICON.arrow}</a>
  </div>
  <div class="about-photos ap4 reveal">${HOME_PHOTOS.slice(0, 4).map((p, i) => `<button type="button" class="ap ap-${i}" data-lb="${u(`assets/img/${p.img}`)}" data-lb-group="home-store" data-lb-cap="${esc(p.title)}">${phImg(u, `assets/img/${p.img}`, `뽀드득 ${p.title}`, { sizes: '(max-width: 760px) 50vw, 22vw' })}</button>`).join('')}</div>
</div></section>

<section class="sec sec-tint home-shops" id="shops"><div class="wrap">
  <div class="sec-hd reveal"><p class="eyebrow">RENTAL SHOP</p><h2 class="h2">용평렌탈샵·알펜시아렌탈샵, 한 매장에서</h2><p>뽀드득은 용평리조트(모나 용평)·용평스키장과 알펜시아 스키장 모두 차로 약 5분입니다. 스키장을 말씀해 주시면 그 이용권에 맞춘 요금으로 장비와 스키복을 준비해 둡니다.</p></div>
  <div class="shop-cards">${(() => { const Ra = RENTALS.find(r => r.id === 'alpensia'), ry = RESORTS.find(r => r.id === 'yongpyong') || {}, ra = RESORTS.find(r => r.id === 'alpensia') || {}; return [
    ['용평렌탈샵', '용평리조트·용평스키장', [`4·6·8시간권 이용 · 정설 ${esc(ry.grooming || '')}`, `초급자 스키·보드 4시간권 ${won(RENTAL_FROM)}부터(예약할인가)`, `리프트권 1일 전 예약 ${esc(liftPctText(LIFT_Y))} 할인`], [['렌탈 요금 보기', 'rates/rental/#yongpyong'], ['용평스키장 안내', 'yongpyong/']]],
    ['알펜시아렌탈샵', '알펜시아리조트 스키장', [`1타임(오전·오후·야간)·2타임(주간·후야) · 정설 ${esc(ra.grooming || '')}`, `초급자 스키·보드 1타임 ${won(rp(Ra.data, 'gear', /초급/)?.[1] || 0)}부터(예약할인가)`, LIFT_A && !LIFT_A.pending ? `리프트권 대인·소인 같은 금액 ${won(LIFT_A.rows[0].adult[0][1])}부터(1일 전 예약)` : '리프트권은 전화로 안내'], [['알펜시아렌탈샵 안내', 'alpensia/'], ['알펜시아 렌탈 이용법', 'blog/alpensia-rental-shop/']]],
  ].map(([t, s, li, links]) => `<article class="shop-card reveal"><h3>${t} <small>${s}</small></h3><ul>${li.map(x => `<li>${x}</li>`).join('')}</ul><p class="shop-links">${links.map(([lt, h], i) => `<a class="btn ${i ? 'btn-line' : 'btn-red'} btn-sm" href="${u(h)}">${lt}</a>`).join('')}</p></article>`).join(''); })()}</div>
</div></section>

<section class="sec home-guide" id="guide"><div class="wrap">
  <div class="sec-hd reveal"><p class="eyebrow">GUIDE</p><h2 class="h2">용평렌탈샵 고를 때 많이 묻는 질문</h2><p>장비를 고르는 기준부터 준비물까지, 예약 전에 자주 확인하시는 내용입니다.</p></div>
  <div class="guide-grid">${FAQ.filter(f => f.pages.includes('guide')).map(f => `<article class="guide-it reveal"><h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>${f.more ? `<a class="link-more" href="${u(f.more[1])}">${esc(f.more[0])} ${ICON.arrow}</a>` : ''}</article>`).join('')}</div>
</div></section>

<section class="sec main-rates" id="rates">
  <div class="wrap m-tit reveal"><h2>뽀드득 요금표</h2><p>뽀드득에서만 만나볼 수 있는 <span class="t-red">전용 할인가</span>로 더욱 부담 없이 스키를 즐겨보세요.</p></div>
  <style>${RATE_CARDS.slice(0, 5).map((c, i) => `.rate-cards .item:nth-child(${i + 1}) a{background-image:url('${u(`assets/img/${c.img}`)}')}`).join('')}@media (max-width:760px){${RATE_CARDS.slice(0, 5).map((c, i) => `.rate-cards .item:nth-child(${i + 1}) a{background-image:url('${u(`assets/img/${smOf(c.img)}`)}')}`).join('')}}</style>
  <div class="rate-cards reveal">${RATE_CARDS.slice(0, 5).map((c, i) => `<div class="item"><a href="${u(rateLinks[i])}"><p>${esc(c.title)}</p></a></div>`).join('')}</div>
</section>

<section class="sec sec-gallery"><div class="wrap">
  <div class="sec-hd reveal"><p class="eyebrow">GALLERY</p><h2 class="h2">뽀드득 갤러리</h2><p>매장 장비와 의류, 장비 관리와 강습 현장을 사진으로 확인하세요.</p></div>
  <div class="gal-cols">${HOME_GAL_CATS.map(cat => { const list = GALLERY.filter(g => g.cat === cat).slice(0, 4); return `<div class="gal-col reveal">
    <div class="gal-row-hd"><h3>${esc(cat)}</h3><a href="${u('gallery/')}#${encodeURIComponent(cat)}">더보기 ${ICON.arrow}</a></div>
    ${list.length ? `<div class="gal-stack">${galleryItems(u, list, 'home-gal-' + cat)}</div>` : '<p class="gal-empty">사진을 준비하고 있습니다.</p>'}</div>`; }).join('')}</div>
  <p class="center"><a class="btn btn-line" href="${u('gallery/')}">갤러리 전체 보기</a></p>
</div></section>

<section class="sec sec-lesson"><div class="wrap lesson-grid">
  <div class="reveal">
    <p class="eyebrow">LESSON</p><h2 class="h2">스키·보드 강습은 1:1과 2:1만 운영합니다</h2>
    <p>${esc(LESSON_FEE.note)} 3명 이상 강습과 1시간 강습은 진행하지 않습니다.</p>
    ${lessonTable()}
    <a class="link-more" href="${u('lesson/')}">강습 요금 자세히 ${ICON.arrow}</a>
  </div>
  <ol class="lv-cards reveal">${PROGRAM.map((lv, i) => `<li><a href="${u('lesson/program/#' + lv.id)}"><span class="lv-no">0${i + 1}</span><strong>${esc(lv.name)}</strong><span>${esc(lv.lead)}</span></a></li>`).join('')}</ol>
</div></section>

<section class="main-inst" id="instructors">
  <div class="inst-bg">${img(u, 'assets/img/common/instructor-bg.webp', '', { sizes: '100vw' })}</div>
  <div class="wrap m-tit white reveal"><h2>강사진 소개</h2><p>${esc(INSTRUCTOR_LEAD)}</p></div>
  <div class="wrap reveal">${instCards(u)}<p class="center inst-more"><a class="btn btn-glass" href="${u('lesson/instructors/')}">강사진 자세히 보기</a></p></div>
</section>

<section class="sec sec-steps"><div class="wrap">
  <div class="sec-hd reveal"><p class="eyebrow">HOW TO BOOK</p><h2 class="h2">예약은 이렇게 진행됩니다</h2></div>
  <ol class="steps-row">${steps.map(([t, d], i) => `<li class="reveal"><span class="st-no">STEP ${i + 1}</span><strong>${t}</strong><p>${d}</p></li>`).join('')}</ol>
  <p class="center"><a class="btn btn-red btn-lg" href="${u('reserve/')}">${ICON.cal}지금 예약상담신청하기</a></p>
</div></section>

${homeBlog(u, posts)}
<section class="sec sec-notice-faq"><div class="wrap nf-grid">
  <div class="reveal"><div class="nf-hd"><h2 class="h3">공지사항</h2><a class="plus" href="${u('notice/')}" aria-label="공지사항 더 보기">+</a></div>
    <ul class="notice-list">${NOTICES.map(n => `<li><a href="${u('notice/#' + n.id)}"><span>${esc(n.title)}</span><time datetime="${n.date}">${kdate(n.date)}</time></a></li>`).join('')}</ul></div>
  <div class="reveal"><div class="nf-hd"><h2 class="h3">자주 묻는 질문</h2><a class="plus" href="${u('faq/')}" aria-label="자주 묻는 질문 더 보기">+</a></div>
    ${faqList(FAQ.filter(f => f.pages.includes('home')).slice(0, 8))}</div>
</div></section>

<section class="main-contact" id="contact">
  <div class="mc-map map reveal" data-roughmap="${SITE.maps.roughmap.timestamp}" data-roughmap-key="${SITE.maps.roughmap.key}" data-map-h="520"><div id="daumRoughmapContainer${SITE.maps.roughmap.timestamp}" class="root_daum_roughmap root_daum_roughmap_landing"></div><div class="map-ph ph"><span>${ICON.pin}지도를 불러오는 중입니다</span></div></div>
  <div class="mc-info reveal">
    <div class="m-tit"><h2>Contact Us</h2><p>${esc(SITE.address.full)}</p></div>
    <div class="row">
      <p class="tel"><img src="${u('assets/img/main/icon-phone.png')}" alt="" width="34" height="34"><a href="${SITE.phoneHref}">${SITE.phone}</a></p>
      <p class="txt"><strong>예약, 문의, 강습 관련 궁금하신 사항은 언제든지 연락주시기 바랍니다.</strong></p>
      <p class="txt">초보 강습부터 가족·단체 이용까지, 문의 주시면 친절하고 상세하게 상담해드립니다.</p>
      <div class="mc-btns"><a class="btn btn-red" href="${SITE.phoneHref}">${ICON.phone}전화하기</a><a class="btn btn-line" href="${SITE.maps.kakao}" target="_blank" rel="noopener">카카오맵</a><a class="btn btn-line" href="${SITE.maps.naver}" target="_blank" rel="noopener">네이버 지도</a><button type="button" class="btn btn-line" data-copy="${esc(SITE.address.full)}">${ICON.copy}주소 복사</button></div>
    </div>
  </div>
</section>`;
}

// ── 뽀드득 안내 ──
export function about(u) {
  return subHead(u, { eyebrow: 'ABOUT', title: '소개', lead: ABOUT.lead, bg: 'scene/lineup.webp', crumbs: [['뽀드득 안내', 'about/'], ['소개']] })
    + subTabs(u, [['소개', 'about/'], ['오시는 길', 'location/'], ['공지사항', 'notice/'], ['자주 묻는 질문', 'faq/']], 'about/')
    + `<section class="sec"><div class="wrap narrow">
  ${answer('뽀드득은 어떤 곳인가요?', `<strong>뽀드득은 강원 평창군 대관령면 올림픽로 238, 용평리조트(모나 용평)·용평스키장과 알펜시아 스키장 인근에 있는 스키·스노보드 렌탈샵입니다.</strong> 겨울바라기 AC가 운영하며, 25/26 시즌에 겨울바라기에서 뽀드득으로 이름을 바꿨습니다. 네이버 지도와 카카오맵에는 「용평스키장렌탈샵 뽀드득」, 「뽀드득 렌탈샵」으로 등록되어 있습니다.`)}
  <div class="reveal">${aboutPoints()}</div>
  <div class="prose reveal">${ABOUT.paras.map(p => `<p>${esc(p)}</p>`).join('')}</div>
</div></section>
<section class="sec sec-tint"><div class="wrap narrow">${faqList(FAQ.filter(f => f.pages.includes('about')), true)}</div></section>` + ctaBand(u);
}

export function location(u) {
  const rows = [['도로명 주소', SITE.address.full], ['지번 주소', SITE.address.old], ['대표전화', `<a href="${SITE.phoneHref}">${SITE.phone}</a>`], ['영업시간', esc(SITE.hours)], ['가까운 스키장', esc(SITE.near)]];
  return subHead(u, { eyebrow: 'LOCATION', title: '오시는 길', lead: '주소 및 연락처 안내', bg: 'scene/crew.webp', crumbs: [['뽀드득 안내', 'about/'], ['오시는 길']] })
    + subTabs(u, [['소개', 'about/'], ['오시는 길', 'location/'], ['공지사항', 'notice/'], ['자주 묻는 질문', 'faq/']], 'location/')
    + `<section class="sec"><div class="wrap loc-grid">
  <div class="reveal">
    ${answer('뽀드득은 어디에 있나요?', `<strong>${esc(SITE.address.full)}</strong>(지번 ${esc(SITE.address.old)})에 있습니다. ${esc(SITE.near)} 거리입니다.`)}
    <table class="tbl tbl-kv"><caption class="sr">주소와 연락처</caption><tbody>${rows.map(([k, v]) => `<tr><th scope="row">${k}</th><td>${v}</td></tr>`).join('')}</tbody></table>
    <div class="loc-btns"><a class="btn btn-red" href="${SITE.phoneHref}">${ICON.phone}전화하기</a><button type="button" class="btn btn-line" data-copy="${esc(SITE.address.full)}">${ICON.copy}주소 복사</button><a class="btn btn-line" href="${SITE.maps.kakao}" target="_blank" rel="noopener">카카오 지도 크게 보기</a><a class="btn btn-line" href="${SITE.maps.naver}" target="_blank" rel="noopener">네이버 지도 크게 보기</a></div>
  </div>
  <div class="map reveal" data-roughmap="${SITE.maps.roughmap.timestamp}" data-roughmap-key="${SITE.maps.roughmap.key}" data-map-h="460"><div id="daumRoughmapContainer${SITE.maps.roughmap.timestamp}" class="root_daum_roughmap root_daum_roughmap_landing"></div><div class="map-ph ph"><span>${ICON.pin}지도를 불러오는 중입니다</span></div></div>
</div></section>` + `<section class="sec sec-tint"><div class="wrap narrow">${faqList(FAQ.filter(f => f.pages.includes('location')), true)}</div></section>`;
}

export function notice(u) {
  return subHead(u, { eyebrow: 'NOTICE', title: '공지사항', bg: 'scene/group.webp', crumbs: [['뽀드득 안내', 'about/'], ['공지사항']] })
    + subTabs(u, [['소개', 'about/'], ['오시는 길', 'location/'], ['공지사항', 'notice/'], ['자주 묻는 질문', 'faq/']], 'notice/')
    + `<section class="sec"><div class="wrap narrow">
  <p class="count">전체 <b>${NOTICES.length}</b>건</p>
  <div class="board">${NOTICES.map((n, i) => `<details class="acc post" id="${n.id}"${i === 0 ? ' open' : ''}><summary><span class="no">${NOTICES.length - i}</span><h2>${esc(n.title)}</h2><time datetime="${n.date}">${kdate(n.date)}</time>${ICON.chev}</summary><div class="acc-body">${n.body.map(p => `<p>${esc(p)}</p>`).join('')}</div></details>`).join('')}</div>
</div></section>`;
}

export function faqPage(u) {
  return subHead(u, { eyebrow: 'FAQ', title: '자주 묻는 질문', lead: '리프트권·렌탈·강습·예약에 대해 가장 많이 묻는 질문입니다.', bg: 'scene/spray.webp', crumbs: [['뽀드득 안내', 'about/'], ['자주 묻는 질문']] })
    + subTabs(u, [['소개', 'about/'], ['오시는 길', 'location/'], ['공지사항', 'notice/'], ['자주 묻는 질문', 'faq/']], 'faq/')
    + `<section class="sec"><div class="wrap narrow">${faqList(FAQ, true, 'h2')}</div></section>` + ctaBand(u);
}

// ── 갤러리 ──
export function gallery(u) {
  return subHead(u, { eyebrow: 'GALLERY', title: '갤러리', lead: '의류 · 장비 · 장비관리 · 강습', bg: 'scene/duo.webp', crumbs: [['갤러리']] })
    + `<section class="sec"><div class="wrap">
  ${tabsBar('gal', [['all', '전체'], ...GALLERY_CATS.map(c => [c, c])])}
  <div class="gal-grid" data-filter-grid="gal">${galleryItems(u, GALLERY, 'gal')}<p class="gal-empty" hidden>등록된 사진을 준비하고 있습니다.</p></div>
  <p class="note">중고장비 직거래 사진은 <a href="${u('secondhand/')}">중고장비 직거래장터</a>에서 볼 수 있습니다.</p>
</div></section>`;
}
export function secondhand(u) {
  return subHead(u, { eyebrow: 'USED GEAR', title: '중고장비 직거래장터', lead: '뽀드득에서 사용한 장비를 직거래로 판매합니다.', bg: 'scene/carve.webp', crumbs: [['중고장비 직거래장터']] })
    + `<section class="sec"><div class="wrap">
  <p class="count">전체 <b>${USED.length}</b>건 · 판매 여부와 상태는 전화로 확인해 주세요.</p>
  <div class="used-grid">${USED.map(it => `<article class="used reveal${it.sold ? ' is-sold' : ''}"><button type="button" class="gi-btn" data-lb="${u('assets/img/' + it.img)}" data-lb-group="used" data-lb-cap="${esc(it.title)}">${phImg(u, 'assets/img/' + it.img, it.title, { sizes: '(max-width: 760px) 100vw, 33vw' })}</button><div class="used-b"><h2>${esc(it.title)}</h2><p>${esc(it.body)}</p><p class="used-meta">${it.sold ? '<b class="sold">판매완료</b>' : ''}<strong>${won(it.price)}</strong><span>수량 ${it.qty}대</span><time datetime="${it.date}">${kdate(it.date)} 등록</time></p><a class="btn btn-line btn-sm" href="${SITE.phoneHref}">${ICON.phone}구매 문의</a></div></article>`).join('')}</div>
</div></section>`;
}

// ── 요금안내 ──
const rateTabs = [['리프트 요금', 'rates/lift/'], ['렌탈 요금', 'rates/rental/'], ['용평스키장 안내', 'yongpyong/'], ['알펜시아렌탈샵', 'alpensia/']];
export function lift(u) {
  const Y = LIFT.find(l => l.id === 'yongpyong') || LIFT[0];
  return subHead(u, { eyebrow: 'LIFT', title: '리프트 요금', lead: `${SITE.season} 용평·알펜시아 리프트권 — 이용 1일 전까지 예약 시 특별할인가`, bg: 'scene/lineup.webp', crumbs: [['요금안내', 'rates/lift/'], ['리프트 요금']] })
    + subTabs(u, rateTabs, 'rates/lift/')
    + `<section class="sec"><div class="wrap">
  ${answer('용평·알펜시아 리프트권, 뽀드득에서 예약하면 얼마인가요?', `<strong>이용 1일 전까지 뽀드득에 예약하시면 용평리조트 리프트권은 ${esc(liftPctText(Y))}${LIFT_A && !LIFT_A.pending ? `,<br>알펜시아리조트 리프트권은 대인·소인 구분 없는 균일가로 ${esc(liftPctText(LIFT_A))}` : ''} 특별할인됩니다.</strong><br>용평 대인 ${Y.rows.map(r => `${esc(r.time)} ${won(r.adult[0][0])} → ${Y.seasons.map((s, i) => `${esc(s)} ${won(r.adult[i][1])}`).join(' · ')}`).join(',<br>')}입니다.${LIFT_A && !LIFT_A.pending ? `<br>알펜시아 ${LIFT_A.rows.map(r => `${esc(r.time)} ${won(r.adult[0][1])}`).join(', ')}(대인 기준)입니다.` : '<br>알펜시아리조트 요금은 리조트 공지 후 안내해 드립니다.'}`)}
  ${LIFT.map(l => l.pending
    ? `<div class="rate-block reveal" id="${l.id}"><h2 class="h3">${esc(l.title)}</h2><div class="pending-box"><b>요금 공지 전</b><p>${esc(l.note)}</p><a class="btn btn-line btn-sm" href="${SITE.phoneHref}">${ICON.phone}${SITE.phone}</a></div></div>`
    : `${l.badge ? liftPromo(l, u) : ''}<div class="rate-block reveal" id="${l.id}"><h2 class="h3">${esc(l.title)}${l.cond ? ` <span class="cond">${esc(l.cond)} ${esc(liftPctText(l))} 특별할인</span>` : ''}</h2><div class="only-pc">${liftTable(l)}</div><div class="only-m">${liftCards(l)}</div></div>`).join('')}
  <h2 class="h3">스키장별 이용권과 정설시간</h2>
  ${timeTable()}
  <p class="note">요금은 ${SITE.season} 기준이며 리조트 사정에 따라 바뀔 수 있습니다. 예약 시 최종 금액을 안내드립니다.</p>
</div></section>
<section class="sec sec-tint"><div class="wrap narrow">${faqList(FAQ.filter(f => f.pages.includes('lift')), true)}</div></section>` + ctaBand(u);
}
export function timeTable() {
  return `<div class="tbl-wrap reveal"><table class="tbl tbl-time"><caption>스키장별 이용권(예약 기준)과 정설시간</caption><thead><tr><th scope="col">구분</th>${RESORTS.map(r => `<th scope="col">${r.name}</th>`).join('')}</tr></thead><tbody>
  <tr><th scope="row">이용권</th>${RESORTS.map(r => `<td>${r.times.map(t => `<span class="tt"><b>${t.name === '이용권' ? t.opts.map(o => o[0]).join(' · ') : t.name}</b>${t.name === '이용권' ? '' : ' ' + t.opts.map(([n, h]) => `${n} ${h}`).join(' · ') + ' 중 택1'}</span>`).join('')}</td>`).join('')}</tr>
  <tr><th scope="row">정설시간</th>${RESORTS.map(r => `<td><span class="tt"><b>${r.grooming}</b> ${r.groomingNote}</span></td>`).join('')}</tr></tbody></table></div>`;
}
export function rental(u) {
  return subHead(u, { eyebrow: 'RENTAL', title: '렌탈 요금', lead: `${SITE.season} 용평·알펜시아 렌탈 요금표 · 100% 새제품 장비 · 의류 · 안전장비`, bg: 'scene/spray.webp', crumbs: [['요금안내', 'rates/lift/'], ['렌탈 요금']] })
    + subTabs(u, rateTabs, 'rates/rental/')
    + `<section class="sec"><div class="wrap">
  ${answer('용평 스키 장비·스키복 렌탈은 얼마인가요?', `<strong>용평리조트 기준 프리미엄 초급자 스키·보드는 4시간권 예약할인가 ${won(rp(RENTALS[0].data, 'gear', /초급/, 0)?.[1] || 0)}, 6시간권 ${won(rp(RENTALS[0].data, 'gear', /초급/, 1)?.[1] || 0)}, 8시간권 ${won(rp(RENTALS[0].data, 'gear', /초급/, 2)?.[1] || 0)}입니다.</strong> 중급자·숏스키·블레이드는 4시간권 ${won(25000)}, 하이엔드 상급자·버튼 스텝온 ${won(40000)}, 최상급자 ${won(60000)}부터입니다. 의류는 프리미엄 ${won(20000)}, 하이엔드 ${won(30000)}, 헬멧·고글·보호대는 단품 ${won(5000)}부터입니다. 모든 장비·의류는 100% 새제품입니다.`)}
  <nav class="rental-jump" aria-label="스키장별 렌탈 요금">${RENTALS.map(R => `<a href="#${R.id}">${esc(R.resort)} <small>정설 ${esc((RESORTS.find(r => r.id === R.id) || {}).grooming || '')}</small></a>`).join('')}</nav>
  ${RENTALS.map(R => { const g = RESORTS.find(r => r.id === R.id) || {}; return `<div class="rate-block reveal" id="${R.id}"><h2 class="h3">${esc(R.title)} <span class="cond grey">정설시간 ${esc(g.grooming || '')}</span></h2>
    <div class="only-pc">${rentalTable(R)}</div>
    <div class="only-m">${R.data.groups.map(gr => `<h3 class="h4" data-anchor="${R.id}-${gr.key}">${esc(gr.group)}</h3>${rentalCards(R, gr.key)}`).join('')}</div></div>`; }).join('')}
  <p class="note">‘문의’는 요금이 정해지지 않은 항목입니다. 전화로 안내드립니다. 보유 브랜드와 모델은 시즌마다 바뀔 수 있습니다.</p>
  <h2 class="h3">장비·의류·튜닝·안전장비 바로가기</h2>
  <nav class="jump-cards reveal" aria-label="장비·의류·튜닝·안전장비 바로가기">${[
    ['장비', 'gallery/#장비', 'gallery/gear-volkl.webp', '매장 장비 사진'],
    ['의류', 'gallery/#의류', 'gallery/wear-urbangray.webp', '하이엔드 의류 사진'],
    ['장비 튜닝', 'gallery/#장비관리', 'gallery/stock-care-wax-iron.webp', '왁싱·튜닝 사진'],
    ['안전장비', '#yongpyong-safety', 'store/interior-3.webp', '헬멧·고글·보호대 요금'],
  ].map(([t, h, p, d]) => `<a class="jc" href="${h.startsWith('#') ? h : u(h)}">${phImg(u, 'assets/img/' + p, '', { sizes: '(max-width: 760px) 50vw, 270px' })}<span class="jc-t">${t} <small>${d}</small></span></a>`).join('')}</nav>
</div></section>
<section class="sec sec-tint"><div class="wrap narrow">${faqList(FAQ.filter(f => f.pages.includes('rental')), true)}</div></section>` + ctaBand(u);
}

// ── 알펜시아렌탈샵(검색어 「알펜시아렌탈샵」 전용 안내) — 요금·시간은 RENTALS·LIFT·RESORTS 데이터 그대로 ──
export function alpensiaShop(u, posts = []) {
  const R = RENTALS.find(r => r.id === 'alpensia'), A = LIFT_A, al = RESORTS.find(r => r.id === 'alpensia') || { times: [] };
  const b1 = rp(R.data, 'gear', /초급/, 0), b2 = rp(R.data, 'gear', /초급/, 1);
  const t1 = A && !A.pending ? A.rows.find(r => /오전/.test(r.time)) : null, t2 = A && !A.pending ? A.rows.find(r => /주간/.test(r.time)) : null;
  const steps = [
    ['하루 전까지 예약', `날짜·알펜시아·타임(1타임 또는 2타임)·인원·장비를 알려 주세요. 리프트권 특별할인가는 이용 1일 전까지 예약하신 분께 적용됩니다.`],
    ['매장에서 피팅', '부츠를 먼저 신어 보고 바인딩을 맞춘 뒤, 스키복·헬멧·고글을 고릅니다. 아이와 오시면 아이 장비부터 맞춰 드립니다.'],
    ['알펜시아로 이동', `매장(${esc(SITE.address.full)})에서 알펜시아 스키장까지 차로 약 5분입니다.`],
    ['타고 나서 반납', `매장은 ${esc(SITE.hours)} 문을 열어 야간(${esc((al.times.flatMap(t => t.opts).find(o => o[0] === '야간') || [])[1] || '')})을 마친 뒤에도 반납하실 수 있습니다.`],
  ];
  return subHead(u, { eyebrow: 'ALPENSIA RENTAL', title: '알펜시아렌탈샵 뽀드득', lead: `알펜시아 스키장까지 차로 약 5분 · ${SITE.season} 장비·스키복 렌탈과 리프트권 할인을 한 곳에서`, bg: 'scene/spray.webp', crumbs: [['요금안내', 'rates/lift/'], ['알펜시아렌탈샵']] })
    + subTabs(u, rateTabs, 'alpensia/')
    + `<section class="sec"><div class="wrap">
  ${answer('알펜시아렌탈샵 뽀드득은 어디에 있고, 얼마인가요?', `<strong>알펜시아렌탈샵 뽀드득은 ${esc(SITE.address.full)}에 있고 알펜시아 스키장까지 차로 약 5분입니다.</strong> ${SITE.season} 요금표 기준 프리미엄 초급자 스키·보드 렌탈은 1타임(오전·오후·야간) 예약할인가 ${won(b1?.[1] || 0)}, 2타임(주간·후야) ${won(b2?.[1] || 0)}${t1 ? `, 알펜시아 리프트권은 대인·소인 같은 금액으로 1타임 ${won(t1.adult[0][1])}, 2타임 ${won(t2.adult[0][1])}(이용 1일 전까지 예약)` : ''}입니다. 매장은 ${esc(SITE.hours)} 문을 엽니다.`)}
  <ul class="facts alp-facts reveal">
    <li><b>거리</b>알펜시아 스키장까지 차로 약 5분 · 용평리조트(모나 용평)도 약 5분</li>
    <li><b>영업시간</b>${esc(SITE.hours)}</li>
    <li><b>장비 렌탈</b>초급자 스키·보드 1타임 <em>${won(b1?.[1] || 0)}</em>부터(${SITE.season} 예약할인가)</li>
    ${t1 ? `<li><b>리프트권</b>1타임 <em>${won(t1.adult[0][1])}</em> · 2타임 <em>${won(t2.adult[0][1])}</em> (대인·소인 동일, 1일 전 예약)</li>` : ''}
    <li><b>문의</b><a href="${SITE.phoneHref}">${SITE.phone}</a></li>
  </ul>
  <h2 class="h3">알펜시아 렌탈은 이렇게 진행됩니다</h2>
  <ol class="steps-row alp-steps">${steps.map(([t, d], i) => `<li class="reveal"><span class="st-no">STEP ${i + 1}</span><strong>${t}</strong><p>${d}</p></li>`).join('')}</ol>
  <h2 class="h3">알펜시아 이용타임과 정설시간</h2>
  <div class="tbl-wrap reveal"><table class="tbl tbl-time"><caption>알펜시아스키장 이용타임(${SITE.season})</caption><thead><tr><th scope="col">구분</th><th scope="col">이용 시간</th></tr></thead><tbody>
  ${al.times.map(t => `<tr><th scope="row">${esc(t.name)}</th><td>${t.opts.map(([n, h]) => `${esc(n)} ${esc(h)}`).join(' · ')} 중 택1</td></tr>`).join('')}
  <tr><th scope="row">정설시간</th><td>${esc(al.grooming || '')} (${esc(al.groomingNote || '')})</td></tr></tbody></table></div>
  <div class="rate-block reveal" id="alpensia-rental"><h2 class="h3">${esc(R.title)} <span class="cond grey">요금표 기준 · 왼쪽 정상가, 오른쪽 예약할인가</span></h2>
    <div class="only-pc">${rentalTable(R)}</div>
    <div class="only-m">${R.data.groups.map(gr => `<h3 class="h4">${esc(gr.group)}</h3>${rentalCards(R, gr.key)}`).join('')}</div></div>
  ${A && !A.pending ? `<div class="rate-block reveal" id="alpensia-lift"><h2 class="h3">${esc(A.title)} <span class="cond">${esc(A.cond)} 특별할인</span></h2><div class="only-pc">${liftTable(A)}</div><div class="only-m">${liftCards(A)}</div></div>` : ''}
  <p class="note">요금은 ${SITE.season} 요금표 기준이며 리조트 사정에 따라 바뀔 수 있습니다. 예약 때 최종 금액을 안내드립니다. 용평리조트 요금은 <a href="${u('rates/rental/')}">렌탈 요금</a>·<a href="${u('rates/lift/')}">리프트 요금</a>에서 보실 수 있습니다.</p>
  <p class="btn-row"><a class="btn btn-red" href="${u('reserve/')}">${ICON.cal}알펜시아 렌탈 예약상담신청하기</a><a class="btn btn-line" href="${SITE.phoneHref}">${ICON.phone}${SITE.phone}</a><a class="btn btn-line" href="${u('location/')}">오시는 길</a></p>
</div></section>
<section class="sec sec-tint"><div class="wrap narrow"><h2 class="h3">알펜시아렌탈샵 자주 묻는 질문</h2>${faqList(FAQ.filter(f => f.pages.includes('alpensia')), true)}</div></section>
${posts.length ? `<section class="sec"><div class="wrap"><h2 class="h3" style="margin-bottom:20px">알펜시아 이용 안내 글</h2><div class="pgrid">${posts.slice(0, 6).map(r => postCard(u, r)).join('')}</div></div></section>` : ''}` + ctaBand(u);
}

// ── 용평스키장 이용 안내(검색어 「용평스키장」) — 스키장 정보는 YP_SKI(공식 홈페이지), 요금은 RENTALS·LIFT 데이터 그대로 ──
export function yongpyongSki(u, posts = []) {
  const R = RENTALS.find(r => r.id === 'yongpyong') || RENTALS[0], Y = LIFT.find(l => l.id === 'yongpyong') || LIFT[0], yp = RESORTS.find(r => r.id === 'yongpyong') || {};
  const fee = ([k, re]) => { const p = rp(R.data, k, re, 0); return p ? won(p[1]) : '문의'; }, gname = ([k, re]) => (R.data.groups.find(g => g.key === k)?.items.find(x => re.test(x.name)) || {}).name || '';
  const seasonTxt = Y.seasons.map((s, i) => `${s} ${won(Y.rows[0].adult[i][1])}`).join(' · ');
  const cases = [
    ['스키가 처음이에요', '옐로우와 뉴옐로우에서 시작합니다. 초급자 장비에 헬멧과 보호대를 더하고, 오전에 1:1이나 2:1 강습을 받은 뒤 남은 시간에 연습하시면 됩니다.', '처음 타는 날 순서', 'blog/ski-first-time-yongpyong/'],
    ['아이와 함께 가요', '아이는 발 사이즈와 키를 미리 알려 주시면 맞는 장비를 준비합니다. 4시간권으로 짧게 타고 쉬는 일정이 무난합니다.', '가족 여행 준비', 'blog/family-ski-trip-yongpyong/'],
    ['당일로 다녀와요', '오전에 도착하면 6시간권이나 8시간권, 점심 이후에 도착하면 4시간권을 먼저 살펴보세요. 16:30~18:00에는 슬로프가 닫힙니다.', '당일 일정별 이용권', 'blog/yongpyong-day-trip/'],
    ['저녁에 타고 싶어요', '정설이 끝나는 18:00부터 22:00까지 탈 수 있습니다. 장비 받는 시간과 반납 시간은 예약하실 때 함께 정합니다.', '야간 스키 시간', 'blog/yongpyong-night-ski/'],
  ];
  return subHead(u, { eyebrow: 'YONGPYONG SKI', title: '용평스키장 이용 안내', lead: `실력별 슬로프와 운영시간, 이용권, 장비 렌탈까지 ${SITE.season} 기준으로 정리했습니다`, bg: 'scene/lineup.webp', crumbs: [['요금안내', 'rates/lift/'], ['용평스키장 안내']] })
    + subTabs(u, rateTabs, 'yongpyong/')
    + `<section class="sec"><div class="wrap">
  ${answer('용평스키장은 몇 시에 열고, 초보자는 어디서 타나요?', `<strong>용평스키장(모나용평)은 ${esc(YP_SKI.open)} 운영하고, 정설시간인 ${esc(yp.grooming || '')}에는 슬로프를 쓸 수 없습니다.</strong> 슬로프는 모두 ${YP_SKI.slopes}면이며 초급은 옐로우와 뉴옐로우, 초중급은 메가그린과 핑크입니다. 장비는 스키장까지 차로 약 5분인 용평렌탈샵 뽀드득에서 초급자 기준 4시간권 예약할인가 ${fee(['gear', /초급/])}부터 빌리실 수 있습니다.`)}
  <ul class="facts alp-facts reveal">
    <li><b>위치</b>${esc(YP_SKI.address)}</li>
    <li><b>운영시간</b>${esc(YP_SKI.open)} · 정설 ${esc(yp.grooming || '')}</li>
    <li><b>슬로프</b>${YP_SKI.slopes}면 · 리프트 ${YP_SKI.lifts}기(관광케이블카 포함)</li>
    <li><b>리프트권</b>4시간권 대인 정상가 ${won(Y.rows[0].adult[0][0])} · 뽀드득 1일 전 예약 ${esc(seasonTxt)}</li>
    <li><b>렌탈샵</b>뽀드득에서 스키장까지 차로 약 5분 · <a href="${SITE.phoneHref}">${SITE.phone}</a></li>
  </ul>
  <h2 class="h3">용평스키장 실력별 슬로프와 맞는 장비</h2>
  <div class="tbl-wrap reveal"><table class="tbl tbl-time tbl-slope"><caption>난이도별 슬로프와 뽀드득 장비 등급(4시간권 예약할인가)</caption><thead><tr><th scope="col">난이도</th><th scope="col">슬로프(길이)</th><th scope="col">맞는 장비</th></tr></thead><tbody>
  ${YP_SKI.levels.map(l => `<tr><th scope="row">${esc(l.lv)}</th><td>${esc(l.names)}</td><td>${esc(gname(l.gear))} <b>${fee(l.gear)}</b></td></tr>`).join('')}</tbody></table></div>
  <p class="note">슬로프 난이도와 길이는 모나용평 공식 제원이고, 장비 등급은 뽀드득의 권장입니다. 이 밖에 터레인파크인 드래곤파크(500m)가 있습니다. 개방하는 슬로프는 날씨와 설질에 따라 달라집니다.</p>
  <h2 class="h3">4시간권·6시간권·8시간권, 무엇을 고르면 되나요?</h2>
  <div class="prose reveal"><p>이용 시간은 리프트 게이트를 처음 통과한 때부터 계산됩니다. 정설시간과 겹치면 1시간 30분이 자동으로 연장되고, 18시 이후에는 게이트를 통과하지 않아도 시간이 줄어듭니다.</p><p>몇 시에 도착하는지를 먼저 정하고 이용권을 고르시면 됩니다. 오후 늦게 시작하면 8시간권을 사도 폐장인 22:00까지만 탈 수 있습니다.</p></div>
  <div class="rate-block reveal" id="yongpyong-lift"><h3 class="h4">${esc(Y.title)} <span class="cond">${esc(Y.cond || '')} 특별할인</span></h3><div class="only-pc">${liftTable(Y)}</div><div class="only-m">${liftCards(Y)}</div></div>
  <h2 class="h3">이런 분은 이렇게 준비하세요</h2>
  <div class="guide-grid">${cases.map(([t, d, lt, h]) => `<article class="guide-it reveal"><h3>${t}</h3><p>${d}</p><a class="link-more" href="${u(h)}">${lt} ${ICON.arrow}</a></article>`).join('')}</div>
  <h2 class="h3">용평스키장 렌탈, 리조트 밖에서 빌려도 되나요?</h2>
  <div class="prose reveal"><p>네. 뽀드득처럼 스키장 가까이에 있는 렌탈샵에서 장비와 스키복을 입고 출발하셔도 됩니다. 자가용으로 오시는 분은 매장에 들러 장비를 맞춘 뒤 약 5분만 더 가시면 됩니다.</p><p>리조트 안에 묵으면서 차 없이 움직이신다면 오가는 시간이 더 들 수 있습니다. 이럴 때는 예약 전에 ${SITE.phone}로 이동 방법을 먼저 상의해 주세요.</p></div>
  <p class="btn-row"><a class="btn btn-red" href="${u('reserve/')}">${ICON.cal}용평 렌탈 예약상담신청하기</a><a class="btn btn-line" href="${u('rates/rental/')}#yongpyong">용평 렌탈 요금표</a><a class="btn btn-line" href="${u('location/')}">뽀드득 오시는 길</a></p>
  <p class="note">이 페이지는 용평스키장 근처 렌탈샵 뽀드득이 정리한 안내이며 모나용평 공식 홈페이지가 아닙니다. 확인일 ${esc(YP_SKI.asof.replace(/-/g, '.'))}. 공식 자료: ${YP_SKI.src.map(([t, h]) => `<a href="${h}" target="_blank" rel="noopener">${esc(t)}</a>`).join(' · ')}</p>
</div></section>
<section class="sec sec-tint"><div class="wrap narrow"><h2 class="h3">용평스키장 자주 묻는 질문</h2>${faqList(FAQ.filter(f => f.pages.includes('yongpyong')), true)}</div></section>
${posts.length ? `<section class="sec"><div class="wrap"><h2 class="h3" style="margin-bottom:20px">용평스키장 이용 안내 글</h2><div class="pgrid">${posts.slice(0, 6).map(r => postCard(u, r)).join('')}</div></div></section>` : ''}` + ctaBand(u);
}

// ── 숙박안내 ──
export function stay(u, s) {
  const tabs = [['타워 콘도', 'stay/tower/'], ['빌라 콘도', 'stay/villa/'], ['그린피아 콘도', 'stay/greenpia/'], ['알펜시아 콘도', 'stay/alpensia/']];
  const cols = s.cols || ['구분', '객실타입', '객실수', '객실구성', '투숙인원'];
  const typeTabs = s.types.length > 1 ? tabsBar('type', s.types.map(t => [t.key, t.label])) : '';
  const panes = s.types.map((t, i) => `<div class="tab-pane"${s.types.length > 1 ? ` role="tabpanel" id="pane-type-${i}" aria-labelledby="tab-type-${i}"` : ''}${i ? ' hidden' : ''}>
    <div class="slider" data-slider><div class="slides">${Array.from({ length: t.photos }, (_, k) => `<button type="button" class="slide" data-lb="${u(`assets/img/stay/${t.key}-${k + 1}.webp`)}" data-lb-group="${t.key}" data-lb-cap="${esc(t.caption)}">${phImg(u, `assets/img/stay/${t.key}-${k + 1}.webp`, `${t.caption} 객실 사진 ${k + 1}`, { sizes: '(max-width: 760px) 90vw, 760px', lazy: k > 0 })}</button>`).join('')}</div>
      <button type="button" class="sl-nav sl-prev" aria-label="이전 사진">‹</button><button type="button" class="sl-nav sl-next" aria-label="다음 사진">›</button><p class="sl-count"><span>1</span> / ${t.photos}</p></div>
    <h3 class="h4">객실 정보</h3>
    <div class="tbl-wrap"><table class="tbl"><caption>${esc(t.caption)} 객실 정보</caption><thead><tr>${cols.map(c => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${t.rooms.map(r => `<tr>${r.map((c, ci) => ci === 4 && c === '문의' ? `<td>${price(0)}</td>` : `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    ${s.wifi ? '<h3 class="h4">객실 내 인터넷 이용</h3><p>전 객실에 무선 인터넷(Wi-Fi) 환경을 갖추고 있어, 객실 어디에서든 편리하게 연결하여 사용하실 수 있습니다.</p>' : ''}
    <h3 class="h4">비품 정보</h3>
    <table class="tbl tbl-kv"><caption class="sr">${esc(t.caption)} 비품 정보</caption><tbody><tr><th scope="row">가전류</th><td>${s.amenity.appliance}</td></tr><tr><th scope="row">식기류</th><td>${s.amenity.kitchen}</td></tr><tr><th scope="row">침구류</th><td>${esc(t.bedding)}</td></tr><tr><th scope="row">세면류</th><td>${s.amenity.bath}</td></tr>${t.pet ? `<tr><th scope="row">펫 비품</th><td>${esc(t.pet)}</td></tr>` : ''}</tbody></table>
  </div>`).join('');
  return subHead(u, { eyebrow: 'STAY', title: `${s.name} 소개`, lead: s.lead, bg: 'scene/group.webp', crumbs: [['숙박안내', 'stay/tower/'], [s.name]] })
    + subTabs(u, tabs, `stay/${s.slug}/`)
    + `<section class="sec"><div class="wrap narrow">
  ${answer(`${s.full || s.resort + ' ' + s.name}는 어떤 객실이 있나요?`, `<strong>${s.types.map(t => `${t.caption}: ${t.rooms.map(r => `${r[1]} ${r[2]}(${r[4] === '문의' ? '투숙인원 문의' : r[4]})`).join(', ')}`).join(' / ')}</strong>입니다. 숙박 문의는 ${SITE.phone}로 연락 주세요.`)}
  ${s.info ? `<table class="tbl tbl-kv reveal"><caption class="sr">${esc(s.name)} 기본 안내</caption><tbody>${s.info.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</tbody></table>` : ''}
  ${typeTabs}${panes}
  <p class="note">${esc(s.note)}</p>
</div></section>` + ctaBand(u);
}

// ── 강습안내 ──
const lessonTabs = [['강습 요금', 'lesson/'], ['강사진 소개', 'lesson/instructors/'], ['강습 프로그램', 'lesson/program/']];
// 강습 영상: 썸네일만 먼저 보이고 누르면 유튜브(쿠키 없는 주소)를 불러온다 — 어드민 「강습 영상」에서 등록
export function lessonVideos() {
  if (!LESSON_VIDEOS.length) return '';
  return `<h2 class="h3">강습 영상</h2><div class="vgrid reveal">${LESSON_VIDEOS.map(v => `<figure class="vcard"><button type="button" class="vplay" data-yt="${esc(v.id)}" aria-label="${esc(v.title || '강습 영상')} 재생"><img src="https://i.ytimg.com/vi/${esc(v.id)}/hqdefault.jpg" alt="${esc(v.title || '뽀드득 강습 영상')}" loading="lazy" width="480" height="360"><span class="vbtn" aria-hidden="true">▶</span></button>${v.title ? `<figcaption>${esc(v.title)}</figcaption>` : ''}</figure>`).join('')}</div>`;
}
export function lessonFee(u) {
  return subHead(u, { eyebrow: 'LESSON', title: '강습 요금', lead: '1:1 개인 강습 · 2:1 소수 강습 · 스키와 보드 동일', bg: 'scene/carve.webp', crumbs: [['강습안내', 'lesson/'], ['강습 요금']] })
    + subTabs(u, lessonTabs, 'lesson/')
    + `<section class="sec"><div class="wrap narrow">
  ${answer('스키·보드 강습 요금은 얼마인가요?', `<strong>1:1 강습은 2시간 ${man(200000)}, 3시간 ${man(250000)}, 4시간 ${man(300000)}이고, 2:1 강습은 2시간 ${man(250000)}, 3시간 ${man(300000)}, 4시간 ${man(350000)}입니다.</strong> 스키와 보드 강습 비용은 같습니다.`)}
  <p class="callout reveal">${esc(LESSON_FEE.note)}</p>
  <div class="reveal">${lessonTable()}</div>
  <h2 class="h3">강습 운영 원칙</h2><ul class="check reveal">${LESSON_FEE.rules.map(r => `<li>${esc(r)}</li>`).join('')}</ul>
  ${lessonVideos()}
  <p class="center"><a class="btn btn-red btn-lg" href="${u('reserve/')}">${ICON.cal}강습 예약상담신청하기</a> <a class="btn btn-line btn-lg" href="${u('lesson/program/')}">강습 프로그램 보기</a></p>
</div></section>
<section class="sec sec-tint"><div class="wrap narrow">${faqList(FAQ.filter(f => f.pages.includes('lesson')), true)}</div></section>`;
}
export function program(u) {
  return subHead(u, { eyebrow: 'PROGRAM', title: '강습 프로그램', lead: '처음단계부터 상급단계까지 4단계로 진행합니다.', bg: 'scene/spray.webp', crumbs: [['강습안내', 'lesson/'], ['강습 프로그램']] })
    + subTabs(u, lessonTabs, 'lesson/program/')
    + `<section class="sec"><div class="wrap">
  ${answer('스키 강습은 어떤 단계로 진행되나요?', '<strong>처음단계 → 초급단계(단계 1~4) → 중급단계(단계 1~2) → 상급단계 순서로 진행합니다.</strong> 처음단계는 안전수칙과 장비 다루기, 넘어지고 일어나는 법, 푸르그 화렌(A자 정지)까지, 상급단계는 카빙 롱턴·숏턴으로 다양한 슬로프를 종합활강하는 것을 목표로 합니다.')}
  <div class="lv-list">${PROGRAM.map((lv, i) => programBlock(lv, i, i === 0)).join('')}</div>
</div></section>
<section class="sec sec-tint"><div class="wrap narrow"><h2 class="h3">자주 묻는 질문 (FAQ)</h2>${faqList(FAQ.filter(f => f.pages.includes('lesson')), true)}</div></section>` + ctaBand(u);
}
export function instructors(u) {
  return subHead(u, { eyebrow: 'INSTRUCTORS', title: '강사진 소개', lead: '공식 자격을 보유한 강사진이 수준별 맞춤 강습으로 안전하고 즐거운 스키를 도와드립니다.', bg: 'scene/duo.webp', crumbs: [['강습안내', 'lesson/'], ['강사진 소개']] })
    + subTabs(u, lessonTabs, 'lesson/instructors/')
    + `<section class="sec"><div class="wrap narrow">
  ${answer('뽀드득 강사는 어떤 자격을 가지고 있나요?', `<strong>뽀드득 소속 강사는 대한스키지도자연맹(KSIA) 강사 자격을 보유하고 있습니다.</strong> 초급부터 상급까지 수준별·목표별 맞춤 강습을 1:1 또는 2:1로 진행합니다.`)}
  <div class="inst-page reveal">${instCards(u)}</div>
  <p class="note center-note">강사별 자격증 이미지는 개인정보 보호를 위해 자격 번호를 가린 상태입니다. 강사 배정과 강습 상담은 전화로 문의해 주세요.</p>
  <p class="btn-row"><a class="btn btn-red" href="${u('reserve/')}">${ICON.cal}강습 예약상담신청하기</a><a class="btn btn-line" href="${SITE.phoneHref}">${ICON.phone}${SITE.phone}</a><a class="btn btn-line" href="${u('lesson/program/')}">강습 프로그램 보기</a></p>
</div></section>`;
}

// ── 견적문의·예약상담신청하기 (기존 게시판형 표 폼을 간결하게: 라벨 | 입력, 장비는 ± 수량, 이용자별 사이즈표) ──
export const SIZE_GUIDE = [
  ['나이', '아동용과 성인용 장비는 무게가 달라, 아동인지 성인인지 구분해 장비를 준비합니다.'],
  ['이름', '장비와 부츠에 이름표를 붙여 두어 도착하시면 신청하신 장비를 바로 찾으실 수 있습니다.'],
  ['발 사이즈', '부츠가 맞지 않을 때를 대비해 앞뒤 사이즈(예: 270이면 260·280) 여분을 같이 준비해 둡니다.'],
  ['길이', '원하시는 플레이트·데크 길이가 없으면 키에서 약 20cm 뺀 길이 전후로 세팅해 드립니다.'],
  ['바인딩', '최신형 살로몬 턴테이블 바인딩(6도 단위)입니다. 기본 12°/0°, 덕·전향은 원하시는 각도를 골라 주세요.'],
  ['스텝온', '최신형 버튼 스텝온 바인딩(3도 단위)입니다. 기본 12°/0°, 덕·전향은 원하시는 각도를 골라 주세요. 이번 시즌 새로 입고되었습니다.'],
];
export function bookForm(u, type) {
  const isQ = type === 'quote';
  const step = (kind, it) => `<div class="qty"><span class="qn">${esc(it)}</span><span class="qc"><button type="button" data-d="-1" aria-label="${esc(it)} 빼기">−</button><input type="number" data-kind="${kind}" data-item="${esc(it)}" value="0" min="0" max="30" inputmode="numeric" aria-label="${esc(it)} 수량"><button type="button" data-d="1" aria-label="${esc(it)} 더하기">+</button></span></div>`;
  const row = (th, td, o = {}) => `<div class="bk-row${o.cls ? ' ' + o.cls : ''}"><div class="bk-th">${th}${o.sub ? `<small>${o.sub}</small>` : ''}</div><div class="bk-td">${td}</div></div>`;
  const req = '<i>*</i>';
  return `<form class="bk" data-book="${type}" novalidate>
  <div class="bk-form">
  <p class="bk-req">${req} 표시는 꼭 입력해 주세요.</p>
  <div class="bk-tbl">
    <div class="bk-row bk-2">
      <div class="bk-th"><label for="${type}-name">작성자명 ${req}</label></div><div class="bk-td"><input id="${type}-name" name="name" autocomplete="name" required maxlength="30"></div>
      <div class="bk-th"><label for="${type}-phone">전화번호 ${req}</label></div><div class="bk-td"><input id="${type}-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" required placeholder="010-0000-0000" maxlength="13"></div>
    </div>
    <div class="bk-row bk-2">
      <div class="bk-th"><label for="${type}-date">이용날짜 ${req}</label></div><div class="bk-td"><input type="date" id="${type}-date" name="date" required></div>
      <div class="bk-th"><label for="${type}-people">이용 인원</label></div><div class="bk-td"><input type="number" id="${type}-people" name="people" min="1" max="99" inputmode="numeric" placeholder="예: 4"></div>
    </div>
    ${row(`<span>스키장 선택 ${req}</span>`, `<div class="bk-resort-row"><div class="bk-resort">${RESORTS.map(r => `<label class="seg-it"><input type="radio" name="resort" value="${r.id}" required><span>${r.name}</span></label>`).join('')}</div><label class="bk-visit"><span>뽀드득 렌탈샵 방문시간 ${req}</span><select name="visit" required><option value="">선택</option>${VISIT_TIMES.map(t => `<option>${t}</option>`).join('')}</select></label></div><p class="bk-note" data-grooming hidden></p>`, { sub: '선택하신 스키장에 따라 시간대가 달라집니다.' })}
    ${row(`<span>이용타임 ${req}</span>`, `<div class="bk-times" data-times>${Array.from({ length: Math.max(...RESORTS.map(r => r.times.length)) }, (_, i) => `<label class="tsel"><b>${i ? `${i + 1}타임` : '이용권'}</b><select data-tname="${i}" disabled aria-label="이용권 ${i + 1}"><option value="">스키장 먼저 선택</option></select></label>`).join('')}</div><input type="hidden" name="time">`, { sub: '이용권(타임)을 하나만 고르세요.' })}
    ${RENTAL_ITEMS.grades.map(([g, its]) => { const ski = its.filter(([k]) => k === 'ski'), board = its.filter(([k]) => k === 'board');
      const lines = ski.length > 1 && board.length ? [ski, board] : [its];   // 같은 보드 라인은 아래 줄로
      return row(g, lines.map(l => `<div class="qgrid">${l.map(([k, it]) => step(k, it)).join('')}</div>`).join(''), { cls: 'bk-grade' }); }).join('')}
    ${RENTAL_ITEMS.wear.map(([g, its]) => row(g, `<div class="qgrid">${its.map(it => step('wear', it)).join('')}</div>`, { sub: '100% 새 옷', cls: 'bk-grade' })).join('')}
    ${row('강습', `<div class="bk-lesson">
      <label><span>종목</span><select name="lesson"><option value="">선택 안 함</option><option>스키</option><option>보드</option></select></label>
      <label><span>인원</span><select name="lessonPeople" disabled><option value="">선택</option><option value="1명">1명 (1:1)</option><option value="2명">2명 (2:1)</option></select></label>
      <label><span>시간</span><select name="lessonHours" disabled><option value="">선택</option><option>2시간</option><option>3시간</option><option>4시간</option></select></label></div>`, { sub: '1:1·2:1만, 2·3·4시간' })}
    ${isQ ? '' : row(`<span>사이즈표 ${req}</span>`, `<div class="sz-box">
      <p class="sz-lead"><b>사이즈표를 보내 주셔야 예약이 완료됩니다.</b> 장비 수량을 고르면 한 분씩 입력칸이 생깁니다.</p>
      <div class="sz-why" role="note"><p class="sz-why-t"><span aria-hidden="true">!</span>나이·이름·사이즈를 꼭 받는 이유</p><ul>${SIZE_GUIDE.map(([k, v]) => `<li><b>${k}</b>${esc(v)}</li>`).join('')}</ul><p class="sz-warn">장비와 부츠는 수량이 정해져 있어, <strong>사이즈표를 늦게 주시거나 주지 않으시면 예약이 취소되는 경우가 있습니다.</strong><br>예약을 완료해 주신 분을 가장 먼저 준비합니다.</p></div>
      <div class="sz-list" data-sizes><p class="sz-empty">위에서 스키·보드 장비 수량을 고르면 이용자별 입력칸이 여기에 생깁니다.</p></div></div>`, { cls: 'bk-size' })}
    ${row(`<label for="${type}-memo">단체이용 및 문의사항</label>`, `<textarea id="${type}-memo" name="memo" rows="3" maxlength="1000" placeholder="예: 회사 단체 20명, 헬멧·고글 필요, 도착 예정 시간 등"></textarea>`)}
  </div>
  <details class="agree-box"><summary>개인정보 수집 및 이용에 대한 안내 ${ICON.chev}</summary><p>${esc(PRIVACY.short)}</p><dl>${PRIVACY.items.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl></details>
  <label class="agree"><input type="checkbox" name="agree" required><span>개인정보 수집 및 이용에 동의합니다. ${req}</span></label>
  <input type="text" name="company" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
  <p class="bk-submit"><button type="submit" class="btn btn-red">${isQ ? '견적 요청하기' : '예약 접수하기'}</button></p>
  </div>
  <div class="bdone" hidden tabindex="-1">
    <h2 class="h3" data-done-title>접수 내용을 확인해 주세요</h2>
    <p data-done-lead></p>
    <pre class="summary" data-summary></pre>
    <div class="done-btns"><a class="btn btn-red" data-sms href="#">${ICON.sms}문자로 보내기</a><button type="button" class="btn btn-line" data-copy-summary>${ICON.copy}내용 복사</button><a class="btn btn-line" href="${SITE.phoneHref}">${ICON.phone}전화하기</a></div>
    <button type="button" class="link-more" data-restart>처음부터 다시 작성 ${ICON.arrow}</button>
  </div>
</form>`;
}
export function book(u, type) {
  const isQ = type === 'quote';
  return subHead(u, { eyebrow: isQ ? 'ESTIMATE' : 'RESERVATION', title: isQ ? '견적문의' : '예약상담신청하기', lead: isQ ? '이용 날짜와 스키장, 필요한 장비·강습을 알려 주시면 견적을 안내드립니다.' : '날짜·스키장·장비 수량과 이용자별 사이즈표를 한 번에 접수합니다.', bg: isQ ? 'scene/group.webp' : 'scene/lineup.webp', crumbs: [[isQ ? '견적문의' : '예약상담신청하기']] })
    + subTabs(u, [['예약상담신청하기', 'reserve/'], ['견적문의', 'quote/']], isQ ? 'quote/' : 'reserve/')
    + `<section class="sec"><div class="wrap book-grid">
  <div>${bookForm(u, type)}</div>
  <aside class="book-aside">
    <div class="aside-card" id="check"><h2 class="h4">${isQ ? '견적확인' : '예약확인'}</h2><p>접수하신 ${isQ ? '견적' : '예약'}은 남겨 주신 연락처로 <b>문자 또는 전화</b>로 확인해 드립니다.</p>${SITE.api != null ? `<form class="check-form" data-check novalidate><label><span>이름</span><input name="name" autocomplete="name" required maxlength="20"></label><label><span>연락처</span><input name="phone" inputmode="tel" autocomplete="tel" required maxlength="13" placeholder="010-0000-0000"></label><button class="btn btn-red btn-sm" type="submit">접수 내역 확인</button><div class="check-out" aria-live="polite"></div></form>` : ''}<p><a class="btn btn-line btn-sm" href="${SITE.phoneHref}">${ICON.phone}${SITE.phone}</a></p></div>
    <div class="aside-card"><h2 class="h4">전화로 바로 예약</h2><p class="big-tel"><a href="${SITE.phoneHref}">${SITE.phone}</a></p><p>리프트권 특별할인가(용평 <b>${esc(liftPctText(LIFT_Y))}</b>${LIFT_A && !LIFT_A.pending ? `, 알펜시아 대인·소인 균일 <b>${esc(liftPctText(LIFT_A))}</b>` : ''})는 <b>이용 1일 전까지 예약</b> 시 적용됩니다.</p></div>
    <div class="aside-card"><h2 class="h4">스키장별 정설시간</h2><ul>${RESORTS.map(r => `<li><b>${r.short}</b> ${r.grooming} (${r.groomingNote})</li>`).join('')}</ul></div>
    <div class="aside-card"><h2 class="h4">개인정보 안내</h2><p>${esc(PRIVACY.short)}</p></div>
  </aside>
</div></section>
<section class="sec sec-tint"><div class="wrap narrow"><h2 class="h3">이용타임 안내</h2>${timeTable()}${faqList(FAQ.filter(f => f.pages.includes('reserve')), false)}</div></section>`;
}

export function privacy(u) {
  return subHead(u, { eyebrow: 'PRIVACY', title: '개인정보처리방침', bg: 'scene/group.webp', crumbs: [['개인정보처리방침']] })
    + `<section class="sec"><div class="wrap narrow prose">
  <p>${SITE.name}(${esc(SITE.operator)})은 견적·예약 상담에 필요한 최소한의 정보만 수집하며, 관계법령에 따라 다음과 같이 안내합니다.</p>
  <p>${esc(PRIVACY.short)}</p>
  <table class="tbl tbl-kv"><caption class="sr">개인정보 수집 및 이용</caption><tbody>${PRIVACY.items.map(([k, v]) => `<tr><th scope="row">${k}</th><td>${esc(v)}</td></tr>`).join('')}<tr><th scope="row">동의 거부 권리</th><td>개인정보 수집에 동의하지 않을 수 있으며, 이 경우 홈페이지 접수 대신 전화로 상담받을 수 있습니다.</td></tr><tr><th scope="row">제3자 제공</th><td>수집한 정보는 상담과 예약 진행 외의 목적으로 이용하거나 제3자에게 제공하지 않습니다.</td></tr></tbody></table>
  <h2 class="h3" id="email">이메일무단수집거부</h2>
  <p>본 웹사이트에 게시된 이메일 주소가 전자우편 수집 프로그램이나 그 밖의 기술적 장치를 이용하여 무단으로 수집되는 것을 거부하며 이를 위반시 정보통신망법에 의해 형사처벌됨을 유념하시기 바랍니다.</p>
  <p class="note">시행일: ${kdate(SITE.asof)}</p>
</div></section>`;
}
export function notFound(u) {
  return `<section class="sec nf"><div class="wrap narrow center"><p class="eyebrow">404</p><h1 class="h2">페이지를 찾을 수 없습니다</h1><p>주소가 바뀌었거나 없는 페이지입니다.</p><p><a class="btn btn-red" href="${u('')}">홈으로</a> <a class="btn btn-line" href="${u('reserve/')}">예약상담신청하기</a></p></div></section>`;
}

// ── 블로그 ──
const coverOf = p => p.image || BLOG.covers[[...p.slug].reduce((a, c) => a + c.charCodeAt(0), 0) % BLOG.covers.length];
export const postCard = (u, p, cls = '', hl = 'h3') => `<article class="pcard reveal ${cls}"><a href="${u('blog/' + p.slug + '/')}">
  <div class="pcard-img">${img(u, 'assets/img/' + coverOf(p), '', { sizes: '(max-width: 760px) 100vw, 33vw' })}<span class="pcard-cover">${esc(p.cover || p.title)}</span></div>
  <div class="pcard-b"><span class="chip">${esc(p.category)}</span><${hl}>${esc(p.title)}</${hl}><p>${esc(p.description)}</p><time datetime="${p.date}">${kdate(p.date)}</time></div></a></article>`;
export function homeBlog(u, posts) {
  if (!posts.length) return '';
  return `<section class="sec sec-blog"><div class="wrap">
  <div class="sec-hd reveal"><p class="eyebrow">SKI GUIDE</p><h2 class="h2">뽀드득 블로그</h2><p>${esc(BLOG.lead)}</p></div>
  <div class="pgrid">${posts.slice(0, 3).map(p => postCard(u, p)).join('')}</div>
  <p class="center"><a class="btn btn-line" href="${u('blog/')}">블로그 전체 보기</a></p></div></section>`;
}
export function blogIndex(u, posts) {
  const cats = BLOG.categories.filter(c => posts.some(p => p.category === c));
  return subHead(u, { eyebrow: 'BLOG', title: BLOG.name, lead: BLOG.lead, bg: 'scene/lineup.webp', crumbs: [['뽀드득 안내', 'about/'], ['블로그']] })
  + `<section class="sec"><div class="wrap">
  ${posts.length ? `${cats.length > 1 ? tabsBar('blog', [['all', '전체'], ...cats.map(c => [c, c])]) : ''}
  <div class="pgrid" data-filter-grid="blog">${posts.map(p => postCard(u, p, 'gi', 'h2').replace('<article class="pcard', `<article data-cat="${esc(p.category)}" class="pcard`)).join('')}</div>` : '<div class="empty-card"><h2 class="h3">첫 글을 준비하고 있습니다</h2></div>'}
  </div></section>` + ctaBand(u);
}
/* 글 중간 예약 안내: 소제목 4개 이상이면 세 번째, 아니면 두 번째 소제목 앞(첫 소제목은 '한눈에 보기') — 클릭은 방문 집계 post_cta */
const MID_CTA = {
  '스키 강습': ['강습 일정이 정해졌다면', '날짜와 인원, 실력만 알려 주시면 맞는 강사와 시간을 안내해 드립니다. 장비 렌탈과 리프트권도 함께 맡기실 수 있습니다.', 'lesson/', '강습 요금 보기'],
  '리프트권·요금': ['리프트권과 장비를 한 번에', '하루 전까지 예약하시면 리프트권 할인가로 렌탈과 함께 준비해 드립니다. 날짜와 스키장만 알려 주세요.', 'rates/lift/', '리프트권 할인 보기'],
  '숙박·여행': ['여행 날짜가 정해졌다면', '도착 시간과 스키장, 인원만 알려 주시면 장비·리프트권·강습을 한 번에 견적 내 드립니다.', 'rates/rental/', '렌탈 요금 보기'],
};
const MID_DEF = ['장비 예약은 하루 전까지', '날짜와 스키장, 필요한 장비만 알려 주시면 예약가로 준비해 두고 견적을 안내해 드립니다.', 'rates/rental/', '렌탈 요금 보기'];
function postMidCta(u, p) {
  const [t, d, path, label] = MID_CTA[p.category] || MID_DEF;
  const box = `<aside class="post-midcta" aria-label="예약 안내"><p><strong>${t}</strong> ${d}</p><p class="btns"><a class="btn btn-red btn-sm" href="${u('reserve/')}" data-cta="post_mid">${ICON.cal}예약상담신청하기</a><a class="btn btn-line btn-sm" href="${SITE.phoneHref}" data-cta="post_mid">${ICON.phone}${SITE.phone}</a><a class="btn btn-line btn-sm" href="${u(path)}" data-cta="post_mid">${label}</a></p></aside>`;
  const n = p.toc.length >= 4 ? 3 : 2;
  let i = 0;
  return p.html.replace(/<h2 id="h-/g, m => (++i === n ? box + m : m));
}
export function blogPost(u, p, related) {
  return `<article class="post-wrap">` + subHead(u, { eyebrow: p.category, title: p.title, lead: p.description, bg: coverOf(p), crumbs: [['블로그', 'blog/'], [p.title]] }).replace(/<h1/, '<h1 itemprop="headline"')
  + `<div class="wrap post-grid"><div class="post-main">
    <p class="post-meta"><time datetime="${p.date}">${kdate(p.date)}</time> · ${esc(p.author || BLOG.author)} · ${p.minutes}분 읽기</p>
    ${p.toc.length > 2 ? `<nav class="toc" aria-label="목차"><b>목차</b><ol>${p.toc.map(t => `<li><a href="#${t.id}">${esc(t.t)}</a></li>`).join('')}</ol></nav>` : ''}
    <div class="prose">${postMidCta(u, p)}</div>
    ${p.faq.length ? `<section class="post-faq"><h2 class="h3">자주 묻는 질문</h2>${faqList(p.faq, true)}</section>` : ''}
    ${(p.tags || []).length ? `<p class="post-tags">${p.tags.map(t => `<span>#${esc(t)}</span>`).join('')}</p>` : ''}
  </div><aside class="post-aside"><div class="aside-card"><h2 class="h4">예약·문의</h2><p>날짜와 스키장, 필요한 장비만 알려 주시면 견적을 안내해 드립니다.</p><p class="btn-row"><a class="btn btn-red btn-sm" href="${u('reserve/')}">${ICON.cal}예약상담신청하기</a><a class="btn btn-line btn-sm" href="${SITE.phoneHref}">${ICON.phone}${SITE.phone}</a></p></div>
    <div class="aside-card"><h2 class="h4">요금 바로 보기</h2><ul class="aside-links"><li><a href="${u('rates/rental/')}">렌탈 요금</a></li><li><a href="${u('rates/lift/')}">리프트권 할인</a></li><li><a href="${u('lesson/')}">강습 요금</a></li></ul></div></aside></div></article>
  ${related.length ? `<section class="sec sec-tint"><div class="wrap"><h2 class="h3" style="margin-bottom:20px">함께 읽으면 좋은 글</h2><div class="pgrid">${related.map(r => postCard(u, r)).join('')}</div></div></section>` : ''}` + ctaBand(u);
}
