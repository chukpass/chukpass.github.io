import { expect, test } from 'vitest';
import { loadData, validateData } from './validate-data.mjs';
test('실제 자료를 검사하고 잘못된 날짜와 ID를 찾는다', () => { const {data,errors}=loadData(); expect(errors).toEqual([]); expect(validateData(data)).toEqual([]); data.videos.videos[0].id='bad'; data.schedule.exams[0].rounds[0].exam='2020-01-01'; expect(validateData(data)).toEqual(expect.arrayContaining(['videos.videos[0].id','schedule.exams[0].rounds[0].date_order'])); });

test('준비 중 자료의 선택 필드와 시험 기간을 검사한다', () => {
  const { data } = loadData();
  const section = data.materials.sections.find(item => item.id === 'jeongcheogi');
  const sectionPath = `materials.sections[${data.materials.sections.indexOf(section)}]`;
  expect(validateData(data)).toEqual([]);
  section.status = 'cards';
  expect(validateData(data)).toContain(`${sectionPath}.status`);
  section.status = 'soon';
  section.intro = '  ';
  section.video = { id: 'bad', title: '' };
  data.schedule.exams[0].rounds[0].exam_end = '2020-01-01';
  expect(validateData(data)).toEqual(expect.arrayContaining([`${sectionPath}.intro`, `${sectionPath}.video.id`, `${sectionPath}.video.title`, 'schedule.exams[0].rounds[0].date_order']));
  section.video = null;
  expect(validateData(data)).toContain(`${sectionPath}.video`);
});

test('공개 자료의 영상 ID를 검사한다', () => {
  const { data } = loadData();
  const index = data.materials.sections.findIndex(item => item.id === 'jeongcheogi');
  data.materials.sections[index].video.id = 'bad';
  expect(validateData(data)).toContain(`materials.sections[${index}].video.id`);
});

test('정보 칩은 비어 있지 않은 문자열 배열이어야 한다', () => {
  const { data } = loadData();
  const index = data.materials.sections.findIndex(item => item.id === 'jeongcheogi');
  const section = data.materials.sections[index];
  section.facts = [];
  expect(validateData(data)).toContain(`materials.sections[${index}].facts`);
  section.facts = ['정상', '  '];
  expect(validateData(data)).toContain(`materials.sections[${index}].facts[1]`);
});
