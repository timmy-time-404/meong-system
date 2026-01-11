import { useState, useEffect } from 'react';
import { Briefcase, Plus, Trash2, Target, Loader2, Save } from 'lucide-react';
import { api } from '../utils/api';

export function JobMatrix() {
  // State Data
  const [jobTitles, setJobTitles] = useState<string[]>([]);
  const [selectedJob, setSelectedJob] = useState<string | null>(null);
  const [standards, setStandards] = useState<any[]>([]);
  const [allCompetencies, setAllCompetencies] = useState<any[]>([]);

  // State Form Tambah
  const [newSkillId, setNewSkillId] = useState('');
  const [newTargetLevel, setNewTargetLevel] = useState(3);
  
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [loadingStandards, setLoadingStandards] = useState(false);
  const [saving, setSaving] = useState(false);

  // 1. Load Daftar Jabatan & Kamus Skill saat awal
  useEffect(() => {
    const init = async () => {
      try {
        const [jobs, comps] = await Promise.all([
          api.getUniqueJobTitles(),
          api.getAllCompetencies()
        ]);
        setJobTitles(jobs);
        setAllCompetencies(comps.competencies || []);
      } catch (e) {
        console.error("Error init matrix:", e);
      } finally {
        setLoadingJobs(false);
      }
    };
    init();
  }, []);

  // 2. Load Standar saat Jabatan dipilih
  useEffect(() => {
    if (selectedJob) {
      loadStandards(selectedJob);
    }
  }, [selectedJob]);

  const loadStandards = async (job: string) => {
    setLoadingStandards(true);
    try {
      const data = await api.getJobStandards(job);
      setStandards(data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingStandards(false);
    }
  };

  // 3. Simpan Standar Baru
  const handleAddStandard = async () => {
    if (!selectedJob || !newSkillId) return;
    setSaving(true);
    try {
      await api.addJobStandard(selectedJob, newSkillId, newTargetLevel);
      await loadStandards(selectedJob); // Refresh list
      setNewSkillId(''); // Reset form
      setNewTargetLevel(3);
    } catch (e: any) {
      alert("Gagal: " + e.message); // Mungkin duplikat
    } finally {
      setSaving(false);
    }
  };

  // 4. Hapus Standar
  const handleDelete = async (id: string) => {
    if (!confirm("Hapus skill wajib ini?")) return;
    try {
      await api.deleteJobStandard(id);
      if (selectedJob) loadStandards(selectedJob);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-[600px]">
      
      {/* PANEL KIRI: DAFTAR JABATAN */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col overflow-hidden">
        <div className="p-4 border-b border-gray-100 bg-gray-50">
          <h3 className="font-bold text-gray-800 flex items-center gap-2">
            <Briefcase size={18} className="text-[#9a4a1d]" /> Job Titles
          </h3>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
          {loadingJobs ? (
            <div className="p-4 text-center text-gray-400">Loading...</div>
          ) : (
            jobTitles.map(job => (
              <button
                key={job}
                onClick={() => setSelectedJob(job)}
                className={`w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                  selectedJob === job 
                    ? 'bg-[#9a4a1d] text-white shadow-md' 
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {job}
              </button>
            ))
          )}
        </div>
      </div>

      {/* PANEL KANAN: MATRIX SKILL */}
      <div className="md:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col overflow-hidden">
        {selectedJob ? (
          <>
            {/* Header */}
            <div className="p-6 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-lg text-gray-900">{selectedJob}</h3>
                <p className="text-sm text-gray-500">Required Competency Profile</p>
              </div>
              <div className="text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded-full font-medium">
                {standards.length} Requirements
              </div>
            </div>

            {/* List Standar */}
            <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
              {loadingStandards ? (
                <div className="flex justify-center py-10"><Loader2 className="animate-spin text-[#9a4a1d]" /></div>
              ) : standards.length > 0 ? (
                <div className="space-y-3">
                  {standards.map((std) => (
                    <div key={std.id} className="flex items-center justify-between p-4 bg-white border border-gray-100 rounded-xl shadow-sm hover:border-[#9a4a1d]/30 transition-all">
                      <div>
                        <h4 className="font-semibold text-gray-800">{std.competency?.name}</h4>
                        <span className="text-xs text-gray-400">{std.competency?.category}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 px-3 py-1 bg-gray-100 rounded-lg">
                          <Target size={16} className="text-[#9a4a1d]" />
                          <span className="text-sm font-bold text-gray-700">Level {std.target_level}</span>
                        </div>
                        <button 
                          onClick={() => handleDelete(std.id)}
                          className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-400 border-2 border-dashed border-gray-100 rounded-xl">
                  No standards defined yet. Add one below.
                </div>
              )}
            </div>

            {/* Form Tambah (Sticky Bottom) */}
            <div className="p-4 border-t border-gray-100 bg-gray-50/50">
              <div className="flex gap-3 items-end">
                <div className="flex-1 space-y-1">
                  <label className="text-xs font-semibold text-gray-500 uppercase">Select Competency</label>
                  <select 
                    className="w-full p-2.5 border border-gray-300 rounded-lg text-sm bg-white focus:border-[#9a4a1d] outline-none"
                    value={newSkillId}
                    onChange={(e) => setNewSkillId(e.target.value)}
                  >
                    <option value="">-- Choose Skill --</option>
                    {allCompetencies.map(c => (
                      <option key={c.id} value={c.id}>{c.name} ({c.category})</option>
                    ))}
                  </select>
                </div>
                <div className="w-24 space-y-1">
                  <label className="text-xs font-semibold text-gray-500 uppercase">Target Lvl</label>
                  <select 
                    className="w-full p-2.5 border border-gray-300 rounded-lg text-sm bg-white focus:border-[#9a4a1d] outline-none"
                    value={newTargetLevel}
                    onChange={(e) => setNewTargetLevel(Number(e.target.value))}
                  >
                    {[1,2,3,4,5].map(n => <option key={n} value={n}>{n}</option>)}
                  </select>
                </div>
                <button 
                  onClick={handleAddStandard}
                  disabled={saving || !newSkillId}
                  className="h-[42px] px-4 bg-[#9a4a1d] text-white rounded-lg hover:bg-[#85411a] disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 font-medium shadow-sm"
                >
                  {saving ? <Loader2 className="animate-spin" size={18} /> : <Plus size={18} />}
                  Add
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-gray-400">
            <Briefcase size={48} className="mb-4 opacity-20" />
            <p>Select a Job Title from the left to manage its standards.</p>
          </div>
        )}
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background-color: #e5e7eb; border-radius: 10px; }
      `}</style>
    </div>
  );
}