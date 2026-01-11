import { useState, useEffect } from 'react';
import { User, Plus, Search, MapPin, Briefcase } from 'lucide-react';
import { api } from '../utils/api';
import { AddEmployeeModal } from './AddEmployeeModal'; // Import Modal Manual kita

// Interface Data
interface Employee {
  id: string;
  name: string;
  position: string;
  department: string;
  site: string;
  status: string;
}

export function EmployeeList() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // State Kontrol Modal (PENTING)
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    loadEmployees();
  }, []);

  const loadEmployees = async () => {
    try {
      setLoading(true);
      const response = await api.getEmployees();
      
      // Defensive check
      const list = response?.employees || [];
      
      if (!Array.isArray(list)) {
        console.error("Invalid employee data:", response);
        setEmployees([]);
        return;
      }

      const mappedData = list.map((e: any) => ({
        id: e.id,
        name: e.name || e.email,
        position: e.position || 'Staff',
        department: e.department || 'General',
        site: e.site || 'Jakarta',
        status: 'active'
      }));
      
      setEmployees(mappedData);
    } catch (error) {
      console.error('Failed to load personnel:', error);
    } finally {
      setLoading(false);
    }
  };
  const filteredEmployees = employees.filter(emp => 
    emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.position.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-neutral-900 mb-1 text-2xl font-semibold">Employee Directory</h1>
          <p className="text-sm text-neutral-500">Manage personnel data and hierarchy</p>
        </div>
        
        {/* TOMBOL PEMICU MODAL */}
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-[#9a4a1d] text-white px-4 py-2 rounded-lg hover:bg-[#85411a] transition-all shadow-sm text-sm font-medium"
        >
          <Plus size={18} />
          <span>Add Employee</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="flex items-center w-full bg-white border border-neutral-200 rounded-xl px-4 py-3 shadow-sm focus-within:ring-2 focus-within:ring-[#9a4a1d]/20 focus-within:border-[#9a4a1d] transition-all">
        <Search className="h-5 w-5 text-neutral-400 flex-shrink-0 mr-3" />
        <input 
          type="text"
          placeholder="Search by name or position..."
          className="flex-1 bg-transparent border-none outline-none text-sm text-neutral-900 placeholder:text-neutral-400 w-full"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Employee Grid */}
      {loading ? (
        <div className="text-center py-12 text-neutral-500">Scanning database...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredEmployees.map((employee) => (
            <div key={employee.id} className="bg-white rounded-xl border border-neutral-200 p-6 shadow-sm hover:shadow-md transition-all duration-200 group">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-lg bg-neutral-100 flex items-center justify-center text-neutral-500 group-hover:bg-[#9a4a1d]/10 group-hover:text-[#9a4a1d] transition-colors">
                    <User className="w-6 h-6" strokeWidth={1.5} />
                  </div>
                  <div>
                    <h3 className="text-neutral-900 font-medium">{employee.name}</h3>
                    <p className="text-xs text-neutral-500 capitalize">{employee.position}</p>
                  </div>
                </div>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-100">Active</span>
              </div>
              <div className="space-y-2 pt-4 border-t border-neutral-100">
                <div className="flex items-center gap-2 text-sm text-neutral-600">
                  <Briefcase className="w-4 h-4 text-neutral-400" />
                  <span>{employee.department}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-neutral-600">
                  <MapPin className="w-4 h-4 text-neutral-400" />
                  <span>{employee.site}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* INI DIA MODALNYA */}
      <AddEmployeeModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        onSuccess={() => {
          loadEmployees(); 
        }}
      />
    </div>
  );
}