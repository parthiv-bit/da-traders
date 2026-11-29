import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PaintBucket,
  Layers,
  Droplets,
  Brush,
  Wrench,
  ShieldCheck,
  Calculator,
  Sun,
  Moon,
  RotateCcw,
  Check,
  Copy,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Package,
} from 'lucide-react';
import { COLORS, COLOR_FAMILIES } from '../data/colors';
import { calculatePaintCoverage } from '../utils/calculator';
import { getContrastTextColor, getSubtleContrastTextColor } from '../utils/contrast';

const STORE_AISLES = [
  {
    id: 'interior',
    label: 'Interior Paints',
    icon: PaintBucket,
    badge: 'Low-VOC Room Finishes',
    headline: 'Washable Emulsions & Velvety Wall Coats',
    summary:
      'Formulated for clean indoor air, effortless stain wiping, and smooth coverage across living halls, bedrooms, kitchens, and ceilings.',
    finishes: [
      {
        name: 'Velvet Matte',
        sheen: '3–5% Flat',
        bestFor: 'Bedrooms, Living Rooms & Ceilings',
        benefit: 'Soft glare-free depth that naturally hides minor wall plaster waves.',
      },
      {
        name: 'Washable Satin Silk',
        sheen: '18–25% Pearl',
        bestFor: 'Kitchens, Kids’ Rooms & Hallways',
        benefit: 'Gentle pearl sheen built to wipe away fingerprints, smudges, and splashes.',
      },
      {
        name: 'Acrylic Emulsion Base',
        sheen: 'Soft Smooth',
        bestFor: 'Full-Home Refreshes & Rentals',
        benefit: 'Fast-drying, breathable coverage with reliable opacity over primed walls.',
      },
    ],
    defaultColorId: 'pr-402',
  },
  {
    id: 'exterior',
    label: 'Exterior Armor',
    icon: ShieldCheck,
    badge: 'Monsoon & UV Ready',
    headline: 'Weather-Resistant Masonry & Facade Paints',
    summary:
      'Engineered to handle tropical Kerala monsoon downpours, humid seasons, intense sun exposure, and exterior algae buildup.',
    finishes: [
      {
        name: 'WeatherShield Masonry',
        sheen: 'Low Sheen',
        bestFor: 'Front Facades & Compound Walls',
        benefit: 'Rain-washable acrylic shield that resists UV fading and algae growth.',
      },
      {
        name: 'Elastomeric Crack-Guard',
        sheen: 'Flexible Satin',
        bestFor: 'Exposed Plastered Elevations',
        benefit: 'Stretches across hairline cement plaster cracks to block rainwater seepage.',
      },
      {
        name: 'Stone & Tile Clear Sealer',
        sheen: 'Natural / Gloss',
        bestFor: 'Laterite Walls, Cladding & Roof Tiles',
        benefit: 'Locks out moisture and dark fungal staining while keeping natural stone grain.',
      },
    ],
    defaultColorId: 'pr-205',
  },
  {
    id: 'wood-metal',
    label: 'Wood & Metal',
    icon: Brush,
    badge: 'Enamels & Timber Care',
    headline: 'Protective Enamels, Stains & Rust Barriers',
    summary:
      'Hard-wearing finishes designed to protect teak doors, wooden window frames, balcony grills, courtyard gates, and steel beams.',
    finishes: [
      {
        name: 'High-Gloss Enamel',
        sheen: 'Mirror Gloss',
        bestFor: 'Doors, Window Grilles & Courtyard Gates',
        benefit: 'Dense protective coat that cleans easily and resists daily wear.',
      },
      {
        name: 'Wood Stain & Clear PU',
        sheen: 'Warm Satin / Clear',
        bestFor: 'Teak Doors, Cabinets & Furniture',
        benefit: 'Highlights rich natural timber grain while guarding against moisture.',
      },
      {
        name: 'Red Oxide & Zinc Primer',
        sheen: 'Matte Undercoat',
        bestFor: 'Iron Gates, Railings & Steel Trusses',
        benefit: 'Essential anti-corrosion base coat preventing rust bleed-through.',
      },
    ],
    defaultColorId: 'pr-303',
  },
  {
    id: 'prep',
    label: 'Putty & Waterproofing',
    icon: Droplets,
    badge: 'Surface Foundation',
    headline: 'Wall Putty, Sealers & Damp-Proof Membranes',
    summary:
      'Every durable paint finish relies on what goes underneath. Stocked with leveling compounds and damp barriers for lasting adhesion.',
    finishes: [
      {
        name: 'White Cement Wall Putty',
        sheen: 'Smooth Leveler',
        bestFor: 'Freshly Plastered Interior & Exterior Walls',
        benefit: 'Fills pinholes and uneven trowel marks for a crisp, smooth topcoat.',
      },
      {
        name: 'Alkali-Resistant Primer',
        sheen: 'Penetrating Base',
        bestFor: 'New Masonry & Dark-to-Light Repaints',
        benefit: 'Seals wall porosity so colored paint stretches further without patchiness.',
      },
      {
        name: 'Polymeric Damp Barrier',
        sheen: 'Elastic Membrane',
        bestFor: 'Terraces, Parapets & Bathrooms',
        benefit: 'Creates a seamless waterproof coat against dampness and efflorescence.',
      },
    ],
    defaultColorId: 'pr-103',
  },
  {
    id: 'tools',
    label: 'Tools & Hardware',
    icon: Wrench,
    badge: 'Application Gear',
    headline: 'Brushes, Rollers, Tapes & Prep Essentials',
    summary:
      'Precision application supplies stocked on our shelves so painters and homeowners get clean edges and uniform coats from day one.',
    finishes: [
      {
        name: 'Microfiber & Foam Rollers',
        sheen: '4" to 9" Sleeves',
        bestFor: 'Large Walls, Ceilings & Wood Doors',
        benefit: 'Lint-free uniform paint release with telescoping extension pole fit.',
      },
      {
        name: 'Angled Sash Brushes & Tapes',
        sheen: 'Clean-Edge Prep',
        bestFor: 'Trim Frames, Skirting & Feature Edges',
        benefit: 'Tapered synthetic bristles and sharp-line masking tapes without bleed.',
      },
      {
        name: 'Abrasive Sheets & Drop Cloths',
        sheen: 'Site Protection',
        bestFor: 'Surface Sanding & Floor Covering',
        benefit: 'Waterproof emery papers, putty blades, trays, and heavy protective sheets.',
      },
    ],
    defaultColorId: 'pr-401',
  },
];

