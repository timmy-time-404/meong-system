import { useState, useEffect } from 'react';
import { BookOpen, Clock, CheckCircle, XCircle, User, List, Grid } from 'lucide-react';
import { api } from '../utils/api';
import { TrainingExplorer } from './TrainingExplorer'; // Import Katalog

// Interface Data
interface TrainingRequest {
  id: string;
  course_title: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  reason: string;
  employee?: { name: string }; // Jika yang lihat Manager
}

export function TrainingWorkflow() {
  const [activeTab, setActiveTab] = useState<'requests' | 'catalog'>('requests');
  const [requests, setRequests] = useState<TrainingRequest[]>([]);
  const [loading, setLoading] = useState(true);

  // Load Data Request saat Tab Request aktif
  useEffect(() => {
    if (activeTab === 'requests') {
      loadMyRequests();
    }
  }, [activeTab]);

  const loadMyRequests = async () => {
    try {
      setLoading(true);
      // Nanti kita buat fungsi ini di api.ts
      const { requests } = await api.getTrainingRequests(); 
      setRequests(requests || []);
    } catch (error) {
      console.error("Gagal memuat request:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case 'approved': return 'bg-green-50 text-green-700 border-green-200';
      case 'rejected': return 'bg-red-50 text-red-700 border-red-200';
      default: return 'bg-gray-50 text-gray-600';
    }
  };

  return (
    <div className="space-y-6">
      {/* HEADER & TABS */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Training Center</h1>
          <p className="text-sm text-gray-500">Develop your skills and track progress.</p>
        </div>

        {/* TAB SWITCHER */}
        <div className="flex p-1 bg-gray-100 rounded-xl">
          <button
            onClick={() => setActiveTab('requests')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
              activeTab === 'requests' ? 'bg-white text-[#9a4a1d] shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <List size={16} /> My Requests
          </button>
          <button
            onClick={() => setActiveTab('catalog')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
              activeTab === 'catalog' ? 'bg-white text-[#9a4a1d] shadow-sm' : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Grid size={16} /> Course Catalog
          </button>
        </div>
      </div>

      {/* CONTENT AREA */}
      <div className="min-h-[500px]">
        
        {/* TAMPILAN 1: CATALOG (EXPLORER) */}
        {activeTab === 'catalog' && (
          <TrainingExplorer />
        )}

        {/* TAMPILAN 2: MY REQUESTS LIST */}
        {activeTab === 'requests' && (
          <div className="space-y-4">
            {loading ? (
              <div className="text-center py-12 text-gray-400">Loading requests...</div>
            ) : requests.length > 0 ? (
              <div className="grid gap-4">
                {requests.map((req) => (
                  <div key={req.id} className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600">
                        <BookOpen size={20} />
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900">{req.course_title}</h4>
                        <p className="text-sm text-gray-500 line-clamp-1">{req.reason}</p>
                        <span className="text-xs text-gray-400 mt-1 block">Submitted on {new Date(req.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                    
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border w-fit ${getStatusColor(req.status)}`}>
                      {req.status}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                <p className="text-gray-500 font-medium">You haven't requested any training yet.</p>
                <button 
                  onClick={() => setActiveTab('catalog')}
                  className="mt-2 text-[#9a4a1d] hover:underline text-sm font-medium"
                >
                  Browse Catalog →
                </button>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}