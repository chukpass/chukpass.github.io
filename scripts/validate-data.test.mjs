import { expect, test } from 'vitest';
import { loadData, validateData } from './validate-data.mjs';
test('실제 자료를 검사하고 잘못된 날짜와 ID를 찾는다', () => { const {data,errors}=loadData(); expect(errors).toEqual([]); expect(validateData(data)).toEqual([]); data.videos.videos[0].id='bad'; data.schedule.exams[0].rounds[0].exam='2020-01-01'; expect(validateData(data)).toEqual(expect.arrayContaining(['videos.videos[0].id','schedule.exams[0].rounds[0].date_order'])); });
