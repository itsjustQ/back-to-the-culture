// node tools/bump.js -> stamps ?v=<timestamp> on every script/css tag in index.html (run before each push so phones never mix old and new files)
const fs = require('fs'), path = require('path');
const f = path.join(__dirname, '..', 'index.html');
const v = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14);
let s = fs.readFileSync(f, 'utf8');
s = s.replace(/(src="js\/[\w.]+\.js|href="css\/[\w.]+\.css|href="manifest\.webmanifest)(\?v=\d+)?"/g, `$1?v=${v}"`);
s = s.replace(/<meta name="build" content="[^"]*">\n?/, '').replace('<meta charset="utf-8">', `<meta charset="utf-8">\n<meta name="build" content="${v}">`);
fs.writeFileSync(f, s);
console.log('build', v);
