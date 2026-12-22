import { createServer } from 'node:http';
import { readFileSync, readdirSync, mkdirSync, copyFileSync } from 'node:fs';
import { dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const action = process.argv[2];
const root = fileURLToPath(new URL('.', import.meta.url));
const dist = join(root, 'dist');
const base = action === 'preview' ? dist : root;
const read = name => readFileSync(join(base, name), 'utf8');
const html = read('index.html');
const css = read('styles.css');
const ids = Array.from(html.matchAll(/\bid="([^"]+)"/g), match => match[1]);
assert.equal(new Set(ids).size, ids.length, 'Duplicate element ID');
const pages = new Set(['index.html', 'app.js', 'styles.css']);
const files = readdirSync(join(base,'assets'), {recursive:true, withFileTypes:true});
for (const file of files) {
  if (!file.isFile()) continue;
  const path = file.parentPath ?? file.path;
  const name = join(path, file.name).slice(base.length).replaceAll('\\', '/').replace(/^\//,'');
  pages.add(name);
}
for (const match of html.matchAll(/(?:href|src)="([^"]*)"/g)) {
  const target = match[1];
  if (target.startsWith('#')) assert(ids.includes(target.slice(1)), 'Missing target ' + target);
  else if (/^(https:|mailto:)/.test(target)) new URL(target);
  else assert(pages.has(target), 'Missing resource ' + target);
}
for (const [,path] of css.matchAll(/url\((assets\/[^)]+)\)/g)) {
  assert(pages.has(path), 'Missing stylesheet resource ' + path);
}
assert.equal((html.match(/class="project"/g) ?? []).length, 6);
assert.equal((html.match(/class="job"/g) ?? []).length, 2);
console.log('Checked resources, URL formats, anchor targets, six projects and two internships.');

if (action === 'build') {
  for (const path of pages) {
    mkdirSync(dirname(join(dist, path)), {recursive:true});
    copyFileSync(join(root, path), join(dist, path));
  }
  console.log('Built ' + pages.size + ' files in dist/.');
}

if (action === 'serve' || action === 'preview') {
  const types = {'.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8',
    '.js':'text/javascript; charset=utf-8', '.svg':'image/svg+xml', '.jpeg':'image/jpeg',
    '.webp':'image/webp', '.woff':'font/woff', '.txt':'text/plain; charset=utf-8'};
  function flag(name, fallback) {
    const arg = process.argv.find(value => value.startsWith(name + '='));
    if (arg) return arg.slice(name.length + 1);
    const index = process.argv.indexOf(name);
    return index < 0 ? fallback : process.argv[index + 1];
  }
  const port = Number(flag('--port', process.env.PORT || 5173));
  const host = flag('--host', process.env.HOST || '127.0.0.1');
  assert(Number.isInteger(port) && port > 0 && port < 65536, 'Use a valid port number.');
  assert(host && !host.startsWith('--'), 'Provide a hostname after --host.');
  const server = createServer((req, res) => {
    const path = req.url.split('?')[0].slice(1) || 'index.html';
    if (!['GET','HEAD'].includes(req.method) || !pages.has(path)) {
      res.writeHead(404).end('Not found');
      return;
    }
    try {
      const content = readFileSync(join(base, path));
      res.writeHead(200, {'Content-Type':types[extname(path)] || 'application/octet-stream',
        'X-Content-Type-Options':'nosniff', 'Cache-Control':'no-cache'});
      res.end(content);
    } catch {
      res.writeHead(404).end('Not found');
    }
  });
  server.listen(port, host, () => console.log('Portfolio running at http://' + host + ':' + server.address().port));
}
