import React, { useState } from 'react';
import { useBillboard } from '../../context/BillboardContext';
import { FolderPlus, RotateCcw, Edit2, Trash2, Check, X, PlusCircle } from 'lucide-react';

export default function CategoriesTab() {
  const { offers, categories, addCategory, updateCategory, deleteCategory, resetCategories } = useBillboard();
  const [newCatId, setNewCatId] = useState('');
  const [newCatName, setNewCatName] = useState('');
  const [editingCatId, setEditingCatId] = useState(null);
  const [editingCatName, setEditingCatName] = useState('');

  const handleAddCategorySubmit = (e) => {
    e.preventDefault();
    if (!newCatId.trim() || !newCatName.trim()) return;
    const ok = addCategory({
      id: newCatId.trim().toLowerCase(),
      name: newCatName.trim(),
      icon: 'Tag',
    });
    if (ok) {
      setNewCatId('');
      setNewCatName('');
    }
  };

  const handleSaveEditCategory = (id) => {
    if (!editingCatName.trim()) return;
    updateCategory(id, { name: editingCatName.trim() });
    setEditingCatId(null);
  };

  return (
          <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-[#F5F6F3]">
            
            {/* Create New Category Form */}
            <div className="p-6 rounded-2xl bg-white border border-[#DDE3DE] shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-[#E5EAE6] pb-3">
                <div className="flex items-center gap-2">
                  <FolderPlus className="w-5 h-5 text-[#0E7A53]" />
                  <h3 className="font-display font-bold text-base text-[#0F1B15]">
                    Add New Business Category
                  </h3>
                </div>
                <button
                  onClick={resetCategories}
                  className="text-xs text-[#5F6B64] hover:text-[#0E7A53] font-semibold flex items-center gap-1"
                  title="Reset to default categories"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset Default Categories</span>
                </button>
              </div>

              <form onSubmit={handleAddCategorySubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#0F1B15] mb-1">
                    Category ID (Slug, e.g. pets, fitness)
                  </label>
                  <input
                    type="text"
                    value={newCatId}
                    onChange={(e) => setNewCatId(e.target.value)}
                    placeholder="e.g. jewelry"
                    required
                    className="w-full px-3 py-2 rounded-xl bg-[#F5F6F3] border border-[#DDE3DE] text-xs text-[#0F1B15] focus:bg-white focus:outline-none focus:border-[#0E7A53]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0F1B15] mb-1">
                    Category Display Name
                  </label>
                  <input
                    type="text"
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    placeholder="e.g. Jewelry & Watches"
                    required
                    className="w-full px-3 py-2 rounded-xl bg-[#F5F6F3] border border-[#DDE3DE] text-xs text-[#0F1B15] focus:bg-white focus:outline-none focus:border-[#0E7A53]"
                  />
                </div>

                <div className="flex items-end">
                  <button
                    type="submit"
                    className="w-full py-2 px-4 rounded-xl text-xs font-bold bg-[#0E7A53] hover:bg-[#0B6243] text-white shadow transition flex items-center justify-center gap-1.5"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Create Category</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Existing Categories List */}
            <div className="p-6 rounded-2xl bg-white border border-[#DDE3DE] shadow-sm space-y-4">
              <h3 className="font-display font-bold text-base text-[#0F1B15]">
                Active Categories ({categories.length})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {categories.map(cat => {
                  const isAll = cat.id === 'all';
                  const isEditing = editingCatId === cat.id;
                  const count = isAll 
                    ? offers.length 
                    : offers.filter(o => o.category === cat.id).length;

                  return (
                    <div
                      key={cat.id}
                      className="p-4 rounded-xl bg-[#F5F6F3] border border-[#DDE3DE] flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        {isEditing ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              value={editingCatName}
                              onChange={(e) => setEditingCatName(e.target.value)}
                              className="w-full px-2 py-1 text-xs rounded-lg border border-[#0E7A53] bg-white focus:outline-none"
                              autoFocus
                            />
                            <button
                              onClick={() => handleSaveEditCategory(cat.id)}
                              className="p-1 text-emerald-600 hover:bg-emerald-50 rounded"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setEditingCatId(null)}
                              className="p-1 text-[#5F6B64] hover:bg-slate-200 rounded"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <div>
                            <div className="flex items-center gap-1.5">
                              <h4 className="font-bold text-xs text-[#0F1B15] truncate">{cat.name}</h4>
                              <span className="font-mono text-[10px] text-[#5F6B64]">({cat.id})</span>
                            </div>
                            <span className="text-[11px] text-[#0E7A53] font-semibold">{count} active deals</span>
                          </div>
                        )}
                      </div>

                      {!isAll && !isEditing && (
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={() => {
                              setEditingCatId(cat.id);
                              setEditingCatName(cat.name);
                            }}
                            className="p-1.5 rounded-lg text-[#5F6B64] hover:text-[#0E7A53] hover:bg-white transition"
                            title="Rename Category"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              if (window.confirm(`Delete category "${cat.name}"?`)) {
                                deleteCategory(cat.id);
                              }
                            }}
                            className="p-1.5 rounded-lg text-[#5F6B64] hover:text-rose-600 hover:bg-rose-50 transition"
                            title="Delete Category"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
  );
}
