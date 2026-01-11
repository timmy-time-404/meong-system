import { useState, useEffect } from 'react';
import { ChevronDown, ChevronRight, User, Briefcase } from 'lucide-react';
import { api } from '../utils/api';

// Tipe Data Node
interface EmployeeNode {
  id: string;
  name: string;
  position: string;
  manager_id: string | null;
  external_manager_id?: string;
  external_manager_name?: string;
  children?: EmployeeNode[];
  level: number;
  isExternal?: boolean;
}

// --- ALGORITMA PENYUSUN POHON ---
const buildTree = (items: any[]): EmployeeNode[] => {
  const dataMap: { [key: string]: EmployeeNode } = {};
  const roots: EmployeeNode[] = [];

  // 1. Normalisasi Data
  items.forEach(item => {
    dataMap[item.id] = {
      id: item.id,
      name: item.name, // Pastikan API mengirim 'name' (bukan full_name)
      position: item.position, // Pastikan API mengirim 'position' (bukan job_title)
      manager_id: item.manager_id,
      external_manager_id: item.external_manager_id,
      external_manager_name: item.external_manager_name,
      children: [],
      level: 0
    };
  });

  // 2. Handling External Manager (Bos Palsu)
  items.forEach(item => {
    if (item.external_manager_name && !item.manager_id) {
      // Buat ID unik untuk node bos eksternal
      // Gunakan external_manager_id jika ada, kalau tidak pakai nama
      const extIdRaw = item.external_manager_id || item.external_manager_name;
      const extNodeId = `EXT-${extIdRaw.replace(/\s+/g, '-')}`;
      
      if (!dataMap[extNodeId]) {
        const fakeBoss: EmployeeNode = {
          id: extNodeId,
          name: item.external_manager_name,
          position: 'External Supervisor',
          manager_id: null,
          children: [],
          level: 0,
          isExternal: true
        };
        dataMap[extNodeId] = fakeBoss;
        roots.push(fakeBoss);
      }
      // Link ke bos palsu
      dataMap[extNodeId].children?.push(dataMap[item.id]);
      item.manager_id = extNodeId; 
    }
  });

  // 3. Linking Internal
  items.forEach(item => {
    if (item.manager_id?.startsWith('EXT-')) return; // Skip yg sudah dihandle di atas

    const node = dataMap[item.id];
    if (item.manager_id && dataMap[item.manager_id]) {
      dataMap[item.manager_id].children?.push(node);
    } else {
      // Masukkan ke root jika belum ada (Top Level)
      if (!roots.find(r => r.id === node.id)) {
        roots.push(node);
      }
    }
  });

  // 4. Hitung Level (Rekursif)
  const calculateLevels = (nodes: EmployeeNode[], currentLevel: number) => {
    nodes.forEach(node => {
      node.level = currentLevel;
      if (node.children && node.children.length > 0) {
        calculateLevels(node.children, currentLevel + 1);
      }
    });
  };

  calculateLevels(roots, 1);
  return roots;
};

// --- KOMPONEN NODE UI ---
function TreeNode({ employee, depth }: { employee: EmployeeNode; depth: number }) {
  const [isExpanded, setIsExpanded] = useState(true);
  const hasChildren = employee.children && employee.children.length > 0;

  return (
    <div className="flex flex-col">
      <div className="flex items-center relative" style={{ paddingLeft: `${depth * 32}px` }}>
        {/* Garis Vertikal & Horizontal */}
        {depth > 0 && (
          <>
            <div className="absolute left-[15px] top-[-20px] bottom-1/2 w-px bg-gray-300 -ml-px" style={{ left: `${(depth * 32) - 16}px` }} />
            <div className="absolute w-4 h-px bg-gray-300 top-1/2" style={{ left: `${(depth * 32) - 16}px` }} />
          </>
        )}

        {/* KARTU USER */}
        <div 
          className={`flex items-center justify-between w-full p-4 mb-3 rounded-xl border shadow-sm transition-all duration-200
            ${employee.isExternal 
              ? 'bg-orange-50 border-orange-200' 
              : 'bg-white border-gray-200 hover:shadow-md'
            }
            ${hasChildren ? 'cursor-pointer' : ''}
          `}
          onClick={() => hasChildren && setIsExpanded(!isExpanded)}
        >
          <div className="flex items-center gap-4">
            {hasChildren ? (
              <div className="p-1 rounded-md text-gray-500 hover:bg-black/5 transition-colors">
                {isExpanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
              </div>
            ) : <div className="w-[26px]"></div>}

            <div className={`w-10 h-10 rounded-lg flex items-center justify-center border 
              ${employee.isExternal ? 'bg-orange-100 text-orange-600 border-orange-200' : 'bg-gray-50 text-gray-400 border-gray-100'}`}>
              {employee.isExternal ? <Briefcase size={20} /> : <User size={20} />}
            </div>

            <div>
              <h4 className="text-sm font-bold text-gray-900 leading-tight">{employee.name}</h4>
              <p className="text-xs text-gray-500 mt-0.5 font-medium">{employee.position}</p>
            </div>
          </div>

          <div className={`px-3 py-1 rounded-full text-xs font-bold border 
            ${employee.isExternal 
              ? 'bg-orange-100 text-orange-700 border-orange-200' 
              : 'bg-[#b3a66b]/10 text-[#b3a66b] border-[#b3a66b]/20'}`}>
            {employee.isExternal ? 'External' : `Level ${employee.level}`}
          </div>
        </div>
      </div>

      {/* ANAK-ANAK (Children) */}
      {isExpanded && hasChildren && (
        <div className="flex flex-col relative">
          <div className="absolute w-px bg-gray-200 top-0 bottom-4" style={{ left: `${(depth + 1) * 32 - 16}px` }} />
          {employee.children!.map((child) => (
            <TreeNode key={child.id} employee={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

// --- KOMPONEN UTAMA ---
export function OrganizationStructure() {
  const [treeData, setTreeData] = useState<EmployeeNode[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        // Panggil API
        const response = await api.getEmployees();
        
        // Pastikan response.employees adalah array
        const list = response.employees || [];
        
        if (Array.isArray(list) && list.length > 0) {
          const tree = buildTree(list);
          setTreeData(tree);
        } else {
          console.warn("Data karyawan kosong atau format salah:", response);
          setTreeData([]);
        }
      } catch (error) {
        console.error("Gagal memuat struktur:", error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Organization Structure</h1>
        <p className="text-sm text-gray-500">Visual hierarchy of PT. Merdeka Mining Service</p>
      </div>
      <div className="bg-gray-50 rounded-xl p-8 border border-gray-200 min-h-[400px] overflow-x-auto">
        {loading ? (
          <div className="text-center py-10 text-gray-400 animate-pulse">Loading hierarchy...</div>
        ) : treeData.length > 0 ? (
          <div className="space-y-1">
            {treeData.map((rootNode) => (
              <TreeNode key={rootNode.id} employee={rootNode} depth={0} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-xl">
            <p className="text-gray-500 font-medium">No employees found.</p>
            <p className="text-sm text-gray-400">Please add employees and assign managers first.</p>
          </div>
        )}
      </div>
    </div>
  );
}