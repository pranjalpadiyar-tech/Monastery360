import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { 
  Shield, Plus, Trash2, Edit3, Upload, CheckCircle, AlertCircle, X, 
  Compass, BookOpen, Layers, ArrowRight, Navigation
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { api } from '../services/api';

const monasterySchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  slug: z.string().min(2, 'Slug must be at least 2 characters').regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens'),
  sect: z.string().min(2, 'Sect is required'),
  era: z.string().min(2, 'Era is required'),
  latitude: z.coerce.number(),
  longitude: z.coerce.number(),
  address: z.string().min(5, 'Address is required'),
  timings: z.string().min(3, 'Timings are required'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  history: z.string().min(10, 'History must be at least 10 characters'),
  imageUrl: z.string().url().optional(),
  nearbyAttractionsText: z.string().optional()
});

const archiveSchema = z.object({
  title: z.string().min(2, 'Title must be at least 2 characters'),
  category: z.enum(['MANUSCRIPT', 'MURAL', 'ARTIFACT', 'PHOTO', 'DOCUMENT']),
  monasteryId: z.string().min(1, 'Please select a monastery'),
  description: z.string().min(5, 'Description is required'),
  fileUrl: z.string().url('Must be a valid URL')
});

export default function AdminDashboardPage() {
  const { user, isAdmin } = useAuthStore();
  const [monasteries, setMonasteries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState(null);

  // Modals state
  const [isMonasteryModalOpen, setIsMonasteryModalOpen] = useState(false);
  const [editingMonastery, setEditingMonastery] = useState(null);
  const [isArchiveModalOpen, setIsArchiveModalOpen] = useState(false);

  // Monastery Form
  const {
    register: registerMonastery,
    handleSubmit: handleMonasterySubmit,
    reset: resetMonasteryForm,
    formState: { errors: monasteryErrors, isSubmitting: isMonasterySubmitting }
  } = useForm({
    resolver: zodResolver(monasterySchema)
  });

  // Archive Form
  const {
    register: registerArchive,
    handleSubmit: handleArchiveSubmit,
    reset: resetArchiveForm,
    formState: { errors: archiveErrors, isSubmitting: isArchiveSubmitting }
  } = useForm({
    resolver: zodResolver(archiveSchema)
  });

  const loadData = () => {
    setLoading(true);
    api.getMonasteries()
      .then((res) => setMonasteries(res.monasteries || []))
      .catch((err) => notify('error', err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const notify = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  if (!isAdmin()) {
    return (
      <div className="bg-[#14110f] border border-[#2a221b] rounded-2xl p-12 text-center max-w-md mx-auto space-y-4">
        <Shield className="w-12 h-12 text-[#6b1426] mx-auto" />
        <h2 className="text-xl font-heading font-bold text-white">Administrator Access Required</h2>
        <p className="text-xs text-[#a89b8d]">
          This portal allows curation of sacred monasteries and digital archives. Please sign in with an administrator account.
        </p>
        <a
          href="/login"
          className="inline-block px-4 py-2 bg-[#6b1426] text-white text-xs font-semibold rounded-lg hover:bg-[#85182f]"
        >
          Sign In as Admin
        </a>
      </div>
    );
  }

  const openCreateMonastery = () => {
    setEditingMonastery(null);
    resetMonasteryForm({
      name: '',
      slug: '',
      sect: 'Nyingma',
      era: '',
      latitude: 27.3,
      longitude: 88.5,
      address: '',
      timings: '6:00 AM – 6:00 PM daily',
      description: '',
      history: '',
      imageUrl: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80',
      nearbyAttractionsText: 'Botanical Garden (2 km), Sacred Lake (15 km)'
    });
    setIsMonasteryModalOpen(true);
  };

  const openEditMonastery = (m) => {
    setEditingMonastery(m);
    const attractionsStr = (m.nearbyAttractions || [])
      .map(a => `${a.name} (${a.distance})`)
      .join(', ');

    resetMonasteryForm({
      name: m.name,
      slug: m.slug,
      sect: m.sect,
      era: m.era,
      latitude: m.latitude,
      longitude: m.longitude,
      address: m.address,
      timings: m.timings,
      description: m.description,
      history: m.history,
      imageUrl: m.images && m.images[0] ? m.images[0] : '',
      nearbyAttractionsText: attractionsStr
    });
    setIsMonasteryModalOpen(true);
  };

  const onSaveMonastery = async (data) => {
    // Parse nearby attractions text
    const attractions = (data.nearbyAttractionsText || '')
      .split(',')
      .map(s => s.trim())
      .filter(Boolean)
      .map(item => ({
        name: item,
        distance: "Nearby",
        description: `Scenic attraction near ${data.name}`
      }));

    const payload = {
      name: data.name,
      slug: data.slug,
      sect: data.sect,
      era: data.era,
      latitude: data.latitude,
      longitude: data.longitude,
      address: data.address,
      timings: data.timings,
      description: data.description,
      history: data.history,
      images: data.imageUrl ? [data.imageUrl] : [],
      nearbyAttractions: attractions.length > 0 ? attractions : (editingMonastery?.nearbyAttractions || [])
    };

    try {
      if (editingMonastery) {
        await api.updateMonastery(editingMonastery.id, payload);
        notify('success', `Monastery '${data.name}' updated successfully.`);
      } else {
        await api.createMonastery(payload);
        notify('success', `Monastery '${data.name}' created successfully.`);
      }
      setIsMonasteryModalOpen(false);
      loadData();
    } catch (err) {
      notify('error', err.message);
    }
  };

  const onDeleteMonastery = async (m) => {
    if (!window.confirm(`Are you sure you want to delete '${m.name}'? This action cannot be undone.`)) {
      return;
    }
    try {
      await api.deleteMonastery(m.id);
      notify('success', `Monastery '${m.name}' deleted.`);
      loadData();
    } catch (err) {
      notify('error', err.message);
    }
  };

  const onUploadArchive = async (data) => {
    try {
      await api.uploadArchiveItem(data);
      notify('success', `Archive item '${data.title}' created successfully.`);
      setIsArchiveModalOpen(false);
      resetArchiveForm();
    } catch (err) {
      notify('error', err.message);
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#161210] border border-[#d4af37]/30 p-6 rounded-3xl shadow-xl">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#6b1426] text-white text-[10px] font-bold uppercase tracking-wider">
            <Shield className="w-3 h-3 text-[#d4af37]" />
            Administrator Panel
          </div>
          <h1 className="text-2xl sm:text-3xl font-heading font-bold text-white">
            Monastery & Archive Management
          </h1>
          <p className="text-xs text-[#a89b8d]">
            Logged in as {user.name} ({user.email}). Manage sanctuaries, add historical photos, and curate digital archives.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={openCreateMonastery}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-[#6b1426] hover:bg-[#85182f] text-white text-xs font-semibold rounded-xl border border-[#d4af37]/40 shadow transition"
          >
            <Plus className="w-4 h-4 text-[#d4af37]" />
            <span>New Monastery</span>
          </button>

          <button
            onClick={() => setIsArchiveModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-[#d4af37] hover:bg-[#e6ca65] text-[#140e0e] text-xs font-bold rounded-xl shadow transition"
          >
            <Upload className="w-4 h-4" />
            <span>Upload Archive</span>
          </button>
        </div>
      </div>

      {/* Notifications */}
      {notification && (
        <div
          className={`p-4 rounded-xl text-xs flex items-center gap-2 border ${
            notification.type === 'error'
              ? 'bg-red-950/70 border-red-800 text-red-200'
              : 'bg-emerald-950/70 border-emerald-800 text-emerald-200'
          }`}
        >
          {notification.type === 'error' ? (
            <AlertCircle className="w-4 h-4 shrink-0" />
          ) : (
            <CheckCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Monasteries List Table */}
      <div className="bg-[#14110f] border border-[#2a221b] rounded-2xl overflow-hidden shadow-xl">
        <div className="p-5 border-b border-[#241e18] flex items-center justify-between">
          <h2 className="font-heading font-bold text-base text-white flex items-center gap-2">
            <Compass className="w-4 h-4 text-[#d4af37]" />
            Active Monasteries Database ({monasteries.length})
          </h2>
          <span className="text-xs text-[#a89b8d]">Full CRUD Controls</span>
        </div>

        {loading ? (
          <div className="p-12 text-center text-[#d4af37]">
            <Compass className="w-6 h-6 animate-spin mx-auto mb-2 opacity-75" />
            <p className="text-xs">Loading monasteries...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#1a1614] text-[#a89b8d] uppercase tracking-wider font-semibold border-b border-[#241e18]">
                <tr>
                  <th className="py-3 px-4">Name & Slug</th>
                  <th className="py-3 px-4">Sect & Era</th>
                  <th className="py-3 px-4">Coordinates</th>
                  <th className="py-3 px-4">Address</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#241e18] text-[#d8cfc4]">
                {monasteries.map((m) => (
                  <tr key={m.id || m.slug} className="hover:bg-white/[0.02]">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-white text-sm">{m.name}</div>
                      <div className="text-[11px] text-[#a89b8d]">{m.slug}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded bg-[#6b1426] text-white font-semibold text-[10px] mr-1.5">
                        {m.sect}
                      </span>
                      <span className="text-[11px] text-[#d4af37]">{m.era}</span>
                    </td>
                    <td className="py-3.5 px-4 text-[11px] font-mono text-[#a89b8d]">
                      {m.latitude?.toFixed(4)}, {m.longitude?.toFixed(4)}
                    </td>
                    <td className="py-3.5 px-4 text-[11px] max-w-[200px] truncate text-[#a89b8d]">
                      {m.address}
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        onClick={() => openEditMonastery(m)}
                        title="Edit Monastery"
                        className="p-1.5 bg-white/5 hover:bg-white/10 text-[#d4af37] rounded-lg transition"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDeleteMonastery(m)}
                        title="Delete Monastery"
                        className="p-1.5 bg-red-950/40 hover:bg-red-900 text-red-300 rounded-lg transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Monastery Create / Edit Modal */}
      {isMonasteryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
          <div className="bg-[#151210] border border-[#d4af37]/40 rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-5 my-8 shadow-2xl relative">
            <button
              onClick={() => setIsMonasteryModalOpen(false)}
              className="absolute top-4 right-4 p-2 text-[#a89b8d] hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-heading font-bold text-white">
              {editingMonastery ? `Edit '${editingMonastery.name}'` : 'Create New Monastery'}
            </h3>

            <form onSubmit={handleMonasterySubmit(onSaveMonastery)} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#d8cfc4] font-semibold mb-1">Monastery Name</label>
                  <input
                    type="text"
                    {...registerMonastery('name')}
                    placeholder="e.g. Tashiding Monastery"
                    className="w-full bg-[#1e1a17] text-white p-2.5 rounded-xl border border-[#2e261f] focus:outline-none focus:border-[#d4af37]"
                  />
                  {monasteryErrors.name && (
                    <p className="text-red-400 mt-1">{monasteryErrors.name.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-[#d8cfc4] font-semibold mb-1">Unique Slug</label>
                  <input
                    type="text"
                    {...registerMonastery('slug')}
                    placeholder="e.g. tashiding-monastery"
                    className="w-full bg-[#1e1a17] text-white p-2.5 rounded-xl border border-[#2e261f] focus:outline-none focus:border-[#d4af37]"
                  />
                  {monasteryErrors.slug && (
                    <p className="text-red-400 mt-1">{monasteryErrors.slug.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-[#d8cfc4] font-semibold mb-1">Monastic Sect</label>
                  <input
                    type="text"
                    {...registerMonastery('sect')}
                    placeholder="e.g. Nyingma or Kagyu"
                    className="w-full bg-[#1e1a17] text-white p-2.5 rounded-xl border border-[#2e261f] focus:outline-none focus:border-[#d4af37]"
                  />
                </div>

                <div>
                  <label className="block text-[#d8cfc4] font-semibold mb-1">Era / Founding Date</label>
                  <input
                    type="text"
                    {...registerMonastery('era')}
                    placeholder="e.g. 1641 AD"
                    className="w-full bg-[#1e1a17] text-white p-2.5 rounded-xl border border-[#2e261f] focus:outline-none focus:border-[#d4af37]"
                  />
                </div>

                <div>
                  <label className="block text-[#d8cfc4] font-semibold mb-1">Latitude</label>
                  <input
                    type="number"
                    step="any"
                    {...registerMonastery('latitude')}
                    className="w-full bg-[#1e1a17] text-white p-2.5 rounded-xl border border-[#2e261f] focus:outline-none focus:border-[#d4af37]"
                  />
                </div>

                <div>
                  <label className="block text-[#d8cfc4] font-semibold mb-1">Longitude</label>
                  <input
                    type="number"
                    step="any"
                    {...registerMonastery('longitude')}
                    className="w-full bg-[#1e1a17] text-white p-2.5 rounded-xl border border-[#2e261f] focus:outline-none focus:border-[#d4af37]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[#d8cfc4] font-semibold mb-1">Full Address & District</label>
                <input
                  type="text"
                  {...registerMonastery('address')}
                  placeholder="e.g. Tashiding, West Sikkim 737111"
                  className="w-full bg-[#1e1a17] text-white p-2.5 rounded-xl border border-[#2e261f] focus:outline-none focus:border-[#d4af37]"
                />
              </div>

              <div>
                <label className="block text-[#d8cfc4] font-semibold mb-1">Nearby Attractions (comma separated)</label>
                <input
                  type="text"
                  {...registerMonastery('nearbyAttractionsText')}
                  placeholder="e.g. Rabdentse Ruins (2 km), Khecheopalri Lake (28 km)"
                  className="w-full bg-[#1e1a17] text-white p-2.5 rounded-xl border border-[#2e261f] focus:outline-none focus:border-[#d4af37]"
                />
              </div>

              <div>
                <label className="block text-[#d8cfc4] font-semibold mb-1">Timings</label>
                <input
                  type="text"
                  {...registerMonastery('timings')}
                  placeholder="e.g. 6:00 AM – 6:00 PM daily"
                  className="w-full bg-[#1e1a17] text-white p-2.5 rounded-xl border border-[#2e261f] focus:outline-none focus:border-[#d4af37]"
                />
              </div>

              <div>
                <label className="block text-[#d8cfc4] font-semibold mb-1">Banner Image URL</label>
                <input
                  type="url"
                  {...registerMonastery('imageUrl')}
                  placeholder="https://..."
                  className="w-full bg-[#1e1a17] text-white p-2.5 rounded-xl border border-[#2e261f] focus:outline-none focus:border-[#d4af37]"
                />
              </div>

              <div>
                <label className="block text-[#d8cfc4] font-semibold mb-1">Brief Description</label>
                <textarea
                  rows={2}
                  {...registerMonastery('description')}
                  placeholder="Summary overview of the monastery..."
                  className="w-full bg-[#1e1a17] text-white p-2.5 rounded-xl border border-[#2e261f] focus:outline-none focus:border-[#d4af37]"
                />
              </div>

              <div>
                <label className="block text-[#d8cfc4] font-semibold mb-1">Detailed History & Lineage</label>
                <textarea
                  rows={4}
                  {...registerMonastery('history')}
                  placeholder="Detailed chronological chronicle..."
                  className="w-full bg-[#1e1a17] text-white p-2.5 rounded-xl border border-[#2e261f] focus:outline-none focus:border-[#d4af37]"
                />
              </div>

              <div className="pt-3 border-t border-[#241e18] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsMonasteryModalOpen(false)}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isMonasterySubmitting}
                  className="px-6 py-2 bg-[#6b1426] hover:bg-[#85182f] text-white font-semibold rounded-xl border border-[#d4af37]/40 shadow"
                >
                  {isMonasterySubmitting ? 'Saving...' : 'Save Monastery'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Archive Upload Modal */}
      {isArchiveModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-[#151210] border border-[#d4af37]/40 rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-5 shadow-2xl relative">
            <button
              onClick={() => setIsArchiveModalOpen(false)}
              className="absolute top-4 right-4 p-2 text-[#a89b8d] hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-heading font-bold text-white flex items-center gap-2">
              <Upload className="w-5 h-5 text-[#d4af37]" />
              Upload Sacred Archive / Historical Photo
            </h3>

            <form onSubmit={handleArchiveSubmit(onUploadArchive)} className="space-y-4 text-xs">
              <div>
                <label className="block text-[#d8cfc4] font-semibold mb-1">Document / Artifact Title</label>
                <input
                  type="text"
                  {...registerArchive('title')}
                  placeholder="e.g. 1890s Archival Photograph of Lamas"
                  className="w-full bg-[#1e1a17] text-white p-2.5 rounded-xl border border-[#2e261f] focus:outline-none focus:border-[#d4af37]"
                />
                {archiveErrors.title && (
                  <p className="text-red-400 mt-1">{archiveErrors.title.message}</p>
                )}
              </div>

              <div>
                <label className="block text-[#d8cfc4] font-semibold mb-1">Category</label>
                <select
                  {...registerArchive('category')}
                  className="w-full bg-[#1e1a17] text-white p-2.5 rounded-xl border border-[#2e261f] focus:outline-none focus:border-[#d4af37]"
                >
                  <option value="PHOTO">PHOTO (Historical Photography & Archival Negatives)</option>
                  <option value="MANUSCRIPT">MANUSCRIPT (Woodblock / Calligraphy)</option>
                  <option value="MURAL">MURAL (Frescoes / Thangkas)</option>
                  <option value="ARTIFACT">ARTIFACT (Relics / Cham Masks / Stupas)</option>
                  <option value="DOCUMENT">DOCUMENT (Royal Charters / Decrees)</option>
                </select>
              </div>

              <div>
                <label className="block text-[#d8cfc4] font-semibold mb-1">Associated Monastery</label>
                <select
                  {...registerArchive('monasteryId')}
                  className="w-full bg-[#1e1a17] text-white p-2.5 rounded-xl border border-[#2e261f] focus:outline-none focus:border-[#d4af37]"
                >
                  <option value="">Select Sanctuary</option>
                  {monasteries.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.sect})
                    </option>
                  ))}
                </select>
                {archiveErrors.monasteryId && (
                  <p className="text-red-400 mt-1">{archiveErrors.monasteryId.message}</p>
                )}
              </div>

              <div>
                <label className="block text-[#d8cfc4] font-semibold mb-1">File / Image URL</label>
                <input
                  type="url"
                  {...registerArchive('fileUrl')}
                  placeholder="https://..."
                  defaultValue="https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80"
                  className="w-full bg-[#1e1a17] text-white p-2.5 rounded-xl border border-[#2e261f] focus:outline-none focus:border-[#d4af37]"
                />
                {archiveErrors.fileUrl && (
                  <p className="text-red-400 mt-1">{archiveErrors.fileUrl.message}</p>
                )}
              </div>

              <div>
                <label className="block text-[#d8cfc4] font-semibold mb-1">Historical Description</label>
                <textarea
                  rows={3}
                  {...registerArchive('description')}
                  placeholder="Provenance, historical date, details of lamas or relics..."
                  className="w-full bg-[#1e1a17] text-white p-2.5 rounded-xl border border-[#2e261f] focus:outline-none focus:border-[#d4af37]"
                />
                {archiveErrors.description && (
                  <p className="text-red-400 mt-1">{archiveErrors.description.message}</p>
                )}
              </div>

              <div className="pt-3 border-t border-[#241e18] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsArchiveModalOpen(false)}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isArchiveSubmitting}
                  className="px-6 py-2 bg-[#d4af37] hover:bg-[#e6ca65] text-[#140e0e] font-bold rounded-xl shadow"
                >
                  {isArchiveSubmitting ? 'Uploading...' : 'Publish to Archive'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
