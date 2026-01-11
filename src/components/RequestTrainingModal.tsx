import { useState, useEffect } from 'react';
import { X, Send, Loader2, Calendar, FileText } from 'lucide-react';
import { api } from '../utils/api';

interface Course {
  id: string;
  title: string;
  description: string;
}

interface RequestTrainingModalProps {
  isOpen: boolean;
  onClose: () => void;
  course: Course | null; // Data training yang dipilih
  onSuccess: () => void;
}

export function RequestTrainingModal({ isOpen, onClose, course, onSuccess }: RequestTrainingModalProps) {
  const [loading, setLoading] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);

  const [formData, setFormData] = useState({
    reason: '',
    preferred_date: ''
  });

  useEffect(() => {
    if (isOpen && course) {
      setShouldRender(true);
      setFormData({ reason: '', preferred_date: '' });
    } else {
      const timer = setTimeout(() => setShouldRender(false), 200);
      return () => clearTimeout(timer);
    }
  }, [isOpen, course]);

  if (!shouldRender || !course) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Panggil API Create Request
      await api.createTrainingRequest({
        course_id: course.id,
        course_title: course.title, // Simpan judul juga untuk kemudahan display
        reason: formData.reason,
        preferred_date: formData.preferred_date
      });

      onSuccess();
      onClose();
      alert("Training request submitted successfully!");
    } catch (error) {
      console.error("Failed to submit request:", error);
      alert("Gagal mengajukan training.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      className={`fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 transition-opacity duration-300 ease-out ${
        isOpen ? 'opacity-100' : 'opacity-0'
      }`}
      onClick={onClose}
    >
      <div 
        className={`bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-gray-200 flex flex-col max-h-[90vh] transition-all duration-300 ease-out transform ${
          isOpen ? 'scale-100 translate-y-0' : 'scale-95 translate-y-4'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* HEADER */}
        <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-start bg-gray-50/50 rounded-t-2xl">
          <div>
            <h3 className="text-lg font-bold text-gray-900">Request Training</h3>
            <p className="text-sm text-gray-500 mt-1">Apply for professional development.</p>
          </div>
          <button onClick={onClose} className="p-2 -mr-2 hover:bg-gray-200 rounded-full transition-colors">
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        {/* BODY */}
        <div className="p-6 overflow-y-auto">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Course Details Card */}
            <div className="bg-[#9a4a1d]/5 p-4 rounded-xl border border-[#9a4a1d]/10">
              <h4 className="font-bold text-[#9a4a1d] mb-1">{course.title}</h4>
              <p className="text-sm text-gray-600 leading-relaxed">{course.description}</p>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <Calendar size={16} /> Preferred Start Date
                </label>
                <input 
                  type="date" 
                  required 
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#9a4a1d] outline-none text-sm"
                  value={formData.preferred_date}
                  onChange={e => setFormData({...formData, preferred_date: e.target.value})}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <FileText size={16} /> Reason for Request
                </label>
                <textarea 
                  required 
                  rows={4}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#9a4a1d] outline-none text-sm resize-none"
                  placeholder="Explain why this training is important for your role..."
                  value={formData.reason}
                  onChange={e => setFormData({...formData, reason: e.target.value})}
                />
              </div>
            </div>

            {/* BUTTONS */}
            <div className="pt-2 flex justify-end gap-3">
              <button type="button" onClick={onClose} className="px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-xl transition-colors">
                Cancel
              </button>
              <button type="submit" disabled={loading} className="flex items-center gap-2 px-6 py-2.5 text-sm font-bold text-white bg-[#9a4a1d] rounded-xl hover:bg-[#85411a] transition-all shadow-lg shadow-[#9a4a1d]/20 disabled:opacity-50">
                {loading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                Submit Request
              </button>
            </div>

          </form>
        </div>

      </div>
    </div>
  );
}