const CURATED_FAMILIES = COLOR_FAMILIES.filter((f) => f.id !== 'all');

export default function ShopDetailsSection() {
  // 1. Aisle & Color Studio State
  const [activeAisleId, setActiveAisleId] = useState('interior');
  const [selectedFamily, setSelectedFamily] = useState('terracottas');
  const [selectedColorId, setSelectedColorId] = useState('pr-402');
  const [lightingMode, setLightingMode] = useState('daylight'); // 'daylight' | 'evening'
  const [previewSheen, setPreviewSheen] = useState('Matte'); // 'Matte' | 'Satin' | 'Gloss'
  const [copiedCode, setCopiedCode] = useState(false);

  // 2. Room Coverage Estimator State
  const [unit, setUnit] = useState('m');
  const [length, setLength] = useState(4.5);
  const [width, setWidth] = useState(3.5);
  const [height, setHeight] = useState(2.8);
  const [doors, setDoors] = useState(1);
  const [windows, setWindows] = useState(2);
  const [coats, setCoats] = useState(2);
  const [surfaceType, setSurfaceType] = useState('smooth');
  const [includeCeiling, setIncludeCeiling] = useState(false);

  const activeAisle = useMemo(
    () => STORE_AISLES.find((a) => a.id === activeAisleId) || STORE_AISLES[0],
    [activeAisleId]
  );

  const familyColors = useMemo(
    () => COLORS.filter((c) => c.family === selectedFamily),
    [selectedFamily]
  );

  const selectedColor = useMemo(
    () => COLORS.find((c) => c.id === selectedColorId) || familyColors[0] || COLORS[0],
    [selectedColorId, familyColors]
  );

  const estimate = useMemo(
    () =>
      calculatePaintCoverage({
        length,
        width,
        height,
        unit,
        doors,
        windows,
        coats,
        surfaceType,
        includeCeiling,
      }),
    [length, width, height, unit, doors, windows, coats, surfaceType, includeCeiling]
  );

  const tinBreakdown = useMemo(() => {
    const items = [];
    if (estimate.cans.can20L > 0) items.push({ size: '20L Drum', count: estimate.cans.can20L });
    if (estimate.cans.can10L > 0) items.push({ size: '10L Bucket', count: estimate.cans.can10L });
    if (estimate.cans.can4L > 0) items.push({ size: '4L Tin', count: estimate.cans.can4L });
    if (estimate.cans.can1L > 0) items.push({ size: '1L Tin', count: estimate.cans.can1L });
    return items;
  }, [estimate]);

  const handleAisleChange = (aisle) => {
    setActiveAisleId(aisle.id);
    const matchingColor = COLORS.find((c) => c.id === aisle.defaultColorId);
    if (matchingColor) {
      setSelectedFamily(matchingColor.family);
      setSelectedColorId(matchingColor.id);
    }
  };

  const handleFamilyChange = (familyId) => {
    setSelectedFamily(familyId);
    const firstInFamily = COLORS.find((c) => c.family === familyId);
    if (firstInFamily) setSelectedColorId(firstInFamily.id);
  };

  const handleCopyShade = () => {
    navigator.clipboard?.writeText(`${selectedColor.name} (${selectedColor.code} · ${selectedColor.hex})`);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleResetEstimator = () => {
    setLength(4.5);
    setWidth(3.5);
    setHeight(2.8);
    setDoors(1);
    setWindows(2);
    setCoats(2);
    setSurfaceType('smooth');
    setIncludeCeiling(false);
  };

  const handleUnitSwitch = (nextUnit) => {
    if (nextUnit === unit) return;
    const factor = nextUnit === 'ft' ? 1 / 0.3048 : 0.3048;
    setUnit(nextUnit);
    setLength(Math.max(1, Math.round(length * factor * 10) / 10));
    setWidth(Math.max(1, Math.round(width * factor * 10) / 10));
    setHeight(Math.max(1, Math.round(height * factor * 10) / 10));
  };

  const scrollToContact = () => {
    const el = document.getElementById('contact');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const textColor = getContrastTextColor(selectedColor.hex);
  const subtleTextColor = getSubtleContrastTextColor(selectedColor.hex);

  return (
    <section
      id="shop"
      className="py-20 sm:py-28 bg-gradient-to-br from-[#FBF8F5] via-white to-[#F5EDE8] relative overflow-hidden"
    >
      {/* Subtle ambient glow accents */}
      <div
        className="absolute -top-36 -right-36 w-[540px] h-[540px] rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(130,20,0,0.06) 0%, rgba(130,20,0,0) 70%)',
        }}
        aria-hidden="true"
      />
      <div
        className="absolute bottom-10 -left-36 w-[440px] h-[440px] rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(224,90,62,0.07) 0%, rgba(224,90,62,0) 70%)',
        }}
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-16">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-paint-border text-xs font-bold text-paint-charcoal shadow-2xs">
            <PaintBucket className="w-3.5 h-3.5 text-paint-terracotta" />
            <span>Inside Our Paint Store &amp; Tinting Studio</span>
          </div>

          <h2 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl text-paint-charcoal tracking-tight">
            What’s On Our Shelves
          </h2>

          <div className="w-12 h-1 bg-gradient-to-r from-paint-terracotta to-paint-sunshine rounded-full mx-auto" />

          <p className="text-base sm:text-lg text-paint-muted leading-relaxed">
            Explore the paints, finishes, waterproofing systems, and tools available in-store—test hues under different lighting, and calculate exact litres for your room.
          </p>
        </div>

        {/* ============================================================
            MODULE 1: Interactive Store Shelves + Live Color/Finish Tester
            ============================================================ */}
        <div className="space-y-6">
          {/* Interactive Aisle Switcher Pills */}
          <div className="flex items-center justify-start lg:justify-center gap-2 overflow-x-auto pb-2 custom-scrollbar">
            {STORE_AISLES.map((aisle) => {
              const Icon = aisle.icon;
              const isActive = aisle.id === activeAisleId;
              return (
                <button
                  key={aisle.id}
                  type="button"
                  onClick={() => handleAisleChange(aisle)}
                  className={`relative px-4 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 shrink-0 transition-colors ${
                    isActive
                      ? 'text-white'
                      : 'bg-white text-paint-charcoal border border-paint-border hover:border-paint-terracotta/40 hover:bg-paint-surfaceAlt'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="shop-aisle-pill"
                      className="absolute inset-0 rounded-2xl bg-gradient-to-r from-[#821400] to-[#B01E00] shadow-md z-0"
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                    />
                  )}
                  <Icon className={`w-4 h-4 relative z-10 ${isActive ? 'text-white' : 'text-paint-terracotta'}`} />
                  <span className="relative z-10">{aisle.label}</span>
                </button>
              );
            })}
          </div>

          {/* Interactive Display Card (Left: Shelves & Finishes | Right: Live Hue & Sheen Tester) */}
          <div className="bg-white rounded-4xl p-6 sm:p-8 lg:p-10 border border-paint-border shadow-card ring-1 ring-paint-border/40 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
            {/* Left Column (7 cols): Aisle Details & Sheen/Product Breakdown */}
            <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeAisle.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-6"
                >
                  <div className="space-y-2.5">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-paint-surfaceAlt border border-paint-border text-[11px] font-bold text-paint-terracotta uppercase tracking-wider">
                      <Layers className="w-3.5 h-3.5" />
                      <span>{activeAisle.badge}</span>
                    </span>

                    <h3 className="font-display font-extrabold text-2xl sm:text-3xl text-paint-charcoal">
                      {activeAisle.headline}
                    </h3>

                    <p className="text-sm text-paint-muted leading-relaxed">
                      {activeAisle.summary}
                    </p>
                  </div>

                  {/* 3 Product / Finish Cards inside this aisle */}
                  <div className="space-y-3">
                    {activeAisle.finishes.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-4 sm:p-5 rounded-3xl bg-paint-surfaceAlt/80 border border-paint-border hover:border-paint-terracotta/40 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1 flex-1">
                          <div className="flex items-center flex-wrap gap-2">
                            <span className="font-display font-bold text-sm sm:text-base text-paint-charcoal flex items-center gap-1.5">
                              <CheckCircle2 className="w-4 h-4 text-paint-terracotta shrink-0" />
                              {item.name}
                            </span>
                            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-white border border-paint-border text-paint-charcoal">
                              {item.sheen}
                            </span>
                          </div>
                          <p className="text-xs text-paint-muted leading-relaxed pl-6">
                            {item.benefit}
                          </p>
                        </div>

                        <div className="sm:text-right shrink-0 pl-6 sm:pl-0">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-paint-muted block">
                            Ideal For
                          </span>
                          <span className="text-xs font-bold text-paint-charcoal">
                            {item.bestFor}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>

              <div className="pt-4 border-t border-paint-border flex flex-wrap items-center justify-between gap-3 text-xs">
                <span className="text-paint-muted">
                  Custom tinting available in-store across every finish category.
                </span>
                <button
                  type="button"
                  onClick={scrollToContact}
                  className="font-bold text-paint-terracotta hover:underline inline-flex items-center gap-1 group"
                >
                  <span>Ask about stock &amp; custom shades</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>

            {/* Right Column (5 cols): Interactive Live Wall Shade & Sheen Studio */}
            <div className="lg:col-span-5 bg-paint-surfaceAlt rounded-3xl p-5 sm:p-6 border border-paint-border flex flex-col justify-between space-y-5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-paint-terracotta" />
                  <span className="text-xs font-bold uppercase tracking-wider text-paint-charcoal">
                    Interactive Shade &amp; Sheen Tester
                  </span>
                </div>

                {/* Lighting Switch */}
                <div className="inline-flex bg-white p-0.5 rounded-xl border border-paint-border text-[11px]">
                  <button
                    type="button"
                    onClick={() => setLightingMode('daylight')}
                    className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 transition-all ${
                      lightingMode === 'daylight'
                        ? 'bg-paint-charcoal text-white'
                        : 'text-paint-muted hover:text-paint-charcoal'
                    }`}
                  >
                    <Sun className="w-3 h-3" />
                    <span>Day</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightingMode('evening')}
                    className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 transition-all ${
                      lightingMode === 'evening'
                        ? 'bg-paint-charcoal text-white'
                        : 'text-paint-muted hover:text-paint-charcoal'
                    }`}
                  >
                    <Moon className="w-3 h-3" />
                    <span>Lamp</span>
                  </button>
                </div>
              </div>

              {/* Dynamic Wall Paint Swatch Preview Card */}
              <div
                className="relative rounded-3xl p-5 sm:p-6 min-h-[210px] flex flex-col justify-between overflow-hidden shadow-md border border-black/10 transition-colors duration-500"
                style={{ backgroundColor: selectedColor.hex }}
              >
                {/* Warm evening lamp ambient overlay */}
                <div
                  className="absolute inset-0 pointer-events-none transition-opacity duration-500"
                  style={{
                    background:
                      'radial-gradient(circle at 80% 20%, rgba(255, 200, 110, 0.34), rgba(20, 10, 5, 0.25))',
                    opacity: lightingMode === 'evening' ? 1 : 0,
                  }}
                />

                {/* Sheen specular reflection gradient based on selected finish */}
                <div
                  className="absolute inset-0 pointer-events-none transition-opacity duration-500"
                  style={{
                    background:
                      previewSheen === 'Gloss'
                        ? 'linear-gradient(125deg, rgba(255,255,255,0.34) 0%, rgba(255,255,255,0.06) 35%, transparent 65%)'
                        : previewSheen === 'Satin'
                        ? 'linear-gradient(125deg, rgba(255,255,255,0.16) 0%, transparent 55%)'
                        : 'none',
                  }}
                />

                {/* Top Meta */}
                <div className="relative z-10 flex items-start justify-between gap-2">
                  <div>
                    <span
                      className="text-[10px] font-mono font-bold uppercase tracking-widest block"
                      style={{ color: subtleTextColor }}
                    >
                      {selectedColor.code} · LRV {selectedColor.lrv}%
                    </span>
                    <h4
                      className="font-display font-extrabold text-xl sm:text-2xl leading-tight mt-0.5"
                      style={{ color: textColor }}
                    >
                      {selectedColor.name}
                    </h4>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopyShade}
                    className="px-2.5 py-1.5 rounded-xl bg-black/20 hover:bg-black/35 backdrop-blur-sm text-white text-[11px] font-bold flex items-center gap-1 transition-colors shrink-0"
                    title="Copy shade code"
                  >
                    {copiedCode ? <Check className="w-3 h-3 text-emerald-300" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedCode ? 'Copied' : selectedColor.hex}</span>
                  </button>
                </div>

                {/* Bottom Architectural Wall Molding Detail & Undertone */}
                <div className="relative z-10 space-y-2 pt-4">
                  <p className="text-xs leading-snug" style={{ color: subtleTextColor }}>
                    {selectedColor.undertone}
                  </p>
                  <div className="flex items-center justify-between pt-2 border-t border-white/15">
                    <span className="text-[11px] font-semibold" style={{ color: textColor }}>
                      Mood: {selectedColor.mood}
                    </span>
                    <span
                      className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-md bg-black/15"
                      style={{ color: textColor }}
                    >
                      {previewSheen}
                    </span>
                  </div>
                </div>
              </div>

              {/* Sheen Preview Selector */}
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-paint-charcoal">Sheen Feel:</span>
                <div className="inline-flex bg-white p-1 rounded-xl border border-paint-border gap-1">
                  {['Matte', 'Satin', 'Gloss'].map((sheen) => (
                    <button
                      key={sheen}
                      type="button"
                      onClick={() => setPreviewSheen(sheen)}
                      className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-all ${
                        previewSheen === sheen
                          ? 'bg-paint-terracotta text-white shadow-2xs'
                          : 'text-paint-muted hover:text-paint-charcoal'
                      }`}
                    >
                      {sheen}
                    </button>
                  ))}
                </div>
              </div>

              {/* Color Family Dots + Individual Swatch Selector */}
              <div className="space-y-3 pt-1">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
                  {CURATED_FAMILIES.map((fam) => {
                    const isFamActive = fam.id === selectedFamily;
                    return (
                      <button
                        key={fam.id}
                        type="button"
                        onClick={() => handleFamilyChange(fam.id)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 flex items-center gap-1.5 border transition-all ${
                          isFamActive
                            ? 'bg-paint-charcoal text-white border-paint-charcoal'
                            : 'bg-white text-paint-muted border-paint-border hover:text-paint-charcoal'
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-black/10 shrink-0"
                          style={{ backgroundColor: fam.color }}
                        />
                        <span>{fam.label.split('&')[0].trim()}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Swatch Grid for Selected Family */}
                <div className="grid grid-cols-6 gap-2">
                  {familyColors.map((col) => {
                    const isSelected = col.id === selectedColor.id;
                    return (
                      <button
                        key={col.id}
                        type="button"
                        onClick={() => setSelectedColorId(col.id)}
                        className={`h-10 rounded-xl border transition-all flex items-center justify-center ${
                          isSelected
                            ? 'scale-105 ring-2 ring-paint-charcoal ring-offset-2 border-transparent shadow-sm'
                            : 'border-black/10 hover:scale-105 opacity-90 hover:opacity-100'
                        }`}
                        style={{ backgroundColor: col.hex }}
                        title={`${col.name} (${col.code})`}
                        aria-label={`Select color ${col.name}`}
                      >
                        {isSelected && (
                          <Check className="w-3.5 h-3.5" style={{ color: getContrastTextColor(col.hex) }} />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ============================================================
            MODULE 2: Smart Room Paint Quantity Estimator
            ============================================================ */}
        <div className="bg-white rounded-4xl p-6 sm:p-8 lg:p-10 border border-paint-border shadow-card ring-1 ring-paint-border/40">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 mb-6 border-b border-paint-border">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-paint-terracotta uppercase tracking-wider">
                <Calculator className="w-4 h-4" />
                <span>In-Store Planning Tool</span>
              </div>
              <h3 className="font-display font-extrabold text-2xl sm:text-3xl text-paint-charcoal">
                Room Paint Quantity Estimator
              </h3>
              <p className="text-xs sm:text-sm text-paint-muted">
                Enter your room dimensions to calculate paintable wall area, recommended litres (including a 10% cutting-in buffer), and tin breakdown.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="inline-flex bg-paint-surfaceAlt p-1 rounded-xl border border-paint-border text-xs">
                <button
                  type="button"
                  onClick={() => handleUnitSwitch('m')}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                    unit === 'm' ? 'bg-white text-paint-charcoal shadow-2xs' : 'text-paint-muted'
                  }`}
                >
                  Meters (m)
                </button>
                <button
                  type="button"
                  onClick={() => handleUnitSwitch('ft')}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                    unit === 'ft' ? 'bg-white text-paint-charcoal shadow-2xs' : 'text-paint-muted'
                  }`}
                >
                  Feet (ft)
                </button>
              </div>

              <button
                type="button"
                onClick={handleResetEstimator}
                className="p-2.5 rounded-xl bg-paint-surfaceAlt border border-paint-border text-paint-muted hover:text-paint-charcoal transition-colors"
                title="Reset estimator"
                aria-label="Reset estimator"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left Controls (7 Cols) */}
            <div className="lg:col-span-7 space-y-6">
              {/* Dimensions Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-paint-surfaceAlt border border-paint-border space-y-1.5">
                  <label className="text-[11px] font-bold text-paint-muted uppercase tracking-wider block">
                    Room Length ({unit})
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    step="0.1"
                    value={length}
                    onChange={(e) => setLength(Math.max(0.5, parseFloat(e.target.value) || 0))}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-paint-border text-sm font-bold text-paint-charcoal focus:outline-none focus:border-paint-terracotta"
                  />
                </div>

                <div className="p-4 rounded-2xl bg-paint-surfaceAlt border border-paint-border space-y-1.5">
                  <label className="text-[11px] font-bold text-paint-muted uppercase tracking-wider block">
                    Room Width ({unit})
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    step="0.1"
                    value={width}
                    onChange={(e) => setWidth(Math.max(0.5, parseFloat(e.target.value) || 0))}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-paint-border text-sm font-bold text-paint-charcoal focus:outline-none focus:border-paint-terracotta"
                  />
                </div>

                <div className="p-4 rounded-2xl bg-paint-surfaceAlt border border-paint-border space-y-1.5">
                  <label className="text-[11px] font-bold text-paint-muted uppercase tracking-wider block">
                    Wall Height ({unit})
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="40"
                    step="0.1"
                    value={height}
                    onChange={(e) => setHeight(Math.max(0.5, parseFloat(e.target.value) || 0))}
                    className="w-full px-3 py-2 rounded-xl bg-white border border-paint-border text-sm font-bold text-paint-charcoal focus:outline-none focus:border-paint-terracotta"
                  />
                </div>
              </div>

              {/* Openings & Coats */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-paint-surfaceAlt border border-paint-border space-y-1.5">
                  <label className="text-[11px] font-bold text-paint-muted uppercase tracking-wider block">
                    Doors Deducted
                  </label>
                  <div className="flex items-center justify-between bg-white rounded-xl border border-paint-border px-2 py-1.5">
                    <button
                      type="button"
                      onClick={() => setDoors((d) => Math.max(0, d - 1))}
                      className="w-7 h-7 rounded-lg bg-paint-surfaceAlt hover:bg-stone-200 font-bold text-paint-charcoal"
                    >
                      -
                    </button>
                    <span className="font-bold text-sm text-paint-charcoal">{doors}</span>
                    <button
                      type="button"
                      onClick={() => setDoors((d) => Math.min(10, d + 1))}
                      className="w-7 h-7 rounded-lg bg-paint-surfaceAlt hover:bg-stone-200 font-bold text-paint-charcoal"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-paint-surfaceAlt border border-paint-border space-y-1.5">
                  <label className="text-[11px] font-bold text-paint-muted uppercase tracking-wider block">
                    Windows Deducted
                  </label>
                  <div className="flex items-center justify-between bg-white rounded-xl border border-paint-border px-2 py-1.5">
                    <button
                      type="button"
                      onClick={() => setWindows((w) => Math.max(0, w - 1))}
                      className="w-7 h-7 rounded-lg bg-paint-surfaceAlt hover:bg-stone-200 font-bold text-paint-charcoal"
                    >
                      -
                    </button>
                    <span className="font-bold text-sm text-paint-charcoal">{windows}</span>
                    <button
                      type="button"
                      onClick={() => setWindows((w) => Math.min(15, w + 1))}
                      className="w-7 h-7 rounded-lg bg-paint-surfaceAlt hover:bg-stone-200 font-bold text-paint-charcoal"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-paint-surfaceAlt border border-paint-border space-y-1.5">
                  <label className="text-[11px] font-bold text-paint-muted uppercase tracking-wider block">
                    Number of Coats
                  </label>
                  <div className="grid grid-cols-3 gap-1 bg-white p-1 rounded-xl border border-paint-border">
                    {[1, 2, 3].map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setCoats(c)}
                        className={`py-1.5 rounded-lg text-xs font-bold transition-all ${
                          coats === c
                            ? 'bg-paint-terracotta text-white shadow-2xs'
                            : 'text-paint-muted hover:text-paint-charcoal'
                        }`}
                      >
                        {c}x
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Surface Condition & Ceiling Option */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold text-paint-muted uppercase tracking-wider block">
                    Wall Surface Type
                  </span>
                  <div className="inline-flex flex-wrap gap-1.5">
                    {[
                      { id: 'smooth', label: 'Smooth / Putty Wall' },
                      { id: 'textured', label: 'Textured / Plaster' },
                      { id: 'raw', label: 'Raw Masonry' },
                    ].map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setSurfaceType(s.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                          surfaceType === s.id
                            ? 'bg-paint-charcoal text-white border-paint-charcoal shadow-2xs'
                            : 'bg-paint-surfaceAlt text-paint-charcoal border-paint-border hover:border-paint-terracotta/40'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-paint-surfaceAlt border border-paint-border cursor-pointer select-none shrink-0">
                  <input
                    type="checkbox"
                    checked={includeCeiling}
                    onChange={(e) => setIncludeCeiling(e.target.checked)}
                    className="rounded text-paint-terracotta focus:ring-0 cursor-pointer"
                  />
                  <span className="text-xs font-bold text-paint-charcoal">Include Ceiling</span>
                </label>
              </div>
            </div>

            {/* Right Result Studio Card (5 Cols — Ink Black Contrast) */}
            <div className="lg:col-span-5 bg-gradient-to-br from-[#0D0705] via-[#1A0A07] to-[#2B1410] text-white rounded-3xl p-6 sm:p-7 flex flex-col justify-between space-y-6 relative overflow-hidden shadow-card">
              <div
                className="absolute -top-16 -right-16 w-48 h-48 rounded-full blur-3xl pointer-events-none"
                style={{ backgroundColor: 'rgba(130, 20, 0, 0.4)' }}
              />

              <div className="relative z-10 space-y-5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-paint-sunshine">
                    Estimated Requirement
                  </span>
                  <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-white/10 text-stone-200 border border-white/10">
                    Includes 10% buffer
                  </span>
                </div>

                <div className="flex items-baseline gap-2">
                  <span className="font-display font-black text-5xl sm:text-6xl text-white tracking-tight">
                    {estimate.litres}
                  </span>
                  <span className="font-display font-bold text-xl text-paint-sunshine">
                    Litres
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/10 text-xs">
                  <div>
                    <span className="text-stone-400 block">Net Paintable Area</span>
                    <span className="font-mono font-bold text-white text-sm">{estimate.wallArea} m²</span>
                  </div>
                  <div>
                    <span className="text-stone-400 block">Total ({coats} {coats === 1 ? 'coat' : 'coats'})</span>
                    <span className="font-mono font-bold text-white text-sm">{estimate.totalAreaToCover} m²</span>
                  </div>
                </div>

                {/* Recommended Tin Mix */}
                <div className="space-y-2 pt-2 border-t border-white/10">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-stone-300 flex items-center gap-1.5">
                    <Package className="w-3.5 h-3.5 text-paint-sunshine" />
                    <span>Suggested Tin Combination</span>
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {tinBreakdown.map((tin) => (
                      <span
                        key={tin.size}
                        className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 text-xs font-bold text-white"
                      >
                        {tin.count} × {tin.size}
                      </span>
                    ))}
                  </div>
                  {estimate.primerLitres > 0 && (
                    <p className="text-[11px] text-amber-300/90 pt-1">
                      + Recommended primer base: ~{estimate.primerLitres}L before topcoat
                    </p>
                  )}
                </div>
              </div>

              <div className="relative z-10 pt-2">
                <button
                  type="button"
                  onClick={scrollToContact}
                  className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-[#821400] to-[#B01E00] hover:from-[#5E0E00] hover:to-[#821400] text-white text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-lg"
                >
                  <span>Reserve Paint &amp; Supplies</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
