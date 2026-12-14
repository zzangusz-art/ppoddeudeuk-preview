// IndexNow 알림(2026-12-14, 블로그 작성 기준 v2 §5 「발행 후 7일 안에 색인 요청」) — 새로 공개된 주소를 네이버·Bing(IndexNow 참여 검색엔진)에 바로 알린다.
//   키 파일은 빌드가 사이트 루트에 <키>.txt 로 만든다(build.mjs). 구글은 IndexNow를 받지 않아 sitemap.xml lastmod 로 수집한다.
//   사용: import { pingIndexNow } from './indexnow.mjs'; await pingIndexNow(['https://bboski.co.kr/blog/x/'])
//   직접: node tools/indexnow.mjs <주소> [<주소> ...]
import { SITE } from '../src/data.mjs';

const ENDPOINTS = ['https://searchadvisor.naver.com/indexnow', 'https://api.indexnow.org/indexnow'];

export async function pingIndexNow(urls) {
  const key = SITE.indexNowKey, base = new URL(SITE.url);
  const list = [...new Set(urls)].filter(u => { try { return new URL(u).host === base.host; } catch { return false; } });
  if (!key || !list.length || /localhost|127\.0\.0\.1|github\.io/.test(base.host)) return [];
  const body = JSON.stringify({ host: base.host, key, keyLocation: `${base.origin}/${key}.txt`, urlList: list.slice(0, 10000) });
  return Promise.all(ENDPOINTS.map(async ep => {
    try {
      const r = await fetch(ep, { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body, signal: AbortSignal.timeout(15e3) });
      return `${new URL(ep).host} ${r.status}`;
    } catch (e) { return `${new URL(ep).host} 실패(${e.message})`; }
  }));
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop())) {
  const urls = process.argv.slice(2);
  if (!urls.length) { console.error('주소를 하나 이상 주세요'); process.exit(2); }
  console.log((await pingIndexNow(urls)).join('\n') || '보낼 주소 없음(운영 도메인 주소만 보냄)');
}
