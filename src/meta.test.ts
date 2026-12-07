import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

test('공유 메타 정보가 명세의 값을 갖는다', () => {
  const html = readFileSync('index.html', 'utf8');
  const values: Record<string, string> = {
    'og:type': 'website', 'og:locale': 'ko_KR', 'og:site_name': 'ChukPass 자료실',
    'og:title': 'ChukPass 자료실 | 빅데이터분석기사 · SQLD · ADsP 요약노트 · 시험 일정',
    'og:description': '축합격(ChukPass) 유튜브의 무료 요약노트 PDF, 최근 영상, 빅데이터분석기사 · ADsP · SQLD 2027년 시험 일정을 한곳에서.',
    'og:url': 'https://youneedpython.github.io/ChukPass/',
    'og:image': 'https://youneedpython.github.io/ChukPass/img/og.jpg',
    'og:image:alt': 'ChukPass 자료실 링크 미리보기', 'twitter:card': 'summary_large_image', 'theme-color': '#0B1F5C',
  };
  for (const [name, value] of Object.entries(values)) expect(html).toContain(`="${name}" content="${value}"`);
  expect(html).toContain(`<title>${values['og:title']}</title>`);
  expect(html).toContain(`name="description" content="${values['og:description']}"`);
  expect(html).toContain('rel="canonical" href="https://youneedpython.github.io/ChukPass/"');
  expect(html).toContain('rel="apple-touch-icon" href="img/favicon.png"');
});
