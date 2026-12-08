import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

test('자료 카드 글자의 크기와 대비가 지정된 값을 갖는다', () => {
  const css = readFileSync('src/styles/main.css', 'utf8');
  const meta = css.match(/\.meta\s*\{([^}]*)\}/)?.[1];
  const title = css.match(/\.card h3\s*\{([^}]*)\}/)?.[1];

  expect(meta).toMatch(/color:\s*#56617f\s*;/);
  expect(meta).toMatch(/font-size:\s*13\.5px\s*;/);
  expect(title).toMatch(/font-size:\s*18px\s*;/);
});
