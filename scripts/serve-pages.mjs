// dist/를 GitHub Pages와 같은 규칙으로 제공한다. 인수 테스트가 배포와 같은 조건에서 돌게 하려는 것이다.
// vite preview는 없는 경로에도 index.html을 200으로 주어 배포에서만 나는 404를 가리므로 쓰지 않는다.
// - /mentor-app-new/ 밑의 파일만 준다.
// - 없는 경로에는 404.html을 상태 코드 404로 준다. 하위 경로 밖은 앱과 상관없는 404다.
// 사용법: node scripts/serve-pages.mjs <포트>
import { readFile, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, resolve, sep } from 'node:path';

const BASE = '/mentor-app-new/';
const ROOT = resolve(import.meta.dirname, '../dist');
const port = Number(process.argv[2] ?? 4173);

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

/** 주소에 맞는 dist/ 안의 파일 경로. 파일이 없으면 undefined다. */
async function findFile(pathname) {
  let file;
  try {
    file = join(ROOT, decodeURIComponent(pathname.slice(BASE.length)));
    if (file !== ROOT && !file.startsWith(ROOT + sep)) return undefined;
    if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
    return (await stat(file)).isFile() ? file : undefined;
  } catch {
    return undefined;
  }
}

const server = createServer(async (request, response) => {
  const { pathname } = new URL(request.url, 'http://localhost');
  if (pathname === BASE.slice(0, -1)) {
    response.writeHead(301, { Location: BASE }).end();
    return;
  }
  if (!pathname.startsWith(BASE)) {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('404 · 앱의 하위 경로 밖이다.');
    return;
  }
  const found = await findFile(pathname);
  const file = found ?? join(ROOT, '404.html');
  try {
    const body = await readFile(file);
    response.writeHead(found ? 200 : 404, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(body);
  } catch {
    response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('404 · dist/404.html이 없다.');
  }
});

server.listen(port, 'localhost', () => console.log(`http://localhost:${port}${BASE}`));
