import { useState, useEffect } from 'react';
import { Search, Plus, Book, Zap, Shield, Users, Loader2 } from 'lucide-react';
import { api } from '../utils/api';
import { AddCompetencyModal } from './AddCompetencyModal';

interface Competency {
  id: string;
  name: string;
  description: string;
  category: string;
}

export function CompetencyLibrary() {
  const [competencies, setCompetencies] = useState<Competency[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const response = await api.getAllCompetencies();
      setCompetencies(response.competencies || []);
    } catch (error) {
      console.error("Gagal memuat kompetensi:", error);
    } finally {
      setLoading(false);
    }
  };

  const getIcon = (category: string) => {
    switch (category) {
      case 'Core': return <Zap className="text-yellow-600" size={20} />;
      case 'Managerial': return <Users className="text-blue-600" size={20} />;
      case 'Functional': return <Shield className="text-green-600" size={20} />;
      default: return <Book className="text-gray-600" size={20} />;
    }
  };

  const getBadgeColor = (category: string) => {
    switch (category) {
      case 'Core': return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case 'Managerial': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Functional': return 'bg-green-50 text-green-700 border-green-200';
      default: return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const filteredData = competencies.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-lg font-bold text-gray-900">Competency Dictionary</h2>
          <p className="text-sm text-gray-500">Master list of skills.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-[#9a4a1d] text-white px-4 py-2 rounded-lg hover:bg-[#85411a] transition-all shadow-sm text-sm font-medium"
        >
          <Plus size={18} /> Add Skill
        </button>
      </div>

      <div className="flex items-center w-full bg-white border border-gray-200 rounded-xl px-4 py-3 shadow-sm">
        <Search className="h-5 w-5 text-gray-400 flex-shrink-0 mr-3" />
        <input 
          type="text"
          placeholder="Search competency..."
          className="flex-1 bg-transparent border-none outline-none text-sm"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-400"><Loader2 className="animate-spin mx-auto mb-2"/>Loading...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredData.map((item) => (
            <div key={item.id} className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all group">
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gray-50 flex items-center justify-center border border-gray-100">
                    {getIcon(item.category)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{item.name}</h3>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border uppercase font-bold tracking-wider ${getBadgeColor(item.category)}`}>
                      {item.category}
                    </span>
                  </div>
                </div>
              </div>
              <p className="text-sm text-gray-600 line-clamp-2">{item.description || "No description."}</p>
            </div>
          ))}
        </div>
      )}

      <AddCompetencyModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSuccess={loadData} />
    </div>
  );
}