import { afterEach, expect, test } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import data from '../public/data/materials.json';
import type { Materials } from './data/types';
import SummaryCards from './components/SummaryCards';

afterEach(cleanup);
const section = (data as Materials).sections.find(item => item.status === 'cards')!;
const subjects = section.subjects!;

test('과목 탭 전환과 영상 공개 전후 표시', () => {
  const subject = subjects[0];
  const video = subject.video!;
  const card = subject.cards.find(item => item.t !== undefined)!;
  const { rerender } = render(<SummaryCards section={section} now={new Date('2026-12-17T00:00:00Z')} />);
  const panel = screen.getByRole('tabpanel');
  expect(within(panel).getAllByText('영상 12/18(금) 12:00 공개')).toHaveLength(subject.cards.length + 1);
  expect(within(panel).queryByRole('link', { name: /영상/ })).toBeNull();
  const tabs = screen.getAllByRole('tab');
  expect(tabs[0].textContent).toBe('1과목 ① 설계');
  fireEvent.keyDown(tabs[0], { key: 'ArrowRight' });
  expect(tabs[1].getAttribute('aria-selected')).toBe('true');
  expect(document.activeElement).toBe(tabs[1]);
  fireEvent.click(tabs[0]);
  rerender(<SummaryCards section={section} now={new Date('2027-01-01T00:00:00Z')} />);
  const header = within(panel).getByRole('link', { name: `영상 보기: ${video.title}(새 탭)` });
  expect(header.getAttribute('href')).toBe(`https://youtu.be/${video.id}`);
  const article = screen.getByRole('heading', { name: card.title }).closest('article')!;
  const time = card.t!;
  const link = within(article).getByRole('link', { name: `영상 ${Math.floor(time / 60)}:${String(time % 60).padStart(2, '0')}부터(새 탭)` });
  expect(link.getAttribute('href')).toBe(`https://youtu.be/${video.id}?t=${time}`);
});

test('그림 카드와 글 카드 및 시작 시각이 없는 영상 링크를 표시한다', () => {
  render(<SummaryCards section={section} now={new Date('2027-01-01T00:00:00Z')} />);
  const imageCard = subjects[0].cards.find(item => item.image)!;
  const article = screen.getByRole('heading', { name: imageCard.title }).closest('article')!;
  const image = within(article).getByRole('img', { name: imageCard.alt });
  expect(image.getAttribute('loading')).toBe('lazy');
  const imageLink = image.closest('a')!;
  expect(imageLink.getAttribute('href')).toBe(imageCard.image);
  expect(imageLink.getAttribute('target')).toBe('_blank');
  expect(imageLink.getAttribute('rel')).toBe('noopener');
  const index = subjects.findIndex(item => item.cards.some(card => !card.image && card.t === undefined) && item.video);
  fireEvent.click(screen.getAllByRole('tab')[index]);
  const subject = subjects[index];
  const textCard = subject.cards.find(item => !item.image && item.t === undefined)!;
  const textArticle = screen.getByRole('heading', { name: textCard.title }).closest('article')!;
  expect(within(textArticle).queryByRole('img')).toBeNull();
  const list = within(textArticle).getByRole('list');
  expect(within(list).getAllByRole('listitem').map(item => item.textContent)).toEqual(textCard.points);
  const link = within(textArticle).getByRole('link', { name: '영상 보기(새 탭)' });
  expect(link.getAttribute('href')).toBe(`https://youtu.be/${subject.video!.id}`);
});
