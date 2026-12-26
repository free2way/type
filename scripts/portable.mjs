import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const read = (p) => readFileSync(p, 'utf8')
const licenses = [
  ['ECDICT · https://github.com/skywind3000/ECDICT', 'public/ECDICT-LICENSE.txt'],
  ['ipa-dict · https://github.com/open-dict-data/ipa-dict', 'public/IPA-LICENSE.txt'],
  ...['react', 'react-dom', 'lucide-react', '@fontsource-variable/dm-sans'].map((name) => [
    name,
    'node_modules/' + name + '/LICENSE',
  ]),
]
  .map(([name, path]) => name + '\n\n' + read(path))
  .join('\n\n')
writeFileSync('dist/credits.txt', licenses)
function data(path, mime) {
  return 'data:' + mime + ';base64,' + readFileSync(join('dist', path)).toString('base64')
}
let html = read('dist/index.html')
  .replace(
    /<script[^>]+src="([^"]+)"[^>]*><\/script>/,
    (_, path) =>
      '<script type="module">' +
      read(join('dist', path)).replaceAll('</script>', '<\\/script>') +
      '</script>',
  )
  .replace(
    /<link rel="stylesheet"[^>]+href="([^"]+)"[^>]*>/,
    (_, path) => '<style>' + read(join('dist', path)) + '</style>',
  )
  .replace(/\/sky[0-9]\.jpg/g, (path) => data(path, 'image/jpeg'))
  .replaceAll('/wing.svg', data('wing.svg', 'image/svg+xml'))
  .replaceAll('/flight.png', data('flight.png', 'image/png'))
  .replaceAll('/ECDICT-LICENSE.txt', data('credits.txt', 'text/plain'))
  .replace(/\/assets\/[\w.-]+\.woff2/g, (path) => data(path, 'font/woff2'))
writeFileSync('TypePilot.html', html)
