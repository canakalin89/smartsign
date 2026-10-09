import fs from 'node:fs';
import path from 'node:path';
const directory = process.env.PIKSELPANO_LAN_DATA_DIR;
fs.writeFileSync(path.join(directory, 'running'), 'ready');
setInterval(() => {}, 1000);
process.on('SIGTERM', () => {
  fs.writeFileSync(path.join(directory, 'stopped'), 'SIGTERM');
  process.exit(0);
});
