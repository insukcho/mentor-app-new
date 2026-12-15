/** 속성과 자식을 받아 요소를 만든다. 문자열 자식은 텍스트 노드가 되므로 HTML로 해석되지 않는다. */
export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Partial<HTMLElementTagNameMap[K]> = {},
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}
