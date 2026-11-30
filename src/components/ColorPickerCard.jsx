import React, { useState, useCallback, useRef } from 'react';
import { Pipette, Copy, Check } from 'lucide-react';

// ─── Minimal name-that-color lookup (500 named CSS colors) ──────────────────
// Converts hex → closest named color using HSL-weighted Euclidean distance
const COLOR_NAMES = [
  ['#000000','Black'],['#FFFFFF','White'],['#FF0000','Red'],['#00FF00','Lime'],
  ['#0000FF','Blue'],['#FFFF00','Yellow'],['#00FFFF','Cyan'],['#FF00FF','Magenta'],
  ['#C0C0C0','Silver'],['#808080','Gray'],['#800000','Maroon'],['#808000','Olive'],
  ['#008000','Green'],['#800080','Purple'],['#008080','Teal'],['#000080','Navy'],
  ['#FFA500','Orange'],['#A52A2A','Brown'],['#FFC0CB','Pink'],['#FFD700','Gold'],
  ['#F5F5DC','Beige'],['#D2691E','Chocolate'],['#DC143C','Crimson'],
  ['#00CED1','Dark Turquoise'],['#FF8C00','Dark Orange'],['#8B0000','Dark Red'],
  ['#006400','Dark Green'],['#00008B','Dark Blue'],['#8B008B','Dark Magenta'],
  ['#B8860B','Dark Goldenrod'],['#A9A9A9','Dark Gray'],['#BDB76B','Dark Khaki'],
  ['#8FBC8F','Dark Sea Green'],['#2F4F4F','Dark Slate Gray'],['#9400D3','Dark Violet'],
  ['#FF1493','Deep Pink'],['#00BFFF','Deep Sky Blue'],['#696969','Dim Gray'],
  ['#1E90FF','Dodger Blue'],['#B22222','Firebrick'],['#FFFAF0','Floral White'],
  ['#228B22','Forest Green'],['#DCDCDC','Gainsboro'],['#F8F8FF','Ghost White'],
  ['#ADFF2F','Green Yellow'],['#F0FFF0','Honeydew'],['#FF69B4','Hot Pink'],
  ['#CD5C5C','Indian Red'],['#4B0082','Indigo'],['#FFFFF0','Ivory'],
  ['#F0E68C','Khaki'],['#E6E6FA','Lavender'],['#FFF0F5','Lavender Blush'],
  ['#7CFC00','Lawn Green'],['#FFFACD','Lemon Chiffon'],['#ADD8E6','Light Blue'],
  ['#F08080','Light Coral'],['#E0FFFF','Light Cyan'],['#FAFAD2','Light Goldenrod Yellow'],
  ['#D3D3D3','Light Gray'],['#90EE90','Light Green'],['#FFB6C1','Light Pink'],
  ['#FFA07A','Light Salmon'],['#20B2AA','Light Sea Green'],['#87CEFA','Light Sky Blue'],
  ['#778899','Light Slate Gray'],['#B0C4DE','Light Steel Blue'],['#FFFFE0','Light Yellow'],
  ['#32CD32','Lime Green'],['#FAF0E6','Linen'],['#66CDAA','Medium Aquamarine'],
  ['#0000CD','Medium Blue'],['#BA55D3','Medium Orchid'],['#9370DB','Medium Purple'],
  ['#3CB371','Medium Sea Green'],['#7B68EE','Medium Slate Blue'],
  ['#00FA9A','Medium Spring Green'],['#48D1CC','Medium Turquoise'],
  ['#C71585','Medium Violet Red'],['#191970','Midnight Blue'],['#F5FFFA','Mint Cream'],
  ['#FFE4E1','Misty Rose'],['#FAEBD7','Antique White'],['#FFDEAD','Navajo White'],
  ['#FDF5E6','Old Lace'],['#6B8E23','Olive Drab'],['#FF4500','Orange Red'],
  ['#DA70D6','Orchid'],['#EEE8AA','Pale Goldenrod'],['#98FB98','Pale Green'],
  ['#AFEEEE','Pale Turquoise'],['#DB7093','Pale Violet Red'],['#FFEFD5','Papaya Whip'],
  ['#FFDAB9','Peach Puff'],['#CD853F','Peru'],['#DDA0DD','Plum'],
  ['#B0E0E6','Powder Blue'],['#BC8F8F','Rosy Brown'],['#4169E1','Royal Blue'],
  ['#8B4513','Saddle Brown'],['#FA8072','Salmon'],['#F4A460','Sandy Brown'],
  ['#2E8B57','Sea Green'],['#FFF5EE','Seashell'],['#A0522D','Sienna'],
  ['#87CEEB','Sky Blue'],['#6A5ACD','Slate Blue'],['#708090','Slate Gray'],
  ['#FFFAFA','Snow'],['#00FF7F','Spring Green'],['#4682B4','Steel Blue'],
  ['#D2B48C','Tan'],['#40E0D0','Turquoise'],['#EE82EE','Violet'],
  ['#F5DEB3','Wheat'],['#9ACD32','Yellow Green'],['#E63946','Venetian Red'],
  ['#BD3218','Terracotta'],['#E05A3E','Spiced Coral'],['#457B63','Sage Green'],
  ['#264653','Slate Teal'],['#F4A261','Sandy Orange'],['#2A9D8F','Emerald Teal'],
  ['#E76F51','Burnt Sienna'],['#E9C46A','Mustard'],['#264653','Deep Ocean'],
  ['#6D4C41','Chestnut'],['#546E7A','Blue Grey'],['#78909C','Cool Slate'],
  ['#5C6BC0','Periwinkle'],['#7E57C2','Amethyst'],['#EC407A','Rose'],
  ['#26A69A','Tropical Green'],['#AB47BC','Orchid Purple'],['#42A5F5','Cornflower'],
  ['#EF5350','Coral Red'],['#FFA726','Amber'],['#FFCA28','Sunflower'],
  ['#D4E157','Lime'],['#66BB6A','Meadow'],['#26C6DA','Aqua'],['#8D6E63','Warm Brown'],
];

