import React, { useState, useEffect } from 'react';
import {
  Package,
  Plus,
  Trash2,
  Edit,
  Check,
  RefreshCw,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import {
  getProductsAndServices,
  addProductOrService,
  updateProductOrService,
  deleteProductOrService,
} from '../../services/productService';

const EMPTY_FORM = {
  name: '',
  subtitle: '',
  category: 'Painting Service',
  badge: '',
  iconName: 'Paintbrush',
  description: '',
  highlightsText: '',
  active: true,
};

export default function ServicesTab() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [statusMsg, setStatusMsg] = useState(null);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const data = await getProductsAndServices();
      setItems(data);
    } catch (err) {
      console.error('Failed to load services:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    setStatusMsg(null);

    const payload = {
      name: form.name.trim(),
      subtitle: form.subtitle.trim(),
      category: form.category,
      badge: form.badge.trim() || form.category,
      iconName: form.iconName,
      description: form.description.trim(),
      highlights: form.highlightsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      active: form.active,
    };

    try {
      if (editingId) {
        await updateProductOrService(editingId, payload);
        setItems((prev) =>
          prev.map((it) => (it.id === editingId ? { ...it, ...payload } : it))
        );
        setEditingId(null);
        setStatusMsg({ type: 'success', text: 'Service updated on the public website!' });
      } else {
        const created = await addProductOrService(payload);
        setItems((prev) => [...prev, created]);
        setStatusMsg({ type: 'success', text: 'New service published to the website!' });
      }
      setIsAdding(false);
      setForm(EMPTY_FORM);
    } catch (err) {
      setStatusMsg({ type: 'error', text: 'Error saving service: ' + err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (it) => {
    setEditingId(it.id);
    setForm({
      name: it.name || '',
      subtitle: it.subtitle || '',
      category: it.category || 'Painting Service',
      badge: it.badge || '',
      iconName: it.iconName || 'Paintbrush',
      description: it.description || '',
      highlightsText: Array.isArray(it.highlights) ? it.highlights.join('\n') : '',
      active: it.active !== false,
    });
    setIsAdding(true);
  };

  const handleDelete = async (id) => {
    try {
      await deleteProductOrService(id);
      setItems((prev) => prev.filter((it) => it.id !== id));
      setConfirmDeleteId(null);
      setStatusMsg({ type: 'success', text: 'Service removed.' });
    } catch (err) {
      setStatusMsg({ type: 'error', text: 'Error deleting service: ' + err.message });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-extrabold text-2xl text-paint-charcoal">
            Services &amp; Offerings ({items.length})
          </h2>
          <p className="text-xs text-paint-muted mt-0.5">
            Add, edit, hide, or remove the service cards shown live in the Services section &amp; Contact inquiry dropdown.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setIsAdding(!isAdding);
              setEditingId(null);
              setForm(EMPTY_FORM);
            }}
            className="px-4 py-2 rounded-xl bg-paint-terracotta hover:bg-[#5E0E00] text-white text-xs font-bold flex items-center gap-1.5 transition-colors shadow-2xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Offering</span>
          </button>

          <button
            type="button"
            onClick={fetchItems}
            className="px-3 py-2 rounded-xl bg-white border border-paint-border text-xs font-bold text-paint-charcoal hover:bg-paint-surfaceAlt flex items-center gap-1.5 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {statusMsg && (
        <div
          className={`p-3.5 rounded-2xl border text-xs font-bold flex items-center gap-2 ${
            statusMsg.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          {statusMsg.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-600" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Add / Edit Form Drawer/Box */}
      {isAdding && (
        <form onSubmit={handleSave} className="p-6 rounded-3xl bg-white border-2 border-paint-terracotta/40 shadow-card space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-paint-border">
            <h3 className="font-display font-bold text-base text-paint-charcoal">
              {editingId ? 'Edit Service / Offering' : 'Create New Service / Offering'}
            </h3>
            <button
              type="button"
              onClick={() => {
                setIsAdding(false);
                setEditingId(null);
              }}
              className="text-paint-muted hover:text-paint-charcoal text-xs font-bold"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-paint-charcoal block">Name *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Experienced Painters"
                className="w-full px-3 py-2 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-paint-charcoal block">Subtitle</label>
              <input
                type="text"
                value={form.subtitle}
                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                placeholder="Short one-line subtitle"
                className="w-full px-3 py-2 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-paint-charcoal block">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta"
              >
                <option value="Painting Service">Painting Service</option>
                <option value="Rentals">Rentals</option>
                <option value="Artistic Decor">Artistic Decor</option>
                <option value="Logistics">Logistics</option>
                <option value="Paint Products">Paint Products</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-paint-charcoal block">Card Badge &amp; Icon</label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={form.badge}
                  onChange={(e) => setForm({ ...form, badge: e.target.value })}
                  placeholder="Badge label"
                  className="w-full px-3 py-2 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta"
                />
                <select
                  value={form.iconName}
                  onChange={(e) => setForm({ ...form, iconName: e.target.value })}
                  className="w-full px-2.5 py-2 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta"
                >
                  <option value="Users">Painters Icon</option>
                  <option value="Wrench">Tools / Rental Icon</option>
                  <option value="Palette">Palette / Art Icon</option>
                  <option value="Box">3D Box Icon</option>
                  <option value="Truck">Delivery Truck Icon</option>
                  <option value="Paintbrush">Brush Icon</option>
                  <option value="ShieldCheck">Shield Icon</option>
                  <option value="Package">Package Icon</option>
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-paint-charcoal block">Description</label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Details about equipment specs, painter expertise, or delivery terms..."
              className="w-full px-3 py-2 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta resize-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-paint-charcoal block">Bullet Highlights (one per line)</label>
            <textarea
              rows={3}
              value={form.highlightsText}
              onChange={(e) => setForm({ ...form, highlightsText: e.target.value })}
              placeholder={"Residential interiors & exterior facades\nClean, timely execution"}
              className="w-full px-3 py-2 rounded-xl bg-paint-surfaceAlt text-xs border border-paint-border focus:outline-none focus:border-paint-terracotta resize-none"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <label className="flex items-center gap-2 text-xs font-bold text-paint-charcoal cursor-pointer">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => setForm({ ...form, active: e.target.checked })}
                className="rounded text-paint-terracotta"
              />
              <span>Show on public website</span>
            </label>

            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-xl bg-paint-terracotta hover:bg-[#5E0E00] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm disabled:opacity-60"
            >
              {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
              <span>{editingId ? 'Update Offering' : 'Save Offering'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Grid of Items */}
      {loading ? (
        <div className="py-20 text-center text-xs text-paint-muted flex items-center justify-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-paint-terracotta" />
          <span>Loading offerings...</span>
        </div>
      ) : items.length === 0 ? (
        <div className="py-16 text-center rounded-3xl bg-white border border-paint-border text-xs text-paint-muted">
          <Package className="w-8 h-8 mx-auto text-paint-muted/50 mb-2" />
          <p className="font-bold text-paint-charcoal">No offerings recorded yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((it) => (
            <div
              key={it.id}
              className="p-5 rounded-3xl bg-white border border-paint-border space-y-3 flex flex-col justify-between hover:border-paint-terracotta/40 transition-all"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-paint-terracotta bg-[#821400]/10 px-2 py-0.5 rounded-md">
                    {it.badge || it.category}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      it.active !== false ? 'bg-emerald-50 text-emerald-700' : 'bg-stone-100 text-stone-500'
                    }`}
                  >
                    {it.active !== false ? 'Visible' : 'Hidden'}
                  </span>
                </div>
                <h4 className="font-display font-bold text-base text-paint-charcoal">
                  {it.name}
                </h4>
                <p className="text-xs text-paint-muted leading-relaxed line-clamp-3">
                  {it.description}
                </p>
              </div>

              <div className="pt-3 border-t border-paint-border flex items-center justify-end gap-2">
                {confirmDeleteId === it.id ? (
                  <div className="flex items-center justify-between w-full gap-2">
                    <span className="text-[11px] font-bold text-red-700">Delete?</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleDelete(it.id)}
                        className="px-2.5 py-1 rounded-lg bg-red-600 text-white text-[11px] font-bold"
                      >
                        Yes
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-1 rounded-lg bg-paint-surfaceAlt border border-paint-border text-[11px] font-bold"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => handleEdit(it)}
                      className="p-1.5 rounded-lg bg-paint-surfaceAlt hover:bg-stone-200 text-paint-charcoal transition-colors"
                      title="Edit"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(it.id)}
                      className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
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
