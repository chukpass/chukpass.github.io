import { test, expect, vi } from 'vitest';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseFeed, updateVideos } from './update-videos.mjs';

const xml = `<feed><entry><yt:videoId>abcdefghijk</yt:videoId><title>A &amp; &lt;B&gt; &quot;C&quot; &#39; &#x41; &#65;</title><published>2026-12-07T12:00:00+09:00</published></entry></feed>`;

test('RSS와 XML 실체를 파싱한다', () => {
  expect(parseFeed(xml)).toEqual([{ id: 'abcdefghijk', title: `A & <B> "C" ' A A`, published: '2026-12-07T03:00:00Z' }]);
  expect(() => parseFeed('<feed><entry></entry></feed>')).toThrow();
});

test('실패하거나 빈 RSS이면 기존 파일을 보존한다', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'chukpass-'));
  const warning = vi.spyOn(console, 'warn').mockImplementation(() => {});
  try {
    await writeFile(join(dir, 'channel.json'), JSON.stringify({ channel_id: 'UCabcdefghijklmnopqrstuv' }));
    await writeFile(join(dir, 'videos.json'), 'original');
    for (const fetchFeed of [
      async () => {
        throw new Error('offline');
      },
      async () => ({ ok: true, text: async () => '<feed></feed>' }),
      async () => ({ ok: true, text: async () => '<bad>' }),
    ]) {
      await updateVideos({ dataDir: dir, fetchFeed });
      expect(await readFile(join(dir, 'videos.json'), 'utf8')).toBe('original');
    }
  } finally {
    warning.mockRestore();
    await rm(dir, { recursive: true, force: true });
  }
});
