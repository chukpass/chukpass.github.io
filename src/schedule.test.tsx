import { afterEach, expect, test } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import data from '../public/data/schedule.json';
import type { Schedule as ScheduleData } from './data/types';
import { dDay, formatDate, koreanToday, nextExams, roundStatus } from './data/schedule';
import { NextExams, Schedule } from './components/Schedule';

const schedule = data as ScheduleData;
const round = schedule.exams[0].rounds[0];
afterEach(cleanup);

test('한국 날짜, D-day와 접수 상태의 경계를 계산한다', () => {
  expect(koreanToday(new Date('2027-01-01T15:00:00Z'))).toBe('2027-01-02');
  expect(dDay(round.exam, '2027-04-09')).toBe('D-1');
  expect(dDay(round.exam, round.exam)).toBe('D-DAY');
  expect(formatDate(round.exam)).toBe('4.10(토)');
  expect(roundStatus(round, '2027-03-07')).toBe('접수 예정');
  expect(roundStatus(round, '2027-03-08')).toBe('접수 중');
  expect(roundStatus(round, '2027-03-12')).toBe('접수 중');
  expect(roundStatus(round, '2027-04-10')).toBe('접수 마감');
  expect(roundStatus(round, '2027-04-11')).toBe('시험 끝');
});
test('종목마다 다음 시험을 골라 날짜순으로 표시하고 종료 상태를 안내한다', () => {
  expect(nextExams(schedule, '2027-01-01').map(item => item.exam.id)).toEqual(['adsp', 'sqld', 'bigdata']);
  const { rerender } = render(<NextExams data={schedule} today="2027-01-01" />);
  expect(screen.getAllByRole('article')).toHaveLength(3);
  rerender(<NextExams data={schedule} today="2028-01-01" />);
  expect(screen.getByText('2027년 일정이 모두 끝났습니다. 새 공고를 기다려 주세요')).toBeTruthy();
});
test('탭 클릭과 화살표 키로 종목을 바꾸고 각각 네 회차를 표시한다', () => {
  render(<Schedule data={schedule} today="2027-04-11" />);
  const tabs = screen.getAllByRole('tab');
  expect(within(screen.getByRole('table')).getAllByRole('row')).toHaveLength(5);
  expect(screen.getByText('다음 시험')).toBeTruthy();
  fireEvent.click(tabs[1]);
  expect(tabs[1].getAttribute('aria-selected')).toBe('true');
  expect(within(screen.getByRole('table')).getAllByRole('row')).toHaveLength(5);
  fireEvent.keyDown(tabs[1], { key: 'ArrowRight' });
  expect(tabs[2].getAttribute('aria-selected')).toBe('true');
  expect(document.activeElement).toBe(tabs[2]);
  expect(within(screen.getByRole('table')).getAllByRole('row')).toHaveLength(5);
});
