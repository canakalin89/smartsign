import path from 'node:path';
import { createLanServer, DEFAULT_PORT } from './server.mjs';

const root = path.dirname(path.resolve(process.argv[1]));
const app = await createLanServer({ webDirectory: path.join(root, 'web') });
app.server.on('error', error => { console.error(error); process.exit(1); });
app.server.listen(DEFAULT_PORT, () => console.log(`PikselPano: https://localhost:${DEFAULT_PORT}/display`));
for (const signal of ['SIGTERM', 'SIGINT']) process.on(signal, () => app.close().then(() => process.exit(0)));
