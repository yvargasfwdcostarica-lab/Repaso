import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('Starting JSON Server...');

const child = spawn('npx', ['json-server', 'db.json', '--static', 'PUBLIC'], {
    shell: true,
    stdio: 'inherit'
});

child.on('error', (err) => {
    console.error('Failed to start server:', err);
});

process.on('SIGINT', () => {
    child.kill('SIGINT');
    process.exit();
});
