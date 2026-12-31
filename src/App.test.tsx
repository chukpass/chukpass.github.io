import { afterEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import App from './App';
import Footer from './components/Footer';
import materials from '../public/data/materials.json';
import channel from '../public/data/channel.json';
import videos from '../public/data/videos.json';
import schedule from '../public/data/schedule.json';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function mockData(videoData = videos, rejectMaterials = false) {
  vi.stubGlobal('fetch', vi.fn((url: string) => rejectMaterials && url.includes('materials') ? Promise.reject(new Error()) : Promise.resolve({
    ok: true,
    json: () => Promise.resolve(url.includes('materials') ? materials : url.includes('videos') ? videoData : url.includes('schedule') ? schedule : channel),
  })));
}

test('Footer에 자료 이용 안내를 표시한다', () => {
  const { container } = render(<Footer />);
  expect(container.textContent).toContain('자료는 기출과 2027 출제기준을 바탕으로');
  expect(container.textContent).not.toContain('\uBCF5\uC6D0');
});

test('자료, 영상, 재생목록과 채널을 표시하고 하나의 영상만 재생한다', async () => {
  mockData();
  const { container } = render(<App />);
  const downloads = await screen.findAllByText('⬇ 다운로드');
  const bigdata = materials.sections.find(item => item.id === 'bigdata')!;
  const jeongcheogi = materials.sections.find(item => item.id === 'jeongcheogi')!;
  const sqldAdsp = materials.sections.find(item => item.id === 'sqld-adsp')!;
  expect(downloads).toHaveLength(11);
  expect(screen.getByText(sqldAdsp.message!)).toBeTruthy();
  expect(Array.from(container.querySelectorAll('#jeongcheogi, #bigdata, #sqld-adsp')).map(section => section.querySelector('h2')?.textContent)).toEqual([
    '정보처리기사(정처기) 필기', '빅데이터분석기사 필기', 'SQLD · ADsP',
  ]);
  expect(screen.getByText('유튜브 구독하기').getAttribute('href')).toBe(channel.subscribe_url);
  expect(screen.getByText('구독하기').getAttribute('href')).toBe(channel.subscribe_url);
  expect(screen.getAllByText('재생목록 보기')).toHaveLength(5);
  expect(screen.getByText('[정보처리기사] 필기 요약')).toBeTruthy();
  const section = container.querySelector('#jeongcheogi') as HTMLElement;
  expect(within(section).getAllByRole('listitem').map(item => item.textContent)).toEqual(jeongcheogi.facts);
  expect(within(section).queryByText('준비 중')).toBeNull();
  const link = within(section).getByRole('link', { name: /개편 총정리 영상 보기/ });
  expect(link.getAttribute('href')).toBe('https://youtu.be/0WeNHeD6N1I');
  expect(link.getAttribute('target')).toBe('_blank');
  expect(within(section).queryByRole('tab')).toBeNull();
  const cards = section.querySelectorAll('article.card');
  expect(cards).toHaveLength(6);
  const book = within(cards[0] as HTMLElement);
  expect(book.getByRole('link', { name: '⬇ 다운로드' }).getAttribute('href')).toBe('files/jeongcheogi-book-v1.0.pdf');
  expect(book.getByRole('link', { name: '⬇ 다운로드' }).getAttribute('download')).toBe('정보처리기사_필기_2027_통합교재_v1.0.pdf');
  expect(book.getByRole('link', { name: /바로 보기/ }).getAttribute('href')).toBe('files/jeongcheogi-book-v1.0.pdf');
  expect(book.getByText('158쪽 · 7.2MB · v1.0')).toBeTruthy();
  jeongcheogi.items.forEach((item, index) => {
    const card = within(cards[index] as HTMLElement);
    const download = card.getByRole('link', { name: '⬇ 다운로드' });
    const view = card.getByRole('link', { name: /바로 보기/ });
    if (index > 0) expect(item.file).toBe(`files/jeongcheogi-${['1a', '1b', '2', '3', '4'][index - 1]}-summary-v1.0.pdf`);
    expect(download.getAttribute('href')).toBe(item.file);
    expect(download.getAttribute('download')).toBe(item.download_name);
    expect(view.getAttribute('href')).toBe(item.file);
    expect(card.getByText(`${item.pages}쪽 · ${item.size} · ${item.version}`)).toBeTruthy();
  });
  const bigdataSection = container.querySelector('#bigdata') as HTMLElement;
  expect(within(bigdataSection).getAllByText('⬇ 다운로드')).toHaveLength(5);
  expect(within(bigdataSection).getAllByText('⬇ 다운로드')[0].getAttribute('download')).toBe(bigdata.items[0].download_name);
  expect(bigdataSection.querySelector(':scope > p')).toBeNull();
  expect(bigdataSection.querySelector('.material-facts')).toBeNull();
  expect(screen.getAllByText('재생목록 보기')[0].getAttribute('href')).toBe('https://www.youtube.com/playlist?list=PLJ-h9WiwyCRs');
  expect(screen.getByText('[빅데이터분석기사] 필기 요약')).toBeTruthy();
  expect(screen.getAllByText('재생목록 보기')[1].getAttribute('href')).toBe('https://www.youtube.com/playlist?list=PLYFSti9G1SQ4');
  expect(screen.getAllByRole('button', { name: /재생$/ })).toHaveLength(6);
  fireEvent.click(screen.getByText('더 보기'));
  expect(screen.getAllByRole('button', { name: /재생$/ })).toHaveLength(12);
  fireEvent.click(screen.getByRole('button', { name: `${videos.videos[0].title} 재생` }));
  expect(container.querySelectorAll('iframe')).toHaveLength(1);
  fireEvent.click(screen.getByRole('button', { name: `${videos.videos[1].title} 재생` }));
  expect(container.querySelectorAll('iframe')).toHaveLength(1);
  expect(container.querySelector('iframe')?.title).toBe(videos.videos[1].title);
});

test('영상이 없으면 안내한다', async () => {
  mockData({ ...videos, videos: [] });
  render(<App />);
  expect(await screen.findByText('영상 목록을 준비 중입니다')).toBeTruthy();
});

test('자료 실패를 해당 영역에 표시한다', async () => {
  mockData(videos, true);
  render(<App />);
  await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('불러오지 못했습니다'));
  expect(await screen.findByText('유튜브 구독하기')).toBeTruthy();
});


test('새 탭 링크와 이미지에 접근성 정보를 제공한다', async () => {
  mockData();
  const { container } = render(<App />);
  await screen.findAllByText('⬇ 다운로드');
  for (const link of container.querySelectorAll('a[target="_blank"]')) {
    expect(link.getAttribute('rel')?.split(' ')).toContain('noopener');
    expect(link.textContent).toContain('(새 탭)');
  }
  for (const image of container.querySelectorAll('img')) expect(image.hasAttribute('alt')).toBe(true);
  for (const section of container.querySelectorAll('section')) {
    expect(section.querySelector(`h2#${section.getAttribute('aria-labelledby')}`)).toBeTruthy();
  }
});

test('영상 게시일을 한국 날짜로 표시한다', async () => {
  mockData({ ...videos, videos: [{ ...videos.videos[0], published: '2026-12-06T15:00:00Z' }] });
  render(<App />);
  expect(await screen.findByText('2026.12.07')).toBeTruthy();
});
