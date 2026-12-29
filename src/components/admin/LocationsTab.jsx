import React, { useState } from 'react';
import { useBillboard } from '../../context/BillboardContext';
import { MapPin, PlusCircle, RotateCcw, Edit2, Trash2, Check, X } from 'lucide-react';

export default function LocationsTab({ onCloseAdmin }) {
  const {
    offers,
    managedLocations,
    addLocation,
    editLocation,
    deleteLocation,
    resetLocations,
    setLocationQuery,
  } = useBillboard();

  const [newLocationName, setNewLocationName] = useState('');
  const [editingLocName, setEditingLocName] = useState(null);
  const [editingLocValue, setEditingLocValue] = useState('');

  const setIsAdminOpen = (val) => {
    if (!val && onCloseAdmin) onCloseAdmin();
  };

  const handleAddLocationSubmit = (e) => {
    e.preventDefault();
    if (!newLocationName.trim()) return;
    const ok = addLocation(newLocationName.trim());
    if (ok) {
      setNewLocationName('');
    }
  };

  const handleSaveEditLocation = (oldName) => {
    if (!editingLocValue.trim()) return;
    const ok = editLocation(oldName, editingLocValue.trim());
    if (ok) {
      setEditingLocName(null);
      setEditingLocValue('');
    }
  };

  return (
          <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#F5F6F3]">
            {/* Top Info Banner */}
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#0E7A53] text-white flex items-center justify-center shrink-0 shadow-sm">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-display font-bold text-sm text-[#0F1B15]">
                    Geographic & Area Locations Control
                  </h4>
                  <p className="text-xs text-[#5F6B64]">
                    Add, edit, or delete locations. Managed locations instantly appear in search bar dropdowns, filter menus, and offer posting forms.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={resetLocations}
                className="text-xs text-[#5F6B64] hover:text-[#0E7A53] font-semibold flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#DDE3DE] bg-white hover:bg-slate-50 transition shrink-0"
                title="Reset to default locations"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Defaults</span>
              </button>
            </div>

            {/* Add New Location Card */}
            <div className="p-6 rounded-2xl bg-white border border-[#DDE3DE] shadow-sm space-y-4">
              <div className="flex items-center gap-2 border-b border-[#E5EAE6] pb-3">
                <PlusCircle className="w-5 h-5 text-[#0E7A53]" />
                <h3 className="font-display font-bold text-base text-[#0F1B15]">
                  Add New Location / Neighborhood / City Zone
                </h3>
              </div>

              <form onSubmit={handleAddLocationSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
                <div className="flex-1">
                  <label className="block text-xs font-semibold text-[#0F1B15] mb-1.5">
                    Location / Area Name
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5F6B64]" />
                    <input
                      type="text"
                      value={newLocationName}
                      onChange={(e) => setNewLocationName(e.target.value)}
                      placeholder="e.g. Downtown Harbor, Marina Bay, Midtown West"
                      required
                      className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-[#F5F6F3] border border-[#DDE3DE] text-xs text-[#0F1B15] placeholder-[#5F6B64] focus:bg-white focus:outline-none focus:border-[#0E7A53]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="py-2.5 px-5 rounded-xl text-xs font-bold bg-[#0E7A53] hover:bg-[#0B6243] text-white shadow transition flex items-center justify-center gap-1.5 shrink-0"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Add Location</span>
                </button>
              </form>
            </div>

            {/* Active Locations List / Grid */}
            <div className="p-6 rounded-2xl bg-white border border-[#DDE3DE] shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-base text-[#0F1B15] flex items-center gap-2">
                  <span>Managed Locations</span>
                  <span className="px-2 py-0.5 rounded-full text-xs font-extrabold bg-[#E6F4EE] text-[#0E7A53]">
                    {managedLocations.length}
                  </span>
                </h3>
                <span className="text-xs text-[#5F6B64]">Click edit to rename or delete to remove</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {managedLocations.map(loc => {
                  const isEditing = editingLocName === loc;
                  const matchingOffers = offers.filter(o => 
                    (o.location && o.location.toLowerCase() === loc.toLowerCase()) || 
                    (o.address || '').toLowerCase().includes(loc.toLowerCase())
                  );


                  return (
                    <div
                      key={loc}
                      className="p-4 rounded-xl bg-[#F5F6F3] border border-[#DDE3DE] flex items-center justify-between gap-3 hover:border-[#0E7A53]/40 transition"
                    >
                      <div className="min-w-0 flex-1">
                        {isEditing ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              value={editingLocValue}
                              onChange={(e) => setEditingLocValue(e.target.value)}
                              className="w-full px-2.5 py-1 text-xs rounded-lg border border-[#0E7A53] bg-white text-[#0F1B15] focus:outline-none"
                              autoFocus
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') handleSaveEditLocation(loc);
                                if (e.key === 'Escape') setEditingLocName(null);
                              }}
                            />
                            <button
                              type="button"
                              onClick={() => handleSaveEditLocation(loc)}
                              className="p-1.5 text-emerald-600 hover:bg-emerald-100 rounded-lg transition"
                              title="Save Changes"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingLocName(null)}
                              className="p-1.5 text-[#5F6B64] hover:bg-slate-200 rounded-lg transition"
                              title="Cancel"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <div>
                            <div className="flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-[#0E7A53] shrink-0" />
                              <h4 className="font-bold text-xs text-[#0F1B15] truncate">{loc}</h4>
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-[11px] text-[#5F6B64]">
                                <strong className="text-[#0E7A53] font-semibold">{matchingOffers.length}</strong> active {matchingOffers.length === 1 ? 'deal' : 'deals'}
                              </span>
                              {matchingOffers.length > 0 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setLocationQuery(loc);
                                    setIsAdminOpen(false);
                                  }}
                                  className="text-[10px] text-[#0E7A53] hover:underline font-medium"
                                  title="Filter billboard by this location"
                                >
                                  View Deals →
                                </button>
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                      {!isEditing && (
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingLocName(loc);
                              setEditingLocValue(loc);
                            }}
                            className="p-1.5 rounded-lg text-[#5F6B64] hover:text-[#0E7A53] hover:bg-white transition"
                            title="Rename Location"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm(`Delete location "${loc}"?`)) {
                                deleteLocation(loc);
                              }
                            }}
                            className="p-1.5 rounded-lg text-[#5F6B64] hover:text-rose-600 hover:bg-rose-50 transition"
                            title="Delete Location"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {managedLocations.length === 0 && (
                <div className="text-center py-8 text-[#5F6B64] text-xs">
                  No managed locations added yet. Click &quot;Reset Defaults&quot; or add a new location above.
                </div>
              )}
            </div>
          </div>
  );
}
