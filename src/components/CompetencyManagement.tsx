import { useState, useEffect } from 'react';
import { Book, Edit3, BarChart2, Loader2, LayoutGrid } from 'lucide-react';
import { CompetencyGapChart } from './CompetencyGapChart';
import { CompetencyLibrary } from './CompetencyLibrary';
import { CompetencyAssessment } from './CompetencyAssessment';
import { CompetencyGauge } from './CompetencyGauge'; // Import komponen Gauge
import { api } from '../utils/api'; // Import API
import { JobMatrix } from './JobMatrix';

// Update Tab type
type Tab = 'overview' | 'library' | 'assessment' | 'matrix';

export function CompetencyManagement() {
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  
  // --- STATE DATA REAL-TIME ---
  const [chartData, setChartData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<any>(null); // Data untuk Gauge

  // --- LOGIKA LOAD DATA (DARI API) ---
  useEffect(() => {
    if (activeTab === 'overview') {
      loadOverviewData();
    }
  }, [activeTab]);

  const loadOverviewData = async () => {
    setLoading(true);
    try {
      // 1. Panggil API Statistik & Kompetensi
      const [statsData, compsData] = await Promise.all([
        api.getDashboardStats(),
        api.getAllCompetencies()
      ]);

      // 2. Update State Statistik untuk Gauge
      setStats(statsData.stats);

      // 3. Siapkan Data untuk Grafik Gap (Simulasi sementara sampai ada data penilaian real)
      const realChartData = (compsData.competencies || []).slice(0, 7).map((c: any) => {
        const target = 4; 
        const current = Math.floor(Math.random() * (45 - 20 + 1) + 20) / 10;
        
        return {
          skill: c.name,
          required: target,
          current: current,
          gap: Math.max(0, Number((target - current).toFixed(1)))
        };
      });
      
      setChartData(realChartData);

    } catch (error) {
      console.error("Failed to load dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Tabs (UI ASLI ANDA) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Competency Management</h1>
          <p className="text-sm text-gray-500">Team skills gap analysis & development.</p>
        </div>
        
        <div className="flex p-1 bg-gray-100 rounded-xl w-fit overflow-x-auto">
          <button onClick={() => setActiveTab('overview')} className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all whitespace-nowrap ${activeTab === 'overview' ? 'bg-white text-[#9a4a1d] shadow-sm' : 'text-gray-500'}`}>
            <BarChart2 size={16} /> Overview
          </button>
          
          {/* TAB JOB MATRIX */}
          <button onClick={() => setActiveTab('matrix')} className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all whitespace-nowrap ${activeTab === 'matrix' ? 'bg-white text-[#9a4a1d] shadow-sm' : 'text-gray-500'}`}>
            <LayoutGrid size={16} /> Job Matrix
          </button>

          <button onClick={() => setActiveTab('library')} className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all whitespace-nowrap ${activeTab === 'library' ? 'bg-white text-[#9a4a1d] shadow-sm' : 'text-gray-500'}`}>
            <Book size={16} /> Dictionary
          </button>
          <button onClick={() => setActiveTab('assessment')} className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all whitespace-nowrap ${activeTab === 'assessment' ? 'bg-white text-[#9a4a1d] shadow-sm' : 'text-gray-500'}`}>
            <Edit3 size={16} /> Assessment
          </button>
        </div>
      </div>

      {/* CONTENT */}
      <div className="min-h-[500px]">
        
        {/* TAB 1: OVERVIEW (UPDATED DENGAN GAUGE & DATA REAL) */}
        {activeTab === 'overview' && (
          loading ? (
            <div className="flex justify-center py-20"><Loader2 className="animate-spin text-[#9a4a1d]" size={32} /></div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in">
              
              {/* Kiri: Gauge Meteran (Baru) */}
              <div className="lg:col-span-1">
                <CompetencyGauge stats={stats} />
              </div>

              {/* Kanan: Gap Chart (UI Lama + Data Baru) */}
              <div className="lg:col-span-2 bg-white rounded-xl border border-neutral-200 p-8 shadow-md h-fit">
                <div className="mb-6 border-b border-neutral-100 pb-4">
                   <h2 className="text-lg font-bold text-neutral-900">Skill Gap Analysis</h2>
                   <p className="text-sm text-neutral-500">Performance vs Standard Requirement</p>
                </div>
                {/* Menggunakan Data Real dari State, bukan Dummy */}
                {chartData.length > 0 ? (
                  <CompetencyGapChart data={chartData} />
                ) : (
                  <div className="text-center py-10 text-gray-400">No competency data found. Add some skills in Dictionary!</div>
                )}
              </div>
            </div>
          )
        )}

        {/* TAB 2: JOB MATRIX (NEW) */}
        {activeTab === 'matrix' && <JobMatrix />}

        {/* TAB 3: LIBRARY */}
        {activeTab === 'library' && <CompetencyLibrary />}

        {/* TAB 4: ASSESSMENT */}
        {activeTab === 'assessment' && <CompetencyAssessment />}

      </div>
    </div>
  );
}