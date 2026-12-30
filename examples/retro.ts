const input = document.querySelector('textarea')!;
const preview = document.querySelector('p')!;
input.addEventListener('input', () => {
  // split의 캡처 그룹 때문에 홀수 번째 조각이 **굵은 글씨** 안의 내용이다.
  const nodes = input.value.split(/\*\*(.+?)\*\*/g).map((text, i) => {
    if (i % 2 === 0) return text;
    const bold = document.createElement('b');
    bold.textContent = text;
    return bold;
  });
  preview.replaceChildren(...nodes);
});
