import { useState, useEffect } from 'react';
import { Save, User, Loader2, Target, AlertCircle } from 'lucide-react';
import { api } from '../utils/api';

export function CompetencyAssessment() {
  const [employees, setEmployees] = useState<any[]>([]);
  const [selectedEmpId, setSelectedEmpId] = useState('');
  const [selectedEmpJob, setSelectedEmpJob] = useState(''); // Simpan jabatan user yang dipilih
  
  // Data Standar & Nilai
  const [standards, setStandards] = useState<any[]>([]);
  const [ratings, setRatings] = useState<Record<string, number>>({});
  
  const [loading, setLoading] = useState(false);
  const [loadingForm, setLoadingForm] = useState(false);
  const [saving, setSaving] = useState(false);

  // 1. Load Daftar Karyawan saat awal
  useEffect(() => {
    const loadEmployees = async () => {
      setLoading(true);
      try {
        const res = await api.getEmployees();
        setEmployees(res.employees || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    loadEmployees();
  }, []);

  // 2. Saat Karyawan Dipilih -> Ambil Standar Jabatannya
  useEffect(() => {
    if (selectedEmpId) {
      const emp = employees.find(e => e.id === selectedEmpId);
      if (emp && emp.position) {
        setSelectedEmpJob(emp.position);
        loadJobStandards(emp.position);
      } else {
        // Jika tidak punya jabatan atau data tidak lengkap
        setSelectedEmpJob('Unknown');
        setStandards([]);
      }
    } else {
      setStandards([]);
      setRatings({});
    }
  }, [selectedEmpId]);

  const loadJobStandards = async (jobTitle: string) => {
    setLoadingForm(true);
    try {
      // Ambil standar kompetensi berdasarkan jabatan
      const data = await api.getJobStandards(jobTitle);
      setStandards(data || []);
      
      // Optional: Di sini kita juga bisa load nilai 'current' karyawan 
      // jika ingin menampilkan nilai sebelumnya (Pre-fill).
      // Untuk sekarang kita kosongkan dulu biar fresh.
      setRatings({});
    } catch (e) {
      console.error("Gagal memuat standar:", e);
    } finally {
      setLoadingForm(false);
    }
  };

  const handleRate = (compId: string, score: number) => {
    setRatings(prev => ({ ...prev, [compId]: score }));
  };

  const handleSubmit = async () => {
    if (!selectedEmpId) return;
    setSaving(true);
    try {
      // Format payload
      const payload = Object.entries(ratings).map(([compId, level]) => ({
        competency_id: compId,
        level: level
      }));
      
      await api.setEmployeeCompetencies(selectedEmpId, payload);
      alert("Penilaian berhasil disimpan!");
    } catch (e) {
      console.error(e);
      alert("Gagal menyimpan.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-10 text-center text-gray-400">Loading employees...</div>;

  return (
    <div className="space-y-6">
      {/* HEADER: PILIH KARYAWAN */}
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div>
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <User className="text-[#9a4a1d]" size={20} /> Assess Employee
            </h3>
            <p className="text-sm text-gray-500">Select a team member to evaluate based on their job role.</p>
          </div>
        </div>

        <select 
          className="w-full p-3 border border-gray-300 rounded-lg outline-none focus:border-[#9a4a1d] bg-white text-gray-900 transition-all"
          value={selectedEmpId}
          onChange={(e) => setSelectedEmpId(e.target.value)}
        >
          <option value="">-- Select Employee --</option>
          {employees.map(e => (
            <option key={e.id} value={e.id}>{e.name} - {e.position}</option>
          ))}
        </select>
      </div>

      {/* FORM BODY */}
      {selectedEmpId && (
        <div className="bg-white p-8 rounded-xl border border-gray-200 shadow-sm animate-in fade-in slide-in-from-bottom-4">
          
          <div className="flex justify-between items-center mb-8 pb-4 border-b border-gray-100">
            <div>
              <h3 className="text-xl font-bold text-gray-900">{selectedEmpJob}</h3>
              <p className="text-sm text-gray-500">Competency Requirements</p>
            </div>
            <div className="text-xs font-medium bg-blue-50 text-blue-700 px-3 py-1 rounded-full border border-blue-100">
              {standards.length} Skills Required
            </div>
          </div>

          {loadingForm ? (
            <div className="py-12 text-center text-gray-400"><Loader2 className="animate-spin mx-auto mb-2"/> Loading standards...</div>
          ) : standards.length > 0 ? (
            <div className="space-y-6">
              {standards.map((std) => (
                <div key={std.id} className="flex flex-col lg:flex-row lg:items-center justify-between p-5 bg-gray-50 rounded-xl border border-gray-100 gap-4 hover:border-[#9a4a1d]/30 transition-colors">
                  
                  {/* INFO SKILL */}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-bold text-gray-800 text-lg">{std.competency?.name}</h4>
                      <span className="text-[10px] px-2 py-0.5 bg-white border rounded text-gray-400 uppercase tracking-wider font-semibold">{std.competency?.category}</span>
                    </div>
                    
                    {/* TARGET INDICATOR */}
                    <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                      <Target size={16} className="text-[#9a4a1d]" />
                      <span>Target Level: <strong className="text-gray-900">{std.target_level}</strong></span>
                    </div>
                  </div>
                  
                  {/* RATING BUTTONS */}
                  <div className="flex flex-col items-end gap-2">
                    <div className="flex gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => {
                        const currentScore = ratings[std.competency_id] || 0;
                        // Warna: Jika di bawah target = Merah/Kuning, Jika Sesuai = Hijau/Emas
                        let activeColor = 'bg-[#9a4a1d] text-white';
                        if (currentScore < std.target_level) activeColor = 'bg-red-500 text-white'; // Underperforming
                        if (currentScore >= std.target_level) activeColor = 'bg-green-600 text-white'; // Qualified

                        return (
                          <button
                            key={star}
                            onClick={() => handleRate(std.competency_id, star)}
                            className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all font-bold text-sm border-2 ${
                              currentScore >= star 
                                ? `${activeColor} border-transparent shadow-sm` 
                                : 'bg-white text-gray-300 border-gray-200 hover:border-gray-300'
                            }`}
                          >
                            {star}
                          </button>
                        );
                      })}
                    </div>
                    <div className="text-xs text-gray-400 font-medium pr-1">
                      {ratings[std.competency_id] ? (
                        ratings[std.competency_id] < std.target_level ? 
                        <span className="text-red-500">Gap: {ratings[std.competency_id] - std.target_level}</span> : 
                        <span className="text-green-600">Qualified</span>
                      ) : "Not rated"}
                    </div>
                  </div>

                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-gray-50 rounded-xl border border-dashed border-gray-300 flex flex-col items-center">
              <AlertCircle className="text-gray-400 mb-2" size={32} />
              <p className="text-gray-500 font-medium">No competency standards defined for this job title.</p>
              <p className="text-sm text-gray-400 mt-1">Please configure them in the "Job Matrix" tab first.</p>
            </div>
          )}

          {/* FOOTER ACTION */}
          {standards.length > 0 && (
            <div className="mt-8 pt-6 border-t border-gray-100 flex justify-end">
              <button 
                onClick={handleSubmit}
                disabled={saving}
                className="px-8 py-3 bg-[#9a4a1d] text-white rounded-xl hover:bg-[#85411a] disabled:opacity-50 flex items-center gap-2 shadow-lg shadow-[#9a4a1d]/20 font-bold active:scale-95 transition-all"
              >
                {saving ? <Loader2 className="animate-spin" /> : <Save size={18} />} 
                Submit Assessment
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}