import { describe, expect, it } from 'vitest';
import { readJson, type KeyValueStorage } from '../../src/storage';

const KEY = 'mentoring.test';

/** KEY에 value가 저장된 메모리 저장소. value가 null이면 저장한 적이 없는 것이다. */
const storageWith = (value: string | null): KeyValueStorage => ({
  getItem: (key) => (key === KEY ? value : null),
  setItem: () => {},
});

describe('readJson · 저장된 JSON을 읽는다', () => {
  it('저장된 JSON을 값으로 바꿔 돌려준다', () => {
    expect(readJson(storageWith('{"a":[1,2]}'), KEY)).toEqual({ a: [1, 2] });
  });

  it('저장한 적이 없으면 undefined다', () => {
    expect(readJson(storageWith(null), KEY)).toBeUndefined();
  });

  it.each(['{', '', '{broken'])('JSON으로 읽을 수 없는 값("%s")이면 undefined다', (value) => {
    expect(readJson(storageWith(value), KEY)).toBeUndefined();
  });

  it('저장소를 읽다가 오류가 나도 undefined다', () => {
    const blocked: KeyValueStorage = {
      getItem: () => {
        throw new Error('막힌 저장소');
      },
      setItem: () => {},
    };
    expect(readJson(blocked, KEY)).toBeUndefined();
  });
});
