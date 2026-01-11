import { useState, useEffect } from 'react';
import { X, Save, Loader2 } from 'lucide-react';
import { api } from '../utils/api';

// HANYA interface dan fungsi biasa. TIDAK ADA IMPORT LAIN.
interface AddEmployeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function AddEmployeeModal({ isOpen, onClose, onSuccess }: AddEmployeeModalProps) {
  const [loading, setLoading] = useState(false);
  
  // Form State
  const [formData, setFormData] = useState({
    name: '', email: '', role: 'staff', position: '',
    department: '', site: 'Jakarta', manager_id: ''
  });
  
  const [potentialManagers, setPotentialManagers] = useState<any[]>([]);

  // Effect saat modal dibuka
  useEffect(() => {
    if (isOpen) {
      loadPotentialManagers();
    }
  }, [isOpen]);

  const loadPotentialManagers = async () => {
    try {
      const data = await api.getEmployees();
      setPotentialManagers(data.employees || []);
    } catch (err) { console.error(err); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.createEmployee({
        name: formData.name,
        email: formData.email,
        role: formData.role,
        job_title: formData.position,
        department: formData.department,
        site: formData.site,
        manager_id: formData.manager_id || null
      });
      onSuccess();
      onClose();
    } catch (error) {
      alert('Gagal: ' + error);
    } finally {
      setLoading(false);
    }
  };

  // Kalau tutup, return null (Gak ngerender apa-apa)
  if (!isOpen) return null;

  return (
    // Overlay Hitam (HTML DIV BIASA)
    <div 
      style={{
        position: 'fixed', inset: 0, zIndex: 50,
        backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex',
        alignItems: 'center', justifyContent: 'center'
      }}
      onClick={onClose}
    >
      {/* Kotak Putih (HTML DIV BIASA) */}
      <div 
        className="bg-white w-full max-w-2xl rounded-xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b flex justify-between items-center">
          <h3 className="font-bold text-lg">Add Employee</h3>
          <button onClick={onClose}><X /></button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <input required className="border p-2 rounded w-full" placeholder="Name" 
              value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
            <input required type="email" className="border p-2 rounded w-full" placeholder="Email" 
              value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
          </div>
          
          <div className="flex justify-end pt-4">
            <button type="submit" disabled={loading} className="bg-[#9a4a1d] text-white px-4 py-2 rounded flex gap-2">
              {loading && <Loader2 className="animate-spin" />} Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}