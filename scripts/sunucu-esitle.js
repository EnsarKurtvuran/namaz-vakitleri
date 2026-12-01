// src/core/hatim.ts → server/lib/hatim.ts (sunucu aynı kuralları kullansın diye)
const fs = require('fs');
const path = require('path');
const kok = path.join(__dirname, '..');
const kaynak = fs.readFileSync(path.join(kok, 'src/core/hatim.ts'), 'utf8');
const cikti = kaynak
  .replace("import { DateKey } from './time';", '/** YYYY-MM-DD */\ntype DateKey = string;')
  .replace('/**\n * Toplu hatim kuralları.', "/**\n * BU DOSYA src/core/hatim.ts'NİN KOPYASIDIR; elle değiştirmeyin.\n * Güncellemek için: npm run sunucu:esitle (testler iki dosyanın aynı olduğunu denetler).\n *\n * Toplu hatim kuralları.");
if (require.main === module) {
  fs.writeFileSync(path.join(kok, 'server/lib/hatim.ts'), cikti);
  console.log('server/lib/hatim.ts güncellendi');
}
module.exports = { beklenen: cikti };
