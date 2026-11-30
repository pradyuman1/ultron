
const { createCanvas } = (() => {
  // We'll create SVG-based icons since we don't have canvas in this env
  return { createCanvas: null };
})();

// Generate SVG icons for PWA
const sizes = [192, 512];

function generateIconSVG(size) {
  const r = size / 2;
  const coreR = r * 0.35;
  const ringR = r * 0.5;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <rect width="${size}" height="${size}" fill="#0a0a0f"/>
  <circle cx="${r}" cy="${r}" r="${ringR}" fill="none" stroke="#ff3046" stroke-width="2" opacity="0.4"/>
  <circle cx="${r}" cy="${r}" r="${ringR * 0.85}" fill="none" stroke="#ff3046" stroke-width="1" opacity="0.2" stroke-dasharray="8 4"/>
  <circle cx="${r}" cy="${r}" r="${coreR}" fill="#ff3046" opacity="0.9"/>
  <circle cx="${r}" cy="${r}" r="${coreR * 0.6}" fill="#0a0a0f" opacity="0.3"/>
  <text x="${r}" y="${r + size * 0.32}" text-anchor="middle" font-family="sans-serif" font-weight="bold" font-size="${size * 0.1}" fill="#ff3046" opacity="0.9">ULTRON</text>
</svg>`;
}

const fs = require('fs');
const path = require('path');
const dir = path.join(process.argv[2] || '.', 'public', 'icons');
fs.mkdirSync(dir, { recursive: true });
sizes.forEach(size => {
  fs.writeFileSync(path.join(dir, `icon-${size}.svg`), generateIconSVG(size));
  console.log(`Created icon-${size}.svg`);
});
