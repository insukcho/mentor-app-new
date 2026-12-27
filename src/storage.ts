// 저장소들이 함께 쓰는 localStorage 읽기. 형태 확인과 기본값은 저장소마다 다르므로 각 저장소에 둔다.

/** localStorage가 가진 기능 중 저장소가 쓰는 부분. 단위 테스트에서는 메모리 저장소를 넣는다. */
export type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem'>;

/** key에 저장된 JSON을 읽는다. 저장한 적이 없거나 읽을 수 없으면 undefined다. 형태는 확인하지 않는다. */
export function readJson(storage: KeyValueStorage, key: string): unknown {
  try {
    return JSON.parse(storage.getItem(key) ?? '');
  } catch {
    return undefined;
  }
}
