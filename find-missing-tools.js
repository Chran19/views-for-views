const fs = require('fs');
const appDir = 'src/app';
const toolsFile = fs.readFileSync('src/lib/tools.tsx', 'utf8');

const dirs = fs.readdirSync(appDir).filter(f => fs.statSync(appDir + '/' + f).isDirectory() && !['about', 'contact', 'disclaimer', 'privacy-policy', 'terms-of-service'].includes(f));

const slugs = [];
const regex = /slug:\s*["']([^"']+)["']/g;
let match;
while ((match = regex.exec(toolsFile)) !== null) {
  slugs.push(match[1]);
}

const missingInTools = dirs.filter(d => !slugs.includes(d));
const missingInApp = slugs.filter(s => !dirs.includes(s));

console.log('Directories missing from tools.tsx:', missingInTools);
console.log('Slugs in tools.tsx missing from app:', missingInApp);
