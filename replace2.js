const fs = require('fs');
const path = require('path');

const filesToUpdate = [
    'src/app/checkout/page-client.tsx',
    'src/app/page-client.tsx',
    'src/components/Footer.tsx',
    'src/components/Header.tsx',
    'src/components/SlideOutCart.tsx'
];

let count = 0;

for (const relPath of filesToUpdate) {
    const fullPath = path.join(__dirname, relPath);
    if (fs.existsSync(fullPath)) {
        let content = fs.readFileSync(fullPath, 'utf8');
        // Replace `$${` with `₹${`
        let newContent = content.replace(/\$\$\{/g, '₹${');
        // Replace `$150` with `₹150`
        newContent = newContent.replace(/\$150/g, '₹150');
        // Replace `$349` with `₹349`
        newContent = newContent.replace(/\$349/g, '₹349');
        newContent = newContent.replace(/\$1099/g, '₹1099');
        newContent = newContent.replace(/\$249/g, '₹249');
        newContent = newContent.replace(/\$299/g, '₹299');
        newContent = newContent.replace(/\$199/g, '₹199');

        if (content !== newContent) {
            fs.writeFileSync(fullPath, newContent, 'utf8');
            console.log(`Updated ${fullPath}`);
            count++;
        }
    }
}
console.log(`Total files updated: ${count}`);
