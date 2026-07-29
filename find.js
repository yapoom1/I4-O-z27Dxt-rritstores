const fs = require('fs');
const path = require('path');

const dirPath = 'src';
const regex = /\$(?!\{)/g; // matches $ not followed by {
let matchCount = 0;

function walkDir(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            walkDir(fullPath);
        } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
            const content = fs.readFileSync(fullPath, 'utf8');
            const lines = content.split('\n');
            lines.forEach((line, i) => {
                if (regex.test(line)) {
                    console.log(`[${fullPath}:${i+1}] ${line.trim()}`);
                    matchCount++;
                }
            });
        }
    }
}

walkDir(dirPath);
console.log(`Found ${matchCount} matches`);