function hexToRgb(hex) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return [r, g, b];
}

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;
  if (max === min) { h = s = 0; }
  else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      default: h = (r - g) / d + 4;
    }
    h /= 6;
  }
  return [h * 360, s * 100, l * 100];
}

function nameColor(hex) {
  const [r1, g1, b1] = hexToRgb(hex);
  const [h1, s1, l1] = rgbToHsl(r1, g1, b1);
  let minDist = Infinity, bestName = 'Unknown';
  for (const [namedHex, name] of COLOR_NAMES) {
    const [r2, g2, b2] = hexToRgb(namedHex);
    const [h2, s2, l2] = rgbToHsl(r2, g2, b2);
    // HSL-weighted distance (hue matters most)
    const dh = Math.min(Math.abs(h1 - h2), 360 - Math.abs(h1 - h2)) / 180;
    const ds = Math.abs(s1 - s2) / 100;
    const dl = Math.abs(l1 - l2) / 100;
    const dist = dh * 0.5 + ds * 0.3 + dl * 0.2;
    if (dist < minDist) { minDist = dist; bestName = name; }
  }
  return bestName;
}

function getLuminance(hex) {
  const [r, g, b] = hexToRgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

function getColorFamily(hex) {
  const [r, g, b] = hexToRgb(hex);
  const [h, s, l] = rgbToHsl(r, g, b);
  if (l > 90) return 'Very Light';
  if (l < 10) return 'Very Dark';
  if (s < 15) return l < 50 ? 'Dark Neutral' : 'Light Neutral';
  if (h < 15 || h >= 345) return 'Red Family';
  if (h < 45) return 'Orange Family';
  if (h < 75) return 'Yellow Family';
  if (h < 150) return 'Green Family';
  if (h < 195) return 'Cyan Family';
  if (h < 255) return 'Blue Family';
  if (h < 285) return 'Purple Family';
  if (h < 345) return 'Pink Family';
  return 'Color';
}

function getPaintUse(hex) {
  const [, s, l] = rgbToHsl(...hexToRgb(hex));
  if (l > 85) return 'Ceiling & Trim';
  if (l < 25) return 'Accent Wall';
  if (s > 60) return 'Feature Wall';
  if (s < 20) return 'Full Room';
  return 'Accent or Feature';
}

const PRESET_COLORS = [
  '#821400','#E05A3E','#F4A261','#FFCA28','#9ACD32',
  '#2A9D8F','#264653','#4169E1','#9370DB','#EC407A',
  '#8D6E63','#607D8B',
];

export default function ColorPickerCard() {
  const [hex, setHex] = useState('#821400');
  const [copied, setCopied] = useState(false);
  const inputRef = useRef(null);

  const colorName = nameColor(hex);
  const family = getColorFamily(hex);
  const paintUse = getPaintUse(hex);
  const isLight = getLuminance(hex) > 0.55;

  const handleChange = useCallback((e) => {
    setHex(e.target.value.toUpperCase());
  }, []);

  const handleHexInput = useCallback((e) => {
    let val = e.target.value.trim();
    if (!val.startsWith('#')) val = '#' + val;
    if (/^#[0-9A-Fa-f]{0,6}$/.test(val)) {
      if (val.length === 7) setHex(val.toUpperCase());
    }
  }, []);

  const copyHex = useCallback(() => {
    navigator.clipboard.writeText(hex).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  }, [hex]);

  return (
    <div className="p-4 rounded-3xl bg-gradient-to-br from-paint-surfaceAlt to-white border border-paint-border space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold text-paint-charcoal uppercase tracking-wider flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full transition-colors duration-300" style={{ backgroundColor: hex }} />
          <span>Color Explorer</span>
        </span>
        <span className="text-[10px] font-mono font-bold text-paint-muted bg-white px-2 py-0.5 rounded-md border border-paint-border">
          {family}
        </span>
      </div>

      {/* Big Color Preview + Picker Trigger */}
      <div
        className="relative w-full h-20 rounded-2xl cursor-pointer overflow-hidden transition-all duration-300 shadow-sm"
        style={{ backgroundColor: hex }}
        title="Click to open color picker"
        onClick={() => inputRef.current?.click()}
      >
        {/* Invisible native color input stretched over the swatch */}
        <input
          ref={inputRef}
          type="color"
          value={hex}
          onChange={handleChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          aria-label="Pick a color"
        />
        {/* Center label */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-center gap-0.5 pointer-events-none"
        >
          <Pipette
            className="w-5 h-5 drop-shadow"
            style={{ color: isLight ? 'rgba(0,0,0,0.5)' : 'rgba(255,255,255,0.7)' }}
          />
          <span
            className="text-[10px] font-bold tracking-wider uppercase"
            style={{ color: isLight ? 'rgba(0,0,0,0.45)' : 'rgba(255,255,255,0.65)' }}
          >
            Tap to pick
          </span>
        </div>
      </div>

      {/* Color Name + Hex + Copy */}
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="font-bold text-paint-charcoal text-sm leading-tight truncate">{colorName}</p>
          <p className="text-[10px] text-paint-muted">{paintUse}</p>
        </div>
        <button
          type="button"
          onClick={copyHex}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white border border-paint-border text-[11px] font-mono font-bold text-paint-charcoal hover:border-paint-terracotta/50 transition-colors shrink-0"
          title="Copy hex code"
        >
          {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
          {hex}
        </button>
      </div>

      {/* Preset Quick-Pick Row */}
      <div>
        <p className="text-[10px] text-paint-muted mb-1.5 uppercase font-semibold tracking-wider">Quick pick</p>
        <div className="flex gap-1.5 flex-wrap">
          {PRESET_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setHex(c)}
              className={`w-6 h-6 rounded-lg transition-all duration-200 ${hex === c ? 'scale-110 ring-2 ring-paint-charcoal ring-offset-1' : 'hover:scale-110 opacity-80 hover:opacity-100'}`}
              style={{ backgroundColor: c }}
              title={nameColor(c)}
            />
          ))}
        </div>
      </div>

      {/* Hex manual input */}
      <div className="flex items-center gap-2 bg-white border border-paint-border rounded-xl px-3 py-2">
        <span className="text-paint-muted text-xs font-mono">#</span>
        <input
          type="text"
          defaultValue={hex.replace('#', '')}
          key={hex}
          onBlur={handleHexInput}
          onKeyDown={(e) => { if (e.key === 'Enter') { handleHexInput(e); e.target.blur(); } }}
          maxLength={6}
          className="flex-1 text-xs font-mono font-bold text-paint-charcoal bg-transparent outline-none uppercase"
          placeholder="821400"
          aria-label="Enter hex code"
        />
        <span className="text-[10px] text-paint-muted">HEX</span>
      </div>
    </div>
  );
}
