// node tools/check_art.js -> checks every delivered sheet: file exists, width = frames x frameW, height = frameH
const fs = require('fs'), path = require('path'); const root = path.join(__dirname, '..');
let bad = 0, n = 0; const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8'));
for (const list of ['art/delivered.json', 'art/delivered_script.json', 'art/delivered_art2.json']) {
  let d = {}; try { d = JSON.parse(fs.readFileSync(path.join(root, list), 'utf8')); } catch (e) { continue; }
  for (const f in d) {
    n++; const p = path.join(root, f);
    if (!manifest[f]) console.log('NOT IN MANIFEST (check the sprite prefix in data.js)', f);
    if (!fs.existsSync(p)) { console.log('MISSING', f); bad++; continue; }
    const b = fs.readFileSync(p); if (b.toString('ascii', 1, 4) !== 'PNG') { console.log('NOT PNG', f); bad++; continue; }
    const w = b.readUInt32BE(16), h = b.readUInt32BE(20), e = d[f], fr = e.frames || 1;
    if (e.frameW && e.frameW * fr !== w) { console.log('WIDTH', f, 'png', w + 'x' + h, 'json', fr + ' x ' + e.frameW + 'x' + e.frameH); bad++; }
    else if (e.frameH && e.frameH !== h) { console.log('HEIGHT', f, 'png', w + 'x' + h, 'json frameH', e.frameH); bad++; }
  }
}
console.log(n, 'sheets checked,', bad, 'problems');
