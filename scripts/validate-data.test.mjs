import { expect, test } from 'vitest';
import { loadData, validateData } from './validate-data.mjs';
test('실제 자료를 검사하고 잘못된 날짜와 ID를 찾는다', () => { const {data,errors}=loadData(); expect(errors).toEqual([]); expect(validateData(data)).toEqual([]); data.videos.videos[0].id='bad'; data.schedule.exams[0].rounds[0].exam='2020-01-01'; expect(validateData(data)).toEqual(expect.arrayContaining(['videos.videos[0].id','schedule.exams[0].rounds[0].date_order'])); });

test('요약 카드와 시험 기간의 잘못된 값을 찾는다', () => {
  const { data } = loadData();
  const section = data.materials.sections.find(item => item.status === 'cards');
  const subject = section.subjects[0];
  subject.cards[0].t = -1;
  subject.cards[0].image = '../missing.webp';
  subject.cards[0].alt = '';
  data.schedule.exams[3].rounds[0].exam_end = '2020-01-01';
  const errors = validateData(data);
  expect(errors.some(error => error.endsWith('.t'))).toBe(true);
  expect(errors.some(error => error.endsWith('.image'))).toBe(true);
  expect(errors.some(error => error.endsWith('.alt'))).toBe(true);
  expect(errors).toContain('schedule.exams[3].rounds[0].date_order');
});
