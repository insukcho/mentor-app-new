const input = document.querySelector('textarea')!;
const preview = document.querySelector('p')!;
input.addEventListener('input', () => {
  preview.innerHTML = input.value
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
});