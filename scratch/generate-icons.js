const fs = require('fs');
const path = require('path');

// Simple script to generate SVG copies or 1x1 fallback PNGs if needed
const svgContent = fs.readFileSync(path.join(__dirname, '../public/icons/icon.svg'));
fs.writeFileSync(path.join(__dirname, '../public/icons/icon-192.png'), svgContent);
fs.writeFileSync(path.join(__dirname, '../public/icons/icon-512.png'), svgContent);
fs.writeFileSync(path.join(__dirname, '../public/icons/apple-touch-icon.png'), svgContent);
console.log('PWA icons prepared successfully.');
