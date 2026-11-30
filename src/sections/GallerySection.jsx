import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  ZoomIn,
  X,
  Sparkles,
} from 'lucide-react';
import {
  getGalleryPhotos,
  GALLERY_PREVIEW_SLOTS,
} from '../services/galleryService';

export default function GallerySection() {
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const trackRef = useRef(null);
  const dragState = useRef({ isDown: false, startX: 0, scrollLeft: 0, dragged: false });
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function loadGallery() {
      try {
        const items = await getGalleryPhotos();
        if (mounted) setPhotos(items);
      } catch (err) {
        console.warn('[GallerySection] Failed to load gallery:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    loadGallery();
    return () => {
      mounted = false;
    };
  }, []);

  const hasLivePhotos = photos.length > 0;

  const categories = useMemo(() => {
    if (!hasLivePhotos) return ['All'];
    const unique = Array.from(
      new Set(photos.map((p) => p.category).filter((c) => c && c !== 'All'))
    );
    return ['All', ...unique];
  }, [photos, hasLivePhotos]);

  const displayedItems = useMemo(() => {
    if (!hasLivePhotos) return GALLERY_PREVIEW_SLOTS;
    if (selectedCategory === 'All') return photos;
    return photos.filter((p) => p.category === selectedCategory);
  }, [photos, hasLivePhotos, selectedCategory]);

  const updateScrollButtons = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 8);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 8);
  }, []);

  useEffect(() => {
    updateScrollButtons();
    const el = trackRef.current;
    if (!el) return;

    const handleResize = () => updateScrollButtons();
    window.addEventListener('resize', handleResize);
    let observer;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(updateScrollButtons);
      observer.observe(el);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      observer?.disconnect();
    };
  }, [displayedItems.length, loading, updateScrollButtons]);

  const scrollTrack = useCallback((direction) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(300, Math.round(el.clientWidth * 0.72));
    el.scrollBy({
      left: direction === 'left' ? -step : step,
      behavior: 'smooth',
    });
  }, []);

  // Mouse drag-to-scroll handlers (uses clientX and disables smooth/snap mid-drag)
  const handleMouseDown = (e) => {
    const el = trackRef.current;
    if (!el) return;
    el.style.scrollBehavior = 'auto';
    el.style.scrollSnapType = 'none';
    dragState.current = {
      isDown: true,
      startX: e.clientX,
      scrollLeft: el.scrollLeft,
      dragged: false,
    };
  };

  const handleMouseMove = (e) => {
    if (!dragState.current.isDown) return;
    const el = trackRef.current;
    if (!el) return;
    const delta = e.clientX - dragState.current.startX;
    if (Math.abs(delta) > 6) {
      dragState.current.dragged = true;
    }
    el.scrollLeft = dragState.current.scrollLeft - delta;
  };

  const handleMouseUpOrLeave = () => {
    if (!dragState.current.isDown) return;
    dragState.current.isDown = false;
    const el = trackRef.current;
    if (el) {
      el.style.scrollBehavior = '';
      el.style.scrollSnapType = '';
    }
  };

  // Lightbox keyboard navigation (live photos only)
  useEffect(() => {
    if (lightboxIndex === null || !hasLivePhotos) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + displayedItems.length) % displayedItems.length
        );
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % displayedItems.length
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, hasLivePhotos, displayedItems.length]);

  const activeLightboxPhoto =
    hasLivePhotos && lightboxIndex !== null ? displayedItems[lightboxIndex] : null;

  return (
    <section
      id="gallery"
      className="py-20 sm:py-28 bg-gradient-to-b from-paint-surfaceAlt/60 via-white to-[#FBF8F5] relative border-t border-paint-border overflow-hidden"
    >
      {/* Subtle ambient background glow */}
      <div
        className="absolute -top-32 -left-32 w-[460px] h-[460px] rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(130,20,0,0.06) 0%, rgba(130,20,0,0) 70%)',
        }}
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-32 -right-32 w-[460px] h-[460px] rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(224,90,62,0.07) 0%, rgba(224,90,62,0) 70%)',
        }}
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-paint-border text-xs font-bold text-paint-charcoal shadow-2xs">
            <Camera className="w-3.5 h-3.5 text-paint-terracotta" />
            <span>Our Work &amp; Studio Showcase</span>
          </div>

          <h2 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl text-paint-charcoal tracking-tight">
            Project &amp; Shop Gallery
          </h2>

          <div className="w-12 h-1 bg-gradient-to-r from-paint-terracotta to-paint-sunshine rounded-full mx-auto" />

          <p className="text-base sm:text-lg text-paint-muted leading-relaxed">
            Browse photos from our completed interior finishes, 3D wall art, decorative murals, and
            our Myloor paint workshop. Scroll left or right to explore.
          </p>
        </div>

        {/* Controls Bar: Categories / Status + Left / Right Scroll Arrows */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-paint-border/80">
          {hasLivePhotos ? (
            <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scrollbar">
              {categories.map((cat) => {
                const isActive = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat);
                      trackRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
                    }}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold shrink-0 transition-all ${
                      isActive
                        ? 'bg-paint-terracotta text-white shadow-xs'
                        : 'bg-white text-paint-muted border border-paint-border hover:text-paint-charcoal'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-paint-border text-xs font-semibold text-paint-muted self-start sm:self-auto">
              <Sparkles className="w-3.5 h-3.5 text-paint-terracotta shrink-0" />
              <span>Gallery frames ready — shop &amp; project photos will be added soon</span>
            </div>
          )}

          {/* Left & Right Scroll Controls */}
          <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
            <span className="text-[11px] font-medium text-paint-muted">
              {hasLivePhotos
                ? `${displayedItems.length} photo${displayedItems.length !== 1 ? 's' : ''}`
                : 'Swipe or scroll horizontally'}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollTrack('left')}
                disabled={!canScrollLeft}
                aria-label="Scroll gallery left"
                className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all ${
                  canScrollLeft
                    ? 'bg-white border-paint-border text-paint-charcoal hover:bg-paint-terracotta hover:text-white hover:border-paint-terracotta shadow-2xs cursor-pointer'
                    : 'bg-paint-surfaceAlt/60 border-paint-border/60 text-paint-muted/40 cursor-not-allowed'
                }`}
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => scrollTrack('right')}
                disabled={!canScrollRight}
                aria-label="Scroll gallery right"
                className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all ${
                  canScrollRight
                    ? 'bg-white border-paint-border text-paint-charcoal hover:bg-paint-terracotta hover:text-white hover:border-paint-terracotta shadow-2xs cursor-pointer'
                    : 'bg-paint-surfaceAlt/60 border-paint-border/60 text-paint-muted/40 cursor-not-allowed'
                }`}
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Horizontal Left-Right Scrollable Track */}
        <div className="relative group/gallery">
          {/* Desktop Floating Left Arrow */}
          {canScrollLeft && (
            <button
              type="button"
              onClick={() => scrollTrack('left')}
              aria-label="Previous photos"
              className="hidden md:flex absolute left-3 top-[38%] -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white/95 backdrop-blur-md border border-paint-border text-paint-charcoal shadow-card hover:bg-paint-terracotta hover:text-white hover:border-paint-terracotta transition-all items-center justify-center"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}

          {/* Desktop Floating Right Arrow */}
          {canScrollRight && (
            <button
              type="button"
              onClick={() => scrollTrack('right')}
              aria-label="Next photos"
              className="hidden md:flex absolute right-3 top-[38%] -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white/95 backdrop-blur-md border border-paint-border text-paint-charcoal shadow-card hover:bg-paint-terracotta hover:text-white hover:border-paint-terracotta transition-all items-center justify-center"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}

          {loading ? (
            <div className="flex gap-5 sm:gap-6 overflow-x-hidden pb-4">
              {[1, 2, 3, 4].map((skeleton) => (
                <div
                  key={skeleton}
                  className="shrink-0 w-[82vw] sm:w-[340px] lg:w-[360px] rounded-3xl bg-white border border-paint-border p-4 space-y-3 animate-pulse"
                >
                  <div className="w-full aspect-[4/3] rounded-2xl bg-paint-surfaceAlt" />
                  <div className="h-4 bg-paint-surfaceAlt rounded w-2/3" />
                  <div className="h-3 bg-paint-surfaceAlt rounded w-full" />
                </div>
              ))}
            </div>
          ) : (
            <div
              ref={trackRef}
              onScroll={updateScrollButtons}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUpOrLeave}
              onMouseLeave={handleMouseUpOrLeave}
              className="flex gap-5 sm:gap-6 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-5 pt-1 custom-scrollbar select-none cursor-grab active:cursor-grabbing"
              role="region"
              aria-label="Horizontally scrollable photo gallery"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'ArrowLeft') scrollTrack('left');
                if (e.key === 'ArrowRight') scrollTrack('right');
              }}
            >
              {hasLivePhotos
                ? displayedItems.map((photo, index) => (
                    <motion.article
                      key={photo.id}
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.25) }}
                      onClick={() => {
                        if (dragState.current.dragged) return;
                        setLightboxIndex(index);
                      }}
                      className="shrink-0 snap-start w-[82vw] sm:w-[340px] lg:w-[360px] bg-white rounded-3xl overflow-hidden border border-paint-border shadow-soft hover:shadow-card-hover transition-all duration-300 group flex flex-col cursor-pointer"
                    >
                      <div className="relative aspect-[4/3] w-full overflow-hidden bg-paint-surfaceAlt">
                        <img
                          src={photo.imageUrl}
                          alt={photo.title}
                          loading="lazy"
                          draggable={false}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />

                        {photo.category && photo.category !== 'All' && (
                          <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-sm text-[10px] font-bold uppercase tracking-wider text-paint-charcoal border border-paint-border shadow-2xs">
                            {photo.category}
                          </span>
                        )}

                        <span className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/45 backdrop-blur-sm text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <ZoomIn className="w-4 h-4" />
                        </span>
                      </div>

                      <div className="p-5 flex-1 flex flex-col justify-between space-y-1.5">
                        <h3 className="font-display font-bold text-base sm:text-lg text-paint-charcoal leading-snug line-clamp-1">
                          {photo.title}
                        </h3>
                        {photo.caption && (
                          <p className="text-xs text-paint-muted leading-relaxed line-clamp-2">
                            {photo.caption}
                          </p>
                        )}
                      </div>
                    </motion.article>
                  ))
                : displayedItems.map((slot, index) => (
                    <motion.article
                      key={slot.id}
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.25) }}
                      className="shrink-0 snap-start w-[82vw] sm:w-[340px] lg:w-[360px] bg-white rounded-3xl overflow-hidden border border-paint-border shadow-soft hover:shadow-card transition-all duration-300 flex flex-col"
                    >
                      {/* Clean Framed Placeholder Visual */}
                      <div
                        className="relative aspect-[4/3] w-full p-5 flex flex-col justify-between overflow-hidden border-b border-paint-border"
                        style={{
                          background: `linear-gradient(135deg, ${slot.accentFrom}14 0%, #FBF8F5 55%, ${slot.accentTo}18 100%)`,
                        }}
                      >
                        <div className="flex items-center justify-between gap-2 relative z-10">
                          <span className="px-2.5 py-1 rounded-full bg-white/95 border border-paint-border text-[10px] font-bold uppercase tracking-wider text-paint-charcoal shadow-2xs">
                            {slot.category}
                          </span>
                          <span className="text-[10px] font-mono font-bold text-paint-muted bg-white/85 px-2 py-0.5 rounded-md border border-paint-border">
                            Photo {slot.slotNumber}
                          </span>
                        </div>

                        <div className="relative z-10 flex flex-col items-center justify-center text-center my-auto space-y-2 py-4">
                          <div className="w-12 h-12 rounded-2xl bg-white border border-paint-border shadow-2xs flex items-center justify-center text-paint-terracotta">
                            <ImagePlus className="w-5 h-5" />
                          </div>
                          <span className="text-[11px] font-bold uppercase tracking-wider text-paint-charcoal/80">
                            Photo Coming Soon
                          </span>
                        </div>

                        <div className="relative z-10 text-center">
                          <span className="text-[10px] text-paint-muted font-medium">
                            Admin uploads will display here
                          </span>
                        </div>
                      </div>

                      <div className="p-5 flex-1 flex flex-col justify-between space-y-1.5">
                        <h3 className="font-display font-bold text-base sm:text-lg text-paint-charcoal leading-snug">
                          {slot.title}
                        </h3>
                        <p className="text-xs text-paint-muted leading-relaxed">
                          {slot.caption}
                        </p>
                      </div>
                    </motion.article>
                  ))}
            </div>
          )}
        </div>
      </div>

      {/* Full-Screen Photo Lightbox Modal (for uploaded photos) */}
      <AnimatePresence>
        {activeLightboxPhoto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIndex(null)}
            className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label={activeLightboxPhoto.title}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl w-full bg-white rounded-3xl overflow-hidden shadow-floating border border-white/20"
            >
              {/* Close button */}
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close photo viewer"
                className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Image stage with prev/next buttons */}
              <div className="relative bg-stone-950 flex items-center justify-center min-h-[260px] max-h-[72vh]">
                <img
                  src={activeLightboxPhoto.imageUrl}
                  alt={activeLightboxPhoto.title}
                  className="max-h-[72vh] w-full object-contain"
                />

                {displayedItems.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIndex(
                          (prev) => (prev - 1 + displayedItems.length) % displayedItems.length
                        )
                      }
                      aria-label="Previous photo"
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black/85 text-white flex items-center justify-center transition-colors"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIndex((prev) => (prev + 1) % displayedItems.length)
                      }
                      aria-label="Next photo"
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black/85 text-white flex items-center justify-center transition-colors"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>

              {/* Caption Footer */}
              <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    {activeLightboxPhoto.category && activeLightboxPhoto.category !== 'All' && (
                      <span className="px-2.5 py-0.5 rounded-full bg-paint-surfaceAlt border border-paint-border text-[10px] font-bold uppercase tracking-wider text-paint-terracotta">
                        {activeLightboxPhoto.category}
                      </span>
                    )}
                    <h3 className="font-display font-bold text-lg text-paint-charcoal">
                      {activeLightboxPhoto.title}
                    </h3>
                  </div>
                  {activeLightboxPhoto.caption && (
                    <p className="text-xs sm:text-sm text-paint-muted">
                      {activeLightboxPhoto.caption}
                    </p>
                  )}
                </div>
                <span className="text-xs font-mono font-bold text-paint-muted shrink-0">
                  {lightboxIndex + 1} / {displayedItems.length}
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
