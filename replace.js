const fs = require('fs');
const path = require('path');

const dirPath = 'src';
const pattern1 = />\$\{([^}]+)\}/g;
const pattern2 = />\$([0-9.]+)/g;

let count = 0;

function walkDir(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            walkDir(fullPath);
        } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            let newContent = content.replace(pattern1, '>₹{$1}');
            newContent = newContent.replace(pattern2, '>₹$1');
            // also replace anything like `>${` just in case, but pattern1 covers it.
            // check for `"${` if it's a string, wait, no, $ in className might be valid.
            if (content !== newContent) {
                fs.writeFileSync(fullPath, newContent, 'utf8');
                console.log(`Updated ${fullPath}`);
                count++;
            }
        }
    }
}

walkDir(dirPath);
console.log(`Total files updated: ${count}`);
