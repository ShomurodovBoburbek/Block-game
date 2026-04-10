const THEMES = [];

function hsl(h, s, l) { return `hsl(${h}, ${s}%, ${l}%)`; }

// 1. Neon Pack (20 Themes)
for (let i = 0; i < 20; i++) {
    let offset = i * 18;
    THEMES.push({
        name: `Neon ${i + 1}`,
        category: 'Neon',
        bgGradient: `linear-gradient(135deg, ${hsl(offset, 80, 10)}, ${hsl(offset + 30, 80, 15)}, ${hsl(offset + 60, 80, 10)})`,
        glassBg: 'rgba(255, 255, 255, 0.05)',
        colors: Array.from({length: 7}, (_, j) => hsl(offset + j*30, 100, 60)),
        cssClass: ''
    });
}

// 2. Pastel Pack (20 Themes)
for (let i = 0; i < 20; i++) {
    let offset = i * 18;
    THEMES.push({
        name: `Pastel ${i + 1}`,
        category: 'Pastel',
        bgGradient: `linear-gradient(135deg, ${hsl(offset, 30, 85)}, ${hsl(offset + 30, 40, 90)}, ${hsl(offset + 60, 30, 85)})`,
        glassBg: 'rgba(0, 0, 0, 0.05)',
        colors: Array.from({length: 7}, (_, j) => hsl(offset + j*30, 80, 75)),
        cssClass: 'theme-light'
    });
}

// 3. Dark Pack (20 Themes)
for (let i = 0; i < 20; i++) {
    let offset = i * 18;
    THEMES.push({
        name: `Dark ${i + 1}`,
        category: 'Dark',
        bgGradient: `linear-gradient(135deg, ${hsl(offset, 20, 5)}, ${hsl(offset + 30, 25, 8)}, ${hsl(offset + 60, 20, 5)})`,
        glassBg: 'rgba(255, 255, 255, 0.02)',
        colors: Array.from({length: 7}, (_, j) => hsl(offset + j*30, 60, 40)),
        cssClass: ''
    });
}

// 4. Vibrant Pack (20 Themes)
for (let i = 0; i < 20; i++) {
    let offset = i * 18;
    THEMES.push({
        name: `Vibrant ${i + 1}`,
        category: 'Vibrant',
        bgGradient: `linear-gradient(135deg, ${hsl(offset, 100, 30)}, ${hsl(offset + 30, 100, 40)}, ${hsl(offset + 60, 100, 30)})`,
        glassBg: 'rgba(0, 0, 0, 0.2)',
        colors: Array.from({length: 7}, (_, j) => hsl(offset + j*20, 100, 50)),
        cssClass: ''
    });
}

// 5. Monochrome Pack (15 Themes)
for (let i = 0; i < 15; i++) {
    let hue = i * 24;
    THEMES.push({
        name: `Mono ${i + 1}`,
        category: 'Monochrome',
        bgGradient: `linear-gradient(135deg, ${hsl(hue, 50, 10)}, ${hsl(hue, 50, 20)})`,
        glassBg: 'rgba(255, 255, 255, 0.05)',
        colors: Array.from({length: 7}, (_, j) => hsl(hue, Math.max(0, 100 - j*10), 60 - j*5)),
        cssClass: ''
    });
}

// 6. Special Pack (8 Themes)
const specialThemes = [
    { name: 'Carbon Fiber', category: 'Special', bgGradient: '#111', glassBg: 'rgba(255,255,255,0.05)', colors: ['#ff3333','#33ff33','#3333ff','#ffff33','#ff33ff','#33ffff','#ffffff'], cssClass: 'theme-carbon' },
    { name: 'Crystal Glass', category: 'Special', bgGradient: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)', glassBg: 'rgba(255,255,255,0.2)', colors: ['#ff6b6b','#4ecdc4','#ffe66d','#1a535c','#ff9f1c','#2ec4b6','#e71d36'], cssClass: 'theme-crystal' },
    { name: 'Color Changing', category: 'Special', bgGradient: 'linear-gradient(135deg, #12c2e9, #c471ed, #f64f59)', glassBg: 'rgba(255,255,255,0.1)', colors: ['#ff0000','#00ff00','#0000ff','#ffff00','#ff00ff','#00ffff','#ffffff'], cssClass: 'theme-color-changing' },
    { name: 'Matrix', category: 'Special', bgGradient: '#000', glassBg: 'rgba(0,255,0,0.05)', colors: Array(7).fill('#0f0'), cssClass: 'theme-matrix' },
    { name: 'Gold', category: 'Special', bgGradient: 'radial-gradient(ellipse at center, #665000 0%, #1a1400 100%)', glassBg: 'rgba(255,215,0,0.1)', colors: Array(7).fill('#ffd700'), cssClass: 'theme-gold' },
    { name: 'Lava', category: 'Special', bgGradient: '#1a0000', glassBg: 'rgba(255,50,0,0.1)', colors: ['#ff0000','#ff4000','#ff8000','#ffbf00','#ffff00','#ff4000','#ff0000'], cssClass: 'theme-lava' },
    { name: 'Ice', category: 'Special', bgGradient: 'linear-gradient(to bottom, #8e9eab, #eef2f3)', glassBg: 'rgba(255,255,255,0.3)', colors: ['#00f3ff','#00bfff','#0080ff','#0040ff','#00ffff','#80ffff','#ffffff'], cssClass: 'theme-ice' },
    { name: 'Holographic', category: 'Special', bgGradient: 'linear-gradient(45deg, #ff00cc, #333399)', glassBg: 'rgba(255, 255, 255, 0.1)', colors: ['#ff99cc','#ccb3ff','#99ccff','#99ffcc','#ccff99','#ffff99','#ffcc99'], cssClass: 'theme-holographic' }
];
THEMES.push(...specialThemes);
