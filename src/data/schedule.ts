import type { Schedule } from './types';

export type Round = Schedule['exams'][number]['rounds'][number];
const day = (date: string) => Date.parse(`${date}T00:00:00Z`) / 86400000;

export function koreanToday(now = new Date()): string {
  return new Date(now.getTime() + 9 * 3600000).toISOString().slice(0, 10);
}
export function dDay(exam: string, today: string): string {
  const difference = day(exam) - day(today);
  return difference === 0 ? 'D-DAY' : `D-${difference}`;
}
export function formatDate(date: string): string {
  const parsed = new Date(`${date}T00:00:00Z`);
  return `${parsed.getUTCMonth() + 1}.${parsed.getUTCDate()}(${['일', '월', '화', '수', '목', '금', '토'][parsed.getUTCDay()]})`;
}
export function roundStatus(round: Round, today: string): string {
  if (today > (round.exam_end ?? round.exam)) return '시험 끝';
  if (round.exam_end && today >= round.exam) return '시험 기간';
  if (today > round.apply[1]) return '접수 마감';
  if (today >= round.apply[0]) return '접수 중';
  return '접수 예정';
}
export function nextRound(rounds: Round[], today: string): Round | undefined {
  return rounds.filter(round => (round.exam_end ?? round.exam) >= today).sort((a, b) => a.exam.localeCompare(b.exam))[0];
}
export function nextExams(schedule: Schedule, today: string) {
  return schedule.exams.flatMap(exam => {
    const round = nextRound(exam.rounds, today);
    return round ? [{ exam, round }] : [];
  }).sort((a, b) => a.round.exam.localeCompare(b.round.exam)).slice(0, 4);
}
export const roundName = (round: Round) => `${round.round}회${round.kind ? ` ${round.kind}` : ''}`;
export const period = (dates: [string, string]) => `${formatDate(dates[0])} ~ ${formatDate(dates[1])}`;

export const examDate = (round: Round) => round.exam_end ? `${formatDate(round.exam)} ~ ${formatDate(round.exam_end)}` : formatDate(round.exam);
