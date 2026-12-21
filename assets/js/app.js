/* 뽀드득 — 헤더·드로어·히어로 영상·탭·라이트박스(바텀시트)·슬라이더·토스트·스켈레톤·스크롤 등장·지도·3단계 접수 폼 */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CFG = window.PPD || {};

  /* 토스트 */
  const toastEl = $('#toast'); let toastT;
  const toast = msg => { if (!toastEl) return; toastEl.textContent = msg; toastEl.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('is-on'), 2400); };
  const copy = async (text, msg = '복사했습니다') => {
    try { await navigator.clipboard.writeText(text); toast(msg); }
    catch { const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); toast(msg); } catch { toast('복사하지 못했습니다'); } t.remove(); }
  };
  $$('[data-copy]').forEach(b => b.addEventListener('click', () => copy(b.dataset.copy, '주소를 복사했습니다')));

  /* 헤더: 맨 위에서는 투명, 내리면 흰 바탕 */
  const hd = $('#hd');
  const hasCover = !!$('.hero, .sub-hd');
  const onScroll = () => hd && hd.classList.toggle('is-solid', !hasCover || scrollY > 24);
  onScroll(); addEventListener('scroll', onScroll, { passive: true });

  /* 전체 드롭다운(메가 메뉴): 메뉴에 마우스를 올리거나 키보드로 들어오면 모든 하위 메뉴가 한 번에 펼쳐진다 */
  const gnb = $('.gnb'), megaBg = $('.mega-bg');
  if (gnb && hd) {
    let t;
    const open = () => { clearTimeout(t); const h = Math.max(...$$('.gnb-sub', gnb).map(x => x.scrollHeight)); megaBg.style.height = h + 'px'; hd.classList.add('is-mega'); };
    const close = () => { t = setTimeout(() => hd.classList.remove('is-mega'), 120); };
    gnb.addEventListener('mouseenter', open); gnb.addEventListener('focusin', open);
    hd.addEventListener('mouseleave', close);
    gnb.addEventListener('focusout', e => { if (!gnb.contains(e.relatedTarget)) close(); });
    megaBg.addEventListener('mouseenter', () => clearTimeout(t));
  }
  // 기존에도 '준비중'이던 메뉴(알펜시아 콘도·네이버 예약)
  document.addEventListener('click', e => { const a = e.target.closest('[data-soon]'); if (!a) return; e.preventDefault(); toast('준비 중입니다. 전화로 문의해 주세요.'); });

  /* 드로어(전체 메뉴) */
  let lastFocus;
  // 열기·닫기는 프레임 타이밍에 기대지 않는다(강제 리플로 후 클래스) — 빠르게 열고 닫아도 순서가 꼬이지 않게 닫힘 타이머를 취소
  const openLayer = el => { clearTimeout(el._t); lastFocus = document.activeElement; el.hidden = false; void el.offsetWidth; el.classList.add('is-open'); document.documentElement.style.overflow = 'hidden'; const f = el.querySelector('button, a, [tabindex]'); f && setTimeout(() => f.focus(), 60); };
  const closeLayer = el => { el.classList.remove('is-open'); document.documentElement.style.overflow = ''; clearTimeout(el._t); el._t = setTimeout(() => { el.hidden = true; }, 320); lastFocus && lastFocus.focus && lastFocus.focus(); };
  const drawer = $('#drawer-menu'), quick = $('#drawer-quick');
  $$('[data-drawer-open]').forEach(b => b.addEventListener('click', () => { const d = $('#drawer-' + b.dataset.drawerOpen); d && openLayer(d); }));
  $$('.drawer').forEach(d => $$('[data-drawer-close]', d).forEach(b => b.addEventListener('click', () => closeLayer(d))));
  drawer && $$('a', drawer).forEach(a => a.addEventListener('click', () => closeLayer(drawer)));

  /* 스켈레톤: 사진이 다 받아지면 반짝임을 끈다 */
  $$('.ph img').forEach(img => { const done = () => img.closest('.ph').classList.add('is-loaded'); img.complete && img.naturalWidth ? done() : (img.addEventListener('load', done), img.addEventListener('error', done)); });

  /* 화면에 들어오면 실행 — IntersectionObserver + 스크롤 위치 점검(일부 인앱 브라우저는 IO 콜백이 오지 않아 내용이 안 보일 수 있음) */
  const watchers = [];
  const inView = (el, margin = 0) => { const r = el.getBoundingClientRect(); return r.top < innerHeight + margin && r.bottom > -margin && (r.width || r.height); };
  const onEnter = (el, fn, margin = 0) => {
    let done = false; const run = () => { if (done) return; done = true; fn(); };
    if ('IntersectionObserver' in window) { const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); run(); } }, { rootMargin: `${margin}px 0px ${margin ? margin : -40}px 0px` }); io.observe(el); }
    watchers.push(() => { if (!done && inView(el, margin)) run(); return done; });
  };
  let lastCheck = 0;
  const check = () => { const now = Date.now(); if (now - lastCheck < 120) return; lastCheck = now; for (let i = watchers.length - 1; i >= 0; i--) if (watchers[i]()) watchers.splice(i, 1); };
  addEventListener('scroll', check, { passive: true }); addEventListener('resize', check); addEventListener('load', () => setTimeout(check, 300));
  if (reduce) $$('.reveal').forEach(el => el.classList.add('is-in'));
  else $$('.reveal').forEach(el => onEnter(el, () => el.classList.add('is-in')));
  setTimeout(check, 600);

  /* 히어로 영상: 화면 크기별 파일, 문구 없이 바로 재생 */
  const hero = $('[data-hero]');
  if (hero && $('video.hero-v', hero)) {   // 첫 화면이 사진(어드민 설정)이면 영상 처리 없음
    const v = $('.hero-v', hero);
    // 영상 파일은 HTML <source>(휴대폰 hero-m / PC hero-1920)에 있어 페이지를 읽는 즉시 받기 시작하고 autoplay 로 바로 재생.
    // 포스터 = 영상 첫 프레임이라 영상으로 넘어갈 때 화면이 튀지 않는다.
    const mobile = matchMedia('(max-width: 760px)').matches;
    const slow = navigator.connection && /(^|-)3g|2g/.test(navigator.connection.effectiveType || '');
    if (!mobile && slow && v.dataset.srcSlow) { v.src = v.dataset.srcSlow; v.load(); }  // 느린 회선만 1280
    const soundBtn = $('[data-hero-sound]', hero), replayBtn = $('[data-hero-replay]', hero);
    const icons = { on: soundBtn.innerHTML, off: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4M14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6"/></svg>' };
    // 소리 켠 채 시작(업체 요청 2026-11-20). 브라우저가 소리 있는 자동재생을 막으면 소리 없이 재생하고,
    // 방문자가 화면을 처음 누르거나 키를 누를 때 소리를 켠다. 음소거 버튼을 누른 뒤에는 다시 켜지 않는다.
    let userMuted = false;
    const syncBtn = () => { soundBtn.setAttribute('aria-pressed', String(!v.muted)); soundBtn.setAttribute('aria-label', v.muted ? '소리 켜기' : '소리 끄기'); soundBtn.innerHTML = v.muted ? icons.on : icons.off; };
    const unmuteOnGesture = e => { if (e && soundBtn.contains(e.target)) return; off(); if (userMuted || reduce) return; v.muted = false; const p = v.play(); p && p.catch(() => { v.muted = true; }); syncBtn(); };
    const off = () => ['pointerdown', 'keydown', 'touchend'].forEach(t => removeEventListener(t, unmuteOnGesture, true));
    const start = () => {
      v.muted = false;
      const p = v.play();
      if (!p) { syncBtn(); return; }
      p.then(syncBtn).catch(() => { v.muted = true; syncBtn(); const q = v.play(); q && q.catch(() => {}); ['pointerdown', 'keydown', 'touchend'].forEach(t => addEventListener(t, unmuteOnGesture, { capture: true, passive: true })); });
    };
    if (reduce) v.pause(); else start();
    // 끝 4.4초(흰 화면 + 로고): 흰 바탕 위에서 메뉴 글자가 보이게 헤더를 어두운 글자로
    v.addEventListener('timeupdate', () => { if (!v.duration) return; const end = v.currentTime > v.duration - 4.4; hero.classList.toggle('is-end', end); hd && hd.classList.toggle('on-light', end); });
    soundBtn.addEventListener('click', () => {
      off(); v.muted = !v.muted; userMuted = v.muted; syncBtn(); if (!v.muted) v.play(); toast(v.muted ? '소리를 껐습니다' : '소리를 켰습니다');
    });
    replayBtn.addEventListener('click', () => { v.currentTime = 0; v.play(); hero.classList.remove('is-end'); });
    // 무한 반복: loop 속성 + 끝나면 처음으로(일부 브라우저 대비) + 탭으로 돌아오면 다시 재생
    v.addEventListener('ended', () => { v.currentTime = 0; v.play().catch(() => {}); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden && !reduce && v.paused) v.play().catch(() => {}); });
  }

  /* 탭: 같은 부모 안의 .tab-pane 을 바꾸거나, data-filter-grid 사진을 거른다 */
  $$('[data-tabs]').forEach(bar => {
    const id = bar.dataset.tabs, tabs = $$('[role=tab]', bar);
    const grid = $(`[data-filter-grid="${id}"]`);
    const panes = grid ? [] : $$(':scope > .tab-pane', bar.parentElement);
    const select = (i, focus) => {
      tabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; });
      if (grid) {
        const key = tabs[i].dataset.tab; let n = 0;
        $$('.gi', grid).forEach(g => { const show = key === 'all' || g.dataset.cat === key; g.hidden = !show; if (show) { n++; g.classList.add('is-in'); } });
        const empty = $('.gal-empty', grid); if (empty) empty.hidden = n > 0;
      } else panes.forEach((p, k) => { p.hidden = k !== i; });
      focus && tabs[i].focus();
      tabs[i].scrollIntoView({ block: 'nearest', inline: 'nearest' });
    };
    tabs.forEach((t, i) => { t.addEventListener('click', () => select(i)); t.addEventListener('keydown', e => { if (e.key === 'ArrowRight') select((i + 1) % tabs.length, true); if (e.key === 'ArrowLeft') select((i - 1 + tabs.length) % tabs.length, true); }); });
    if (grid && location.hash) { const want = decodeURIComponent(location.hash.slice(1)); const k = tabs.findIndex(t => t.dataset.tab === want); if (k > -1) select(k); }
    addEventListener('hashchange', () => { if (!grid) return; const k = tabs.findIndex(t => t.dataset.tab === decodeURIComponent(location.hash.slice(1))); if (k > -1) select(k); });
  });

  /* 라이트박스(휴대폰은 아래에서 올라오는 시트) */
  const modal = $('#lightbox');
  if (modal) {
    const im = $('.lb-img img', modal), cap = $('figcaption', modal), box = $('.lb-img', modal);
    let list = [], idx = 0;
    const show = i => { idx = (i + list.length) % list.length; const b = list[idx]; box.classList.remove('is-loaded'); im.onload = () => box.classList.add('is-loaded'); im.src = b.dataset.lb; im.alt = b.dataset.lbCap || ''; cap.textContent = `${b.dataset.lbCap || ''}${list.length > 1 ? `  (${idx + 1}/${list.length})` : ''}`; $$('.lb-nav', modal).forEach(n => { n.hidden = list.length < 2; }); };
    document.addEventListener('click', e => { const b = e.target.closest('[data-lb]'); if (!b) return; e.preventDefault(); list = $$(`[data-lb-group="${b.dataset.lbGroup}"]`).filter(x => !x.closest('[hidden]')); show(list.indexOf(b)); openLayer(modal); });
    $$('[data-modal-close]', modal).forEach(b => b.addEventListener('click', () => closeLayer(modal)));
    $('.lb-prev', modal).addEventListener('click', () => show(idx - 1)); $('.lb-next', modal).addEventListener('click', () => show(idx + 1));
    let sx = 0; box.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1)); });
    document.addEventListener('keydown', e => { if (modal.hidden) return; if (e.key === 'ArrowRight') show(idx + 1); if (e.key === 'ArrowLeft') show(idx - 1); });
  }
  document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; [modal, drawer, quick].forEach(l => l && !l.hidden && closeLayer(l)); });

  /* 요금 카드 링크(#gear·#wear·#safety): PC 표 행 또는 휴대폰 제목 중 보이는 쪽으로 이동 */
  const jump = () => { const k = decodeURIComponent(location.hash.slice(1)); if (!k) return; const t = $$(`[data-anchor="${k}"]`).find(e => e.offsetParent); if (t) setTimeout(() => window.scrollTo({ top: t.getBoundingClientRect().top + scrollY - 140, behavior: 'auto' }), 60); };
  addEventListener('load', jump); addEventListener('hashchange', jump);

  /* 객실 사진 슬라이더 */
  $$('[data-slider]').forEach(sl => {
    const track = $('.slides', sl), cnt = $('.sl-count span', sl);
    const step = d => track.scrollBy({ left: d * track.clientWidth, behavior: reduce ? 'auto' : 'smooth' });
    $('.sl-prev', sl).addEventListener('click', () => step(-1)); $('.sl-next', sl).addEventListener('click', () => step(1));
    track.addEventListener('scroll', () => { cnt.textContent = Math.round(track.scrollLeft / track.clientWidth) + 1; }, { passive: true });
  });

  /* 카카오 지도(기존 사이트 '지도 퍼가기'): 화면에 보일 때만 불러온다. 로더가 document.write 를 써서 잠시 가로채 스크립트로 바꿔 넣는다 */
  const map = $('[data-roughmap]');
  if (map) {
    onEnter(map, () => {
      const render = () => { try { new window.daum.roughmap.Lander({ timestamp: map.dataset.roughmap, key: map.dataset.roughmapKey, mapWidth: String(Math.round(map.clientWidth)), mapHeight: String(innerWidth <= 760 ? Math.min(+(map.dataset.mapH || 420), 340) : +(map.dataset.mapH || 420)) }).render(); map.classList.add('is-loaded'); } catch { $('.map-ph span', map).textContent = '지도를 불러오지 못했습니다. 아래 지도 버튼을 이용해 주세요.'; } };
      const dw = document.write.bind(document);
      document.write = html => { const m = /src="([^"]+)"/.exec(html); if (!m) return dw(html); const s = document.createElement('script'); s.src = m[1]; s.charset = 'UTF-8'; s.onload = () => { document.write = dw; render(); }; document.head.appendChild(s); };
      const l = document.createElement('script'); l.src = 'https://ssl.daumcdn.net/dmaps/map_js_init/roughmapLoader.js'; l.charset = 'UTF-8'; l.onerror = () => { document.write = dw; $('.map-ph span', map).textContent = '지도를 불러오지 못했습니다.'; }; document.head.appendChild(l);
    }, 200);
  }

  /* 바로 문의·접수(오른쪽 떠 있는 버튼 / 모바일 하단 바) */
  const qf = $('form[data-quick]');
  if (qf) {
    const qd = $('.quick-done', quick), qtel = qf.elements.phone;
    qtel.addEventListener('input', () => { const d = qtel.value.replace(/\D/g, '').slice(0, 11); qtel.value = d.length < 4 ? d : d.length < 8 ? `${d.slice(0, 3)}-${d.slice(3)}` : `${d.slice(0, 3)}-${d.slice(3, d.length - 4)}-${d.slice(-4)}`; });
    qf.elements.date.min = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    qf.addEventListener('input', e => e.target.classList && e.target.classList.remove('is-invalid'));
    const show = (text, sent) => {
      qf.hidden = true; qd.hidden = false; $('[data-summary]', qd).textContent = text;
      $('[data-done-title]', qd).textContent = sent ? '문의가 접수되었습니다' : '접수 내용을 확인해 주세요';
      $('[data-done-lead]', qd).textContent = sent ? '확인 후 남겨 주신 연락처로 바로 연락드립니다.' : `아래 버튼으로 문자를 보내 주시면 확인 후 연락드립니다. 문자가 어려우면 ${CFG.phone}로 전화 주세요.`;
      const sms = $('[data-sms]', qd); sms.hidden = sent || !CFG.sms;
      sms.href = `sms:${(CFG.sms || '').replace(/-/g, '')}${/iPhone|iPad|iPod/.test(navigator.userAgent) ? '&' : '?'}body=${encodeURIComponent(text)}`;
      qd.focus();
    };
    $('[data-copy-summary]', qd).addEventListener('click', () => copy($('[data-summary]', qd).textContent, '접수 내용을 복사했습니다'));
    $('[data-quick-reset]', qd).addEventListener('click', () => { qf.reset(); qf.hidden = false; qd.hidden = true; qf.elements.name.focus(); });
    qf.addEventListener('submit', async e => {
      e.preventDefault();
      if (qf.elements.company.value) return;
      if (!qf.elements.name.value.trim()) { qf.elements.name.classList.add('is-invalid'); return toast('이름을 입력해 주세요'); }
      if (!/^0\d{1,2}-?\d{3,4}-?\d{4}$/.test(qtel.value)) { qtel.classList.add('is-invalid'); return toast('연락처를 확인해 주세요'); }
      if (!qf.elements.agree.checked) return toast('개인정보 수집 및 이용에 동의해 주세요');
      const topics = $$('[name=topic]:checked', qf).map(x => x.value);
      const L = ['[뽀드득 바로 문의]', `이름: ${qf.elements.name.value.trim()}`, `연락처: ${qtel.value}`];
      if (qf.elements.date.value) L.push(`이용날짜: ${qf.elements.date.value}`);
      L.push(`스키장: ${qf.elements.resort.value}`);
      if (topics.length) L.push(`문의 항목: ${topics.join(', ')}`);
      if (qf.elements.memo.value.trim()) L.push(`내용: ${qf.elements.memo.value.trim()}`);
      L.push(`보낸 페이지: ${document.title.split('|')[0].trim()}`);
      const text = L.join('\n');
      if (!CFG.endpoint) return show(text, false);
      const btn = qf.querySelector('[type=submit]'); btn.disabled = true; btn.textContent = '접수 중…';
      try {
        const body = Object.fromEntries(new FormData(qf)); body.type = 'quick'; body.topic = topics; body.summary = text; body.page = location.href;
        const r = await fetch(CFG.endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) });
        if (!r.ok) throw new Error(r.status);
        show(text, true);
      } catch { toast('접수 서버에 연결하지 못했습니다. 문자나 전화로 보내 주세요.'); show(text, false); }
      finally { btn.disabled = false; btn.textContent = '문의 접수하기'; }
    });
  }

  /* 방문 집계(접수 서버가 있을 때만): 쿠키·개인정보 없이 페이지·유입 경로 숫자만 — 어드민 '접속 통계' */
  const API = CFG.api;
  const beacon = data => { if (API == null) return; try { const b = JSON.stringify(data); if (!(navigator.sendBeacon && navigator.sendBeacon(API + '/api/t', new Blob([b], { type: 'text/plain' })))) fetch(API + '/api/t', { method: 'POST', body: b, keepalive: true, headers: { 'Content-Type': 'text/plain' } }).catch(() => {}); } catch { /* 무시 */ } };
  if (API != null && !/[?&]nostat/.test(location.search)) {
    const qs = new URLSearchParams(location.search);
    beacon({ e: 'pv', p: location.pathname, r: document.referrer, u: qs.get('utm_source') || '' });
  }
  document.addEventListener('click', e => {
    const c = e.target.closest('[data-cta]');
    if (c) { beacon({ e: 'post_cta' }); if (window.gtag) gtag('event', 'cta_click', { cta: c.dataset.cta }); }
    const a = e.target.closest('a[href^="tel:"], a[href^="sms:"], [data-drawer-open="quick"], a[href*="map.kakao"], a[href*="map.naver"]'); if (!a) return;
    const h = a.getAttribute('href') || '';
    beacon({ e: h.startsWith('tel:') ? 'call_click' : h.startsWith('sms:') ? 'sms_click' : /map\./.test(h) ? 'map_click' : 'quick_open' });
  });

  /* 팝업(어드민 '팝업 관리'): 기간 안에서만, '오늘 하루 보지 않기'는 이 브라우저에만 저장 */
  const pop = $('#site-pop');
  if (pop) {
    const today = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    const key = 'ppd-pop-' + pop.dataset.pop;
    let hide = false; try { hide = localStorage.getItem(key) === today; } catch { /* 저장소 막힘 */ }
    const inRange = (!pop.dataset.from || pop.dataset.from <= today) && (!pop.dataset.to || today <= pop.dataset.to);
    if (inRange && !hide) setTimeout(() => { pop.hidden = false; requestAnimationFrame(() => pop.classList.add('is-on')); }, 900);
    const close = () => { pop.classList.remove('is-on'); setTimeout(() => { pop.hidden = true; }, 250); };
    $('[data-pop-close]', pop).addEventListener('click', close);
    $('[data-pop-today]', pop).addEventListener('click', () => { try { localStorage.setItem(key, today); } catch { /* 무시 */ } close(); });
  }

  /* 예약·견적 확인: 이름 + 연락처가 모두 맞는 접수만 날짜·상태를 보여 준다 */
  $$('form[data-check]').forEach(f => {
    const out = $('.check-out', f), tel = f.elements.phone;
    tel.addEventListener('input', () => { const d = tel.value.replace(/\D/g, '').slice(0, 11); tel.value = d.length < 4 ? d : d.length < 8 ? `${d.slice(0, 3)}-${d.slice(3)}` : `${d.slice(0, 3)}-${d.slice(3, d.length - 4)}-${d.slice(-4)}`; });
    f.addEventListener('submit', async e => {
      e.preventDefault();
      if (!f.elements.name.value.trim() || !/^0\d{1,2}-?\d{3,4}-?\d{4}$/.test(tel.value)) return toast('이름과 연락처를 확인해 주세요');
      const btn = f.querySelector('[type=submit]'); btn.disabled = true; out.textContent = '확인 중…';
      try {
        const r = await fetch(API + '/api/lead/check', { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ name: f.elements.name.value.trim(), phone: tel.value }) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.error || '확인하지 못했습니다');
        out.innerHTML = j.items.length ? `<ul>${j.items.map(it => `<li><b>${it.type}</b> ${it.useDate ? it.useDate + ' 이용 · ' : ''}${it.created} 접수 <span class="st st-${it.status}">${it.statusName}</span></li>`).join('')}</ul>` : '<p>일치하는 접수 내역이 없습니다. 접수하신 이름·연락처를 다시 확인해 주세요.</p>';
      } catch (err) { out.textContent = err.message || '확인하지 못했습니다. 전화로 문의해 주세요.'; }
      finally { btn.disabled = false; }
    });
  });

  /* 견적·예약 접수(표 형식 한 장: 장비 ± 수량 → 이용자별 사이즈표) */
  $$('form[data-book]').forEach(form => {
    const type = form.dataset.book, label = type === 'quote' ? '견적문의' : '예약', isR = type === 'reserve';
    const main = $('.bk-form', form), done = $('.bdone', form);
    const RES = CFG.resorts || {}; // src/data.mjs RESORTS 에서 옴(스키장별 타임·정설시간)
    const E = form.elements, date = E.date, tel = E.phone;
    date.min = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
    const ghint = $('[data-grooming]', form), tsel = $$('[data-tname]', form), szBox = $('[data-sizes]', form);
    const ANG = [30, 24, 18, 12, 6, 0, -6, -12, -18, -24, -30];   // 살로몬 턴테이블 6도 단위
    const ANG3 = Array.from({ length: 21 }, (_, i) => 30 - i * 3);   // 버튼 스텝온 3도 단위
    const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    // 수량(± 버튼)
    const qtys = $$('input[data-kind]', form);
    const clamp = el => { el.value = Math.max(0, Math.min(30, parseInt(el.value, 10) || 0)); el.closest('.qty').classList.toggle('on', +el.value > 0); };
    form.addEventListener('click', e => {
      const b = e.target.closest('[data-d]'); if (!b) return;
      const el = b.parentElement.querySelector('input'); el.value = (+el.value || 0) + +b.dataset.d; clamp(el); sizes();
    });
    qtys.forEach(el => el.addEventListener('input', () => { clamp(el); sizes(); }));
    const picked = kind => qtys.filter(el => el.dataset.kind === kind && +el.value > 0).map(el => [el.dataset.item, +el.value]);
    // 이용자별 사이즈표: 스키·보드 1대마다 한 줄(입력한 값은 다시 그려도 유지)
    const keep = {};
    const save = () => szBox && $$('.sz', szBox).forEach(r => { keep[r.dataset.key] = Object.fromEntries($$('[data-f]', r).map(x => [x.dataset.f, x.value])); });
    const EMPTY = '<p class="sz-empty">위에서 스키·보드 장비 수량을 고르면 이용자별 입력칸이 여기에 생깁니다.</p>';
    function sizes() {
      if (!szBox) return;   // 견적문의에는 사이즈표가 없음
      save();
      const units = [...picked('ski').map(([n, c]) => ['ski', n, c]), ...picked('board').map(([n, c]) => ['board', n, c])]
        .flatMap(([k, n, c]) => Array.from({ length: c }, (_, i) => [k, n, i + 1, c]));
      if (!units.length) { szBox.innerHTML = EMPTY; return; }
      const opt = (list, v, fmt = x => x) => list.map(x => `<option value="${x}"${String(x) === String(v) ? ' selected' : ''}>${fmt(x)}</option>`).join('');
      const deg = x => (x > 0 ? '+' : '') + x + '°';
      szBox.innerHTML = units.slice(0, 40).map(([k, n, i, c]) => {
        const key = `${n}#${i}`, v = keep[key] || {}, board = k === 'board', step = /스텝온/.test(n), A = step ? ANG3 : ANG;
        const f = (fld, ph, extra = '') => `<label class="sf sf-${fld}"><span>${ph}</span><input data-f="${fld}" value="${esc(v[fld])}" ${extra}></label>`;
        return `<div class="sz" data-key="${esc(key)}" data-kind="${k}" data-item="${esc(n)}"><b class="sz-h">${esc(n)}${c > 1 ? ` <em>${i}</em>` : ''}</b><div class="sz-f">`
          + f('name', '이름', 'maxlength="20" autocomplete="off"') + f('age', '나이', 'inputmode="numeric" maxlength="3"')
          + f('height', '키(cm)', 'inputmode="numeric" maxlength="3"') + f('foot', '발(mm)', 'inputmode="numeric" maxlength="3"')
          + f('len', board ? '데크 길이' : '플레이트 길이', 'inputmode="numeric" maxlength="3" placeholder="키-20"')
          + (board ? `<label class="sf sf-stance"><span>선행발</span><select data-f="stance">${opt(['', '왼발(레귤러)', '오른발(구피)'], v.stance, x => x || '선택')}</select></label>`
            + `<label class="sf sf-ang"><span>바인딩 앞${step ? ' (3°)' : ''}</span><select data-f="front">${opt(A, v.front ?? 12, deg)}</select></label>`
            + `<label class="sf sf-ang"><span>바인딩 뒤${step ? ' (3°)' : ''}</span><select data-f="back">${opt(A, v.back ?? 0, deg)}</select></label>` : '')
          + '</div></div>';
      }).join('') + (units.length > 40 ? '<p class="sz-empty">40명이 넘는 단체는 나머지 분들의 사이즈를 요청사항에 적거나 문자로 보내 주세요.</p>' : '');
    }
    const sizeRows = () => !szBox ? [] : $$('.sz', szBox).map(r => {
      const g = f => (r.querySelector(`[data-f="${f}"]`) || {}).value || '';
      const board = r.dataset.kind === 'board';
      return { gear: r.dataset.item, kind: r.dataset.kind, name: g('name').trim(), age: g('age').trim(), height: g('height').trim(), foot: g('foot').trim(), len: g('len').trim(), ...(board ? { stance: g('stance'), angle: `${g('front')}/${g('back')}` } : {}) };
    });
    const sizeLine = z => `${z.gear} ${[z.name || '-', z.age || '-', z.height || '-', z.foot || '-'].join('/')}` + [z.len && `길이 ${z.len}`, z.stance, z.angle && `바인딩 ${z.angle}`].filter(Boolean).map(x => ' · ' + x).join('');
    // 스키장 → 정설시간 + 1·2·3타임 선택지(하나만)
    form.addEventListener('change', e => {
      const t = e.target;
      if (t.name === 'resort') {
        const r = RES[t.value]; ghint.hidden = false; ghint.textContent = `${r.name} 정설시간 ${r.g}`;
        // 스키장마다 이용권 구성이 다름(용평: 4·6·8시간권 한 칸 / 알펜시아: 1타임·2타임 두 칸) — 칸 이름을 바꾸고 남는 칸은 숨김
        tsel.forEach(sel => {
          const grp = r.t[+sel.dataset.tname], box = sel.closest('.tsel'); sel.disabled = !grp; box.hidden = !grp;
          if (!grp) { sel.innerHTML = ''; return; }
          box.querySelector('b').textContent = grp[0];
          sel.innerHTML = '<option value="">선택</option>' + grp[1].map(([o, h]) => `<option value="${[grp[0] !== '이용권' && grp[0], o, h].filter(Boolean).join(' ')}">${o}${h ? ' ' + h : ''}</option>`).join('');
        });
        E.time.value = '';
      }
      if (t.dataset && t.dataset.tname) { tsel.forEach(s2 => { if (s2 !== t) s2.value = ''; }); E.time.value = t.value; $('[data-times]', form).classList.remove('is-invalid'); }
      if (t.name === 'lesson') { const on = !!t.value; ['lessonPeople', 'lessonHours'].forEach(n => { E[n].disabled = !on; if (!on) E[n].value = ''; }); }
      if (t.classList) t.classList.remove('is-invalid');
    });
    form.addEventListener('input', e => { if (e.target.classList) e.target.classList.remove('is-invalid'); });
    // 전화번호 자동 하이픈
    tel.addEventListener('input', () => { const d = tel.value.replace(/\D/g, '').slice(0, 11); tel.value = d.length < 4 ? d : d.length < 8 ? `${d.slice(0, 3)}-${d.slice(3)}` : `${d.slice(0, 3)}-${d.slice(3, d.length - 4)}-${d.slice(-4)}`; });
    const bad = (el, msg) => {
      if (el) { el.classList.add('is-invalid'); el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); setTimeout(() => el.focus && el.focus({ preventScroll: true }), 250); }
      toast(msg); return false;
    };
    const check = () => {
      if (!E.name.value.trim()) return bad(E.name, '작성자명을 입력해 주세요');
      if (!/^0\d{1,2}-?\d{3,4}-?\d{4}$/.test(tel.value)) return bad(tel, '전화번호를 확인해 주세요');
      if (!date.value) return bad(date, '이용날짜를 선택해 주세요');
      if (!form.querySelector('[name=resort]:checked')) return bad($('.bk-resort', form), '스키장을 선택해 주세요');
      if (!E.visit.value) return bad(E.visit, '뽀드득 렌탈샵 방문시간을 선택해 주세요');
      if (!E.time.value) return bad($('[data-times]', form), '이용타임을 하나 선택해 주세요');
      if (E.lesson.value && !E.lessonPeople.value) return bad(E.lessonPeople, '강습 인원을 선택해 주세요');
      if (E.lesson.value && !E.lessonHours.value) return bad(E.lessonHours, '강습 시간을 선택해 주세요');
      if (isR && szBox) for (const r of $$('.sz', szBox)) for (const [f, n] of [['name', '이름'], ['age', '나이'], ['height', '키'], ['foot', '발 사이즈']]) {
        const el = r.querySelector(`[data-f="${f}"]`); if (!el.value.trim()) return bad(el, `사이즈표: ${r.dataset.item}의 ${n}을(를) 입력해 주세요`);
      }
      if (!E.agree.checked) return bad(E.agree, '개인정보 수집 및 이용에 동의해 주세요');
      return true;
    };
    const items = kind => picked(kind).map(([n, c]) => `${n} ×${c}`);
    const summary = () => {
      const r = RES[form.querySelector('[name=resort]:checked').value];
      const L = [`[뽀드득 ${label}]`, `이름: ${E.name.value.trim()}`, `연락처: ${tel.value}`, `이용날짜: ${date.value}`, `스키장: ${r.name}`, `이용타임: ${E.time.value}`];
      L.push(`매장 방문시간: ${E.visit.value}`);
      if (E.people.value) L.push(`이용 인원: ${E.people.value}명`);
      [['ski', '스키장비'], ['board', '보드장비'], ['wear', '의류']].forEach(([k, t]) => { const v = items(k); if (v.length) L.push(`${t}: ${v.join(', ')}`); });
      if (E.lesson.value) L.push(`강습: ${E.lesson.value} ${E.lessonPeople.value} ${E.lessonHours.value}`);
      const z = sizeRows(); if (z.length) L.push('사이즈표(이름/나이/키/발):', ...z.map(x => '- ' + sizeLine(x)));
      if (E.memo.value.trim()) L.push(`요청사항: ${E.memo.value.trim()}`);
      return L.join('\n');
    };
    const finish = (text, sent) => {
      main.hidden = true; done.hidden = false; $('[data-summary]', done).textContent = text;
      $('[data-done-title]', done).textContent = sent ? `${label} 접수가 완료되었습니다` : '접수 내용을 확인해 주세요';
      $('[data-done-lead]', done).textContent = sent ? '확인 후 남겨 주신 연락처로 안내드립니다. 급한 문의는 전화 주세요.' : `아래 버튼으로 내용을 문자로 보내 주시면 확인 후 연락드립니다. 문자가 어려우면 ${CFG.phone}로 전화 주세요.`;
      const sms = $('[data-sms]', done); sms.hidden = sent || !CFG.sms;
      sms.href = `sms:${(CFG.sms || '').replace(/-/g, '')}${/iPhone|iPad|iPod/.test(navigator.userAgent) ? '&' : '?'}body=${encodeURIComponent(text)}`;
      done.focus(); done.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    };
    $('[data-copy-summary]', form).addEventListener('click', () => copy($('[data-summary]', form).textContent, '접수 내용을 복사했습니다'));
    $('[data-restart]', form).addEventListener('click', () => {
      form.reset(); qtys.forEach(clamp); Object.keys(keep).forEach(k => delete keep[k]); if (szBox) szBox.innerHTML = EMPTY;
      tsel.forEach((sel, i) => { sel.disabled = true; sel.innerHTML = '<option value="">스키장 먼저 선택</option>'; sel.closest('.tsel').hidden = false; sel.closest('.tsel').querySelector('b').textContent = i ? `${i + 1}타임` : '이용권'; }); ghint.hidden = true;
      ['lessonPeople', 'lessonHours'].forEach(n => { E[n].disabled = true; });
      done.hidden = true; main.hidden = false; form.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    });
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (!check()) return;
      if (E.company.value) return; // 자동 등록 방지
      const text = summary();
      if (!CFG.endpoint) return finish(text, false);
      const btn = form.querySelector('[type=submit]'); btn.disabled = true; btn.textContent = '접수 중…';
      try {
        const body = Object.fromEntries(new FormData(form)); body.type = type; body.summary = text;
        ['ski', 'board', 'wear'].forEach(n => { body[n] = items(n); }); body.sizes = sizeRows();
        const r = await fetch(CFG.endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) });
        if (!r.ok) throw new Error(r.status);
        finish(text, true);
      } catch { toast('접수 서버에 연결하지 못했습니다. 문자나 전화로 보내 주세요.'); finish(text, false); }
      finally { btn.disabled = false; btn.textContent = type === 'quote' ? '견적 요청하기' : '예약 접수하기'; }
    });
  });
  /* 강습 영상: 썸네일 → 누르면 유튜브(쿠키 없는 주소) */
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-yt]'); if (!b) return;
    const id = b.dataset.yt; if (!/^[\w-]{6,20}$/.test(id)) return;
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`; f.title = b.getAttribute('aria-label') || '강습 영상';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.className = 'vframe';
    b.replaceWith(f);
  });
  /* 갤러리 사진 설명 한 줄 맞춤: 넘치면 글자를 조금씩 줄임(최소 11px), 전체 문구는 마우스를 올리면 보임 */
  const fitCaps = () => $$('.gi figcaption strong').forEach(el => {
    el.style.fontSize = ''; if (!el.title) el.title = el.textContent;
    let fs = parseFloat(getComputedStyle(el).fontSize);
    while (el.scrollWidth > el.clientWidth + 1 && fs > 11) { fs -= .5; el.style.fontSize = fs + 'px'; }
  });
  fitCaps(); addEventListener('load', fitCaps); let fitT; addEventListener('resize', () => { clearTimeout(fitT); fitT = setTimeout(fitCaps, 150); });
})();
