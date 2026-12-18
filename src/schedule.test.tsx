import { afterEach, expect, test } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import data from '../public/data/schedule.json';
import type { Schedule as ScheduleData } from './data/types';
import { dDay, formatDate, koreanToday, nextExams, roundStatus } from './data/schedule';
import { NextExams, Schedule } from './components/Schedule';

const schedule = data as ScheduleData;
const round = schedule.exams[1].rounds[0];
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
test('종목마다 다음 시험을 골라 종목 순서로 표시하고 종료 상태를 안내한다', () => {
  expect(nextExams(schedule, '2027-01-01').map(item => item.exam.id)).toEqual(['jeongcheogi', 'bigdata', 'sqld', 'adsp']);
  const { rerender } = render(<NextExams data={schedule} today="2027-01-01" />);
  expect(screen.getAllByRole('article')).toHaveLength(4);
  rerender(<NextExams data={schedule} today="2028-01-01" />);
  expect(screen.getByText('2027년 일정이 모두 끝났습니다. 새 공고를 기다려 주세요')).toBeTruthy();
});
test('탭 클릭과 화살표 키로 종목을 바꾸고 각각 네 회차를 표시한다', () => {
  render(<Schedule data={schedule} today="2027-04-11" />);
  const tabs = screen.getAllByRole('tab');
  expect(tabs.map(tab => tab.textContent)).toEqual(['정보처리기사', '빅데이터분석기사', 'SQLD', 'ADsP']);
  expect(tabs[0].getAttribute('aria-selected')).toBe('true');
  expect(within(screen.getByRole('table')).getAllByRole('row')).toHaveLength(7);
  expect(screen.getByText('다음 시험')).toBeTruthy();
  fireEvent.click(tabs[1]);
  expect(tabs[1].getAttribute('aria-selected')).toBe('true');
  expect(within(screen.getByRole('table')).getAllByRole('row')).toHaveLength(5);
  fireEvent.keyDown(tabs[1], { key: 'ArrowRight' });
  expect(tabs[2].getAttribute('aria-selected')).toBe('true');
  expect(document.activeElement).toBe(tabs[2]);
  expect(within(screen.getByRole('table')).getAllByRole('row')).toHaveLength(5);
});

test('정보처리기사 시험 기간과 출처를 표시한다', () => {
  const cbt = schedule.exams[0].rounds[0];
  const before = new Date(`${cbt.exam}T00:00:00Z`);
  before.setUTCDate(before.getUTCDate() - 1);
  const after = new Date(`${cbt.exam_end}T00:00:00Z`);
  after.setUTCDate(after.getUTCDate() + 1);
  expect(roundStatus(cbt, before.toISOString().slice(0, 10))).toBe('접수 마감');
  expect(roundStatus(cbt, cbt.exam)).toBe('시험 기간');
  expect(roundStatus(cbt, cbt.exam_end!)).toBe('시험 기간');
  expect(roundStatus(cbt, after.toISOString().slice(0, 10))).toBe('시험 끝');
  render(<Schedule data={schedule} today="2027-01-01" />);
  fireEvent.click(screen.getByRole('tab', { name: '정보처리기사' }));
  expect(within(screen.getByRole('table')).getAllByRole('row')).toHaveLength(7);
  expect(screen.queryByText('사전점수 공개')).toBeNull();
  expect(screen.getByRole('link').getAttribute('href')).toContain('q-net.or.kr');
  const lines = Array.from(document.querySelectorAll('.schedule-source'));
  expect(lines.map(line => line.tagName)).toEqual(['P', 'P', 'P', 'P']);
  expect(lines.slice(0, 2).map(line => line.textContent)).toEqual(schedule.exams[0].notes);
  expect(lines[2].querySelector('a')?.href).toContain('q-net.or.kr');
  expect(lines[3].textContent).toBe(schedule.exams[0].source?.guide);
  expect(screen.queryByRole('listitem')).toBeNull();
  fireEvent.click(screen.getByRole('tab', { name: '빅데이터분석기사' }));
  const bigdataLines = Array.from(document.querySelectorAll('.schedule-source'));
  expect(bigdataLines).toHaveLength(2);
  expect(bigdataLines[0].querySelector('a')?.href).toBe(schedule.source.url);
  expect(bigdataLines[1].textContent).toContain('자료:');
});
