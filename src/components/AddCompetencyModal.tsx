import { useState, useEffect } from 'react';
import { X, Save, Loader2 } from 'lucide-react';
import { api } from '../utils/api';

interface AddCompetencyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AddCompetencyModal({ isOpen, onClose, onSuccess }: AddCompetencyModalProps) {
  const [loading, setLoading] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);

  const [formData, setFormData] = useState({
    code: '',
    name: '',
    description: '',
    category: 'Core'
  });

  // Efek Animasi & Reset Form
  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      setFormData({ code: '', name: '', description: '', category: 'Core' });
    } else {
      const timer = setTimeout(() => setShouldRender(false), 200);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!shouldRender) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Pastikan fungsi createCompetency sudah ada di api.ts
      await api.createCompetency(formData);
      onSuccess();
      onClose();
    } catch (error) {
      console.error(error);
      alert('Gagal menambahkan kompetensi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    // BACKDROP
    <div 
      className={`fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 transition-opacity duration-300 ease-out ${
        isOpen ? 'opacity-100' : 'opacity-0'
      }`}
      onClick={onClose}
    >
      {/* MODAL CONTAINER */}
      <div 
        className={`bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-gray-200 flex flex-col transition-all duration-300 ease-out transform ${
          isOpen ? 'scale-100 translate-y-0' : 'scale-95 translate-y-4'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* HEADER */}
        <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50 rounded-t-2xl">
          <h3 className="text-lg font-bold text-gray-900">Add New Competency</h3>
          <button 
            onClick={onClose} 
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* FORM BODY */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          
          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-1.5 col-span-1">
              <label className="text-sm font-semibold text-gray-700">Code</label>
              <input 
                required 
                className="input-clean uppercase font-mono" 
                placeholder="COR-01" 
                autoFocus
                value={formData.code} 
                onChange={e => setFormData({...formData, code: e.target.value.toUpperCase()})} 
              />
            </div>
            <div className="space-y-1.5 col-span-2">
              <label className="text-sm font-semibold text-gray-700">Name</label>
              <input 
                required 
                className="input-clean" 
                placeholder="e.g. Teamwork"
                value={formData.name} 
                onChange={e => setFormData({...formData, name: e.target.value})} 
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-gray-700">Category</label>
            <select 
              className="input-clean bg-white" 
              value={formData.category} 
              onChange={e => setFormData({...formData, category: e.target.value})}
            >
              <option value="Core">Core (Wajib)</option>
              <option value="Functional">Functional (Teknis)</option>
              <option value="Managerial">Managerial (Kepemimpinan)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-semibold text-gray-700">Description</label>
            <textarea 
              required 
              rows={3} 
              className="input-clean h-auto py-2 min-h-[80px]" 
              placeholder="Describe this skill..."
              value={formData.description} 
              onChange={e => setFormData({...formData, description: e.target.value})} 
            />
          </div>

          {/* FOOTER */}
          <div className="pt-4 flex justify-end gap-3 border-t border-gray-100 mt-2">
            <button 
              type="button" 
              onClick={onClose} 
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={loading} 
              className="flex items-center gap-2 px-6 py-2 text-sm font-semibold text-white bg-[#9a4a1d] rounded-lg hover:bg-[#85411a] transition-all shadow-lg shadow-[#9a4a1d]/20 disabled:opacity-50"
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
              Save Skill
            </button>
          </div>
        </form>
      </div>

      {/* CSS Helper */}
      <style>{`
        .input-clean {
          display: flex; width: 100%; height: 2.75rem;
          border-radius: 0.5rem; border: 1px solid #e2e8f0;
          background-color: #f8fafc; padding: 0 1rem;
          font-size: 0.875rem; color: #1e293b; outline: none;
          transition: all 0.2s ease;
        }
        .input-clean:focus {
          background-color: #ffffff; border-color: #9a4a1d;
          box-shadow: 0 0 0 4px rgba(154, 74, 29, 0.1);
        }
      `}</style>
    </div>
  );
}