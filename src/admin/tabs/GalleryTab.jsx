import React, { useState, useEffect, useRef } from 'react';
import {
  Camera,
  Plus,
  Trash2,
  Edit,
  Upload,
  Link2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  Image as ImageIcon,
  X,
} from 'lucide-react';
import {
  getGalleryPhotos,
  addGalleryPhoto,
  updateGalleryPhoto,
  deleteGalleryPhoto,
  GALLERY_CATEGORIES,
} from '../../services/galleryService';

const PRESET_CATEGORIES = GALLERY_CATEGORIES.filter((c) => c !== 'All');

export default function GalleryTab({ onDataChange }) {
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterCat, setFilterCat] = useState('All');

  // Form modal/panel state
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [uploadMode, setUploadMode] = useState('file'); // 'file' | 'url'
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(PRESET_CATEGORIES[0]);
  const [caption, setCaption] = useState('');
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null); // { type: 'success'|'error', text }
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const fileInputRef = useRef(null);

  const fetchPhotos = async () => {
    setLoading(true);
    try {
      const data = await getGalleryPhotos();
      setPhotos(data);
    } catch (err) {
      console.error('Failed to load gallery photos:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPhotos();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setSelectedFile(null);
    setPreviewUrl('');
    setImageUrlInput('');
    setTitle('');
    setCategory(PRESET_CATEGORIES[0]);
    setCaption('');
    setUploadMode('file');
  };

  const handleOpenAdd = () => {
    resetForm();
    setStatusMsg(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (photo) => {
    setEditingId(photo.id);
    setSelectedFile(null);
    setPreviewUrl(photo.imageUrl || '');
    setImageUrlInput(photo.imageUrl?.startsWith('data:') ? '' : (photo.imageUrl || ''));
    setTitle(photo.title || '');
    setCategory(photo.category || PRESET_CATEGORIES[0]);
    setCaption(photo.caption || '');
    setUploadMode(photo.imageUrl?.startsWith('http') ? 'url' : 'file');
    setStatusMsg(null);
    setFormOpen(true);
  };

  const handleFilePicked = (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setStatusMsg({ type: 'error', text: 'Please select a valid image file (JPG, PNG, WebP).' });
      return;
    }
    setSelectedFile(file);
    setStatusMsg(null);
    const reader = new FileReader();
    reader.onload = () => setPreviewUrl(reader.result);
    reader.readAsDataURL(file);
    if (!title.trim()) {
      const cleanName = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
      setTitle(cleanName.charAt(0).toUpperCase() + cleanName.slice(1));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMsg(null);

    if (!editingId && uploadMode === 'file' && !selectedFile) {
      setStatusMsg({ type: 'error', text: 'Please choose an image file to upload.' });
      return;
    }
    if (!editingId && uploadMode === 'url' && !imageUrlInput.trim()) {
      setStatusMsg({ type: 'error', text: 'Please enter an image URL.' });
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        const updates = await updateGalleryPhoto(editingId, {
          file: uploadMode === 'file' ? selectedFile : null,
          imageUrl: uploadMode === 'url' ? imageUrlInput : undefined,
          title,
          category,
          caption,
        });
        setPhotos((prev) =>
          prev.map((p) => (p.id === editingId ? { ...p, ...updates } : p))
        );
        setStatusMsg({ type: 'success', text: 'Photo details updated on the live gallery!' });
      } else {
        const created = await addGalleryPhoto({
          file: uploadMode === 'file' ? selectedFile : null,
          imageUrl: uploadMode === 'url' ? imageUrlInput : '',
          title,
          category,
          caption,
        });
        setPhotos((prev) => [created, ...prev]);
        setStatusMsg({ type: 'success', text: 'New photo published to the website Gallery!' });
      }

      onDataChange?.();
      resetForm();
      setFormOpen(false);
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message || 'Could not save photo.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (photo) => {
    setDeletingId(photo.id);
    try {
      await deleteGalleryPhoto(photo);
      setPhotos((prev) => prev.filter((p) => p.id !== photo.id));
      setConfirmDeleteId(null);
      setStatusMsg({ type: 'success', text: 'Photo deleted from Gallery.' });
      onDataChange?.();
    } catch (err) {
      setStatusMsg({ type: 'error', text: 'Error deleting photo: ' + err.message });
    } finally {
      setDeletingId(null);
    }
  };

  const categoriesInUse = ['All', ...Array.from(new Set([...PRESET_CATEGORIES, ...photos.map((p) => p.category).filter((c) => c && c !== 'All')]))];
  const filteredPhotos = filterCat === 'All' ? photos : photos.filter((p) => p.category === filterCat);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-extrabold text-2xl text-paint-charcoal flex items-center gap-2">
            <Camera className="w-6 h-6 text-paint-terracotta" />
            <span>Gallery Photo Manager ({photos.length})</span>
          </h2>
          <p className="text-xs text-paint-muted mt-0.5">
            Upload work photos, shop snapshots, 3D wall art &amp; murals, or remove outdated images. Changes show live in the Gallery section.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => (formOpen ? setFormOpen(false) : handleOpenAdd())}
            className="px-4 py-2.5 rounded-xl bg-paint-terracotta hover:bg-[#5E0E00] text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-2xs"
          >
            {formOpen ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            <span>{formOpen ? 'Close Form' : 'Add Photo'}</span>
          </button>

          <button
            type="button"
            onClick={fetchPhotos}
            className="px-3 py-2.5 rounded-xl bg-white border border-paint-border text-xs font-bold text-paint-charcoal hover:bg-paint-surfaceAlt flex items-center gap-1.5 transition-colors"
            title="Refresh photos"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {statusMsg && (
        <div
          className={`p-3.5 rounded-2xl border text-xs font-bold flex items-center gap-2 ${
            statusMsg.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          {statusMsg.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Add / Edit Photo Form */}
      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-3xl p-6 sm:p-8 border-2 border-paint-terracotta/30 shadow-card space-y-5"
        >
          <div className="flex items-center justify-between pb-3 border-b border-paint-border">
            <h3 className="font-display font-bold text-base text-paint-charcoal">
              {editingId ? 'Edit Gallery Photo' : 'Add New Gallery Photo'}
            </h3>
            <button
              type="button"
              onClick={() => {
                setFormOpen(false);
                resetForm();
              }}
              className="text-xs font-bold text-paint-muted hover:text-paint-charcoal"
            >
              Cancel
            </button>
          </div>

          {/* Mode Toggle: Upload File vs Paste URL */}
          <div className="inline-flex bg-paint-surfaceAlt p-1 rounded-xl border border-paint-border text-xs">
            <button
              type="button"
              onClick={() => setUploadMode('file')}
              className={`px-3.5 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all ${
                uploadMode === 'file' ? 'bg-white text-paint-charcoal shadow-2xs' : 'text-paint-muted'
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Photo File</span>
            </button>
            <button
              type="button"
              onClick={() => setUploadMode('url')}
              className={`px-3.5 py-1.5 rounded-lg font-bold flex items-center gap-1.5 transition-all ${
                uploadMode === 'url' ? 'bg-white text-paint-charcoal shadow-2xs' : 'text-paint-muted'
              }`}
            >
              <Link2 className="w-3.5 h-3.5" />
              <span>Paste Image URL</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: File / URL Input & Preview */}
            <div className="lg:col-span-5 space-y-3">
              {uploadMode === 'file' ? (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const f = e.dataTransfer.files?.[0];
                    if (f) handleFilePicked(f);
                  }}
                  className="border-2 border-dashed border-paint-border hover:border-paint-terracotta rounded-2xl p-4 text-center cursor-pointer bg-paint-surfaceAlt/50 transition-colors"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFilePicked(e.target.files?.[0])}
                    className="hidden"
                  />
                  {previewUrl ? (
                    <div className="space-y-2">
                      <img
                        src={previewUrl}
                        alt="Preview"
                        className="w-full aspect-[4/3] object-cover rounded-xl border border-paint-border"
                      />
                      <span className="text-[11px] font-bold text-paint-terracotta block">
                        Click or drop a different photo to replace
                      </span>
                    </div>
                  ) : (
                    <div className="py-10 space-y-2">
                      <Upload className="w-8 h-8 mx-auto text-paint-terracotta" />
                      <p className="text-xs font-bold text-paint-charcoal">
                        Click to choose a photo or drag &amp; drop
                      </p>
                      <p className="text-[11px] text-paint-muted">
                        JPG, PNG, or WebP — automatically optimized for fast loading
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-paint-charcoal block">Image URL *</label>
                    <input
                      type="url"
                      value={imageUrlInput}
                      onChange={(e) => {
                        setImageUrlInput(e.target.value);
                        setPreviewUrl(e.target.value);
                      }}
                      placeholder="https://example.com/photo.jpg"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta"
                    />
                  </div>
                  {previewUrl && (
                    <img
                      src={previewUrl}
                      alt="URL preview"
                      className="w-full aspect-[4/3] object-cover rounded-2xl border border-paint-border bg-paint-surfaceAlt"
                    />
                  )}
                </div>
              )}
            </div>

            {/* Right: Metadata Fields */}
            <div className="lg:col-span-7 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-paint-charcoal block">Photo Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Living Hall 3D Textured Wall — Myloor"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-paint-charcoal block">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta"
                >
                  {PRESET_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-paint-charcoal block">
                  Caption / Project Details (Optional)
                </label>
                <textarea
                  rows={3}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Short description of colors, finishes, or work done..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-xl bg-paint-terracotta hover:bg-[#5E0E00] text-white text-xs font-bold flex items-center gap-2 shadow-sm transition-all disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Uploading &amp; Saving...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{editingId ? 'Save Changes' : 'Publish Photo'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {categoriesInUse.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilterCat(cat)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold shrink-0 transition-all ${
              filterCat === cat
                ? 'bg-paint-charcoal text-white shadow-2xs'
                : 'bg-white text-paint-muted border border-paint-border hover:text-paint-charcoal'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Photos Grid */}
      {loading ? (
        <div className="py-20 text-center text-xs text-paint-muted flex items-center justify-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-paint-terracotta" />
          <span>Loading gallery photos...</span>
        </div>
      ) : filteredPhotos.length === 0 ? (
        <div className="py-16 text-center rounded-3xl bg-white border border-paint-border text-xs text-paint-muted space-y-3">
          <ImageIcon className="w-10 h-10 mx-auto text-paint-terracotta/50" />
          <div className="space-y-1">
            <p className="font-bold text-sm text-paint-charcoal">
              No gallery photos uploaded yet
            </p>
            <p>Click "Add Photo" above to upload your first shop or project photo.</p>
          </div>
          {!formOpen && (
            <button
              type="button"
              onClick={handleOpenAdd}
              className="px-4 py-2 rounded-xl bg-paint-terracotta text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Upload First Photo</span>
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPhotos.map((photo) => (
            <div
              key={photo.id}
              className="bg-white rounded-3xl overflow-hidden border border-paint-border shadow-soft flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-[4/3] bg-paint-surfaceAlt">
                  <img
                    src={photo.imageUrl}
                    alt={photo.title}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-white/95 text-[10px] font-bold uppercase tracking-wider text-paint-charcoal border border-paint-border">
                    {photo.category}
                  </span>
                </div>

                <div className="p-4 space-y-1">
                  <h4 className="font-display font-bold text-sm text-paint-charcoal line-clamp-1">
                    {photo.title}
                  </h4>
                  {photo.caption && (
                    <p className="text-xs text-paint-muted line-clamp-2">{photo.caption}</p>
                  )}
                </div>
              </div>

              <div className="px-4 py-3 border-t border-paint-border bg-paint-surfaceAlt/40 flex items-center justify-between gap-2">
                {confirmDeleteId === photo.id ? (
                  <div className="flex items-center justify-between w-full gap-2">
                    <span className="text-[11px] font-bold text-red-700">Delete photo?</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={deletingId === photo.id}
                        onClick={() => handleDelete(photo)}
                        className="px-2.5 py-1 rounded-lg bg-red-600 text-white text-[11px] font-bold hover:bg-red-700 disabled:opacity-60"
                      >
                        {deletingId === photo.id ? 'Deleting...' : 'Yes, Delete'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-1 rounded-lg bg-white border border-paint-border text-[11px] font-bold text-paint-charcoal"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <span className="text-[10px] text-paint-muted">
                      {photo.createdAt ? new Date(photo.createdAt).toLocaleDateString() : 'Published'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(photo)}
                        className="px-2.5 py-1.5 rounded-lg bg-white border border-paint-border hover:bg-stone-100 text-paint-charcoal text-[11px] font-bold inline-flex items-center gap-1"
                        title="Edit photo details"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(photo.id)}
                        className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 transition-colors"
                        title="Delete photo"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
