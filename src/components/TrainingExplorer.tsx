import { useState, useEffect } from 'react';
import { Folder, BookOpen, ChevronRight, ArrowLeft, Loader2 } from 'lucide-react';
import { api } from '../utils/api';
import { RequestTrainingModal } from './RequestTrainingModal';

// Tipe Data
interface Category {
  id: string;
  name: string;
  visible_to_dept: string;
}

interface Course {
  id: string;
  title: string;
  description: string;
}

export function TrainingExplorer() {
  // --- STATE ---
  
  // Navigasi: Menyimpan history folder yang sedang dibuka
  const [currentPath, setCurrentPath] = useState<Category[]>([]);
  
  // Data: List folder dan file saat ini
  const [categories, setCategories] = useState<Category[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal Interaction
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // ID Kategori saat ini (ambil yang terakhir di path, atau null jika di Root)
  const currentCategoryId = currentPath.length > 0 ? currentPath[currentPath.length - 1].id : null;

  // --- EFFECTS ---

  // Reload data setiap kali pindah folder
  useEffect(() => {
    loadData();
  }, [currentCategoryId]);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // 1. Ambil Folder (Kategori)
      // Jika di root, parentId = null. Jika di dalam folder, parentId = currentCategoryId
      const cats = await api.getTrainingCategories(currentCategoryId);
      setCategories(cats || []);

      // 2. Ambil File (Training) - HANYA jika kita sedang di dalam folder spesifik
      if (currentCategoryId) {
        const trainings = await api.getTrainingCourses(currentCategoryId);
        setCourses(trainings || []);
      } else {
        setCourses([]); // Di root biasanya tidak ada training, cuma kategori besar
      }

    } catch (error) {
      console.error("Gagal memuat katalog:", error);
    } finally {
      setLoading(false);
    }
  };

  // --- HANDLERS ---

  // Masuk ke dalam folder
  const handleEnterFolder = (category: Category) => {
    setCurrentPath([...currentPath, category]);
  };

  // Kembali satu level ke atas
  const handleBack = () => {
    const newPath = [...currentPath];
    newPath.pop(); // Hapus yang terakhir
    setCurrentPath(newPath);
  };

  // Klik Breadcrumb langsung (misal loncat dari Level 3 ke Root)
  const handleBreadcrumbClick = (index: number) => {
    // Potong path sampai index tersebut
    setCurrentPath(currentPath.slice(0, index + 1));
  };

  // Klik tombol Apply
  const handleApplyClick = (course: Course) => {
    setSelectedCourse(course);
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      
      {/* --- 1. HEADER & BREADCRUMBS --- */}
      <div className="flex items-center gap-4 bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
        {currentPath.length > 0 && (
          <button onClick={handleBack} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
            <ArrowLeft size={20} className="text-gray-600" />
          </button>
        )}
        
        <div className="flex items-center text-sm font-medium text-gray-600 overflow-x-auto no-scrollbar">
          <button 
            onClick={() => setCurrentPath([])} 
            className={`hover:text-[#9a4a1d] transition-colors ${currentPath.length === 0 ? 'text-[#9a4a1d] font-bold' : ''}`}
          >
            Training Catalog
          </button>
          
          {currentPath.map((cat, index) => (
            <div key={cat.id} className="flex items-center whitespace-nowrap">
              <ChevronRight size={16} className="mx-1 text-gray-400" />
              <button 
                onClick={() => handleBreadcrumbClick(index)}
                className={`hover:text-[#9a4a1d] transition-colors ${index === currentPath.length - 1 ? 'text-[#9a4a1d] font-bold' : ''}`}
              >
                {cat.name}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* --- 2. CONTENT AREA --- */}
      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 size={40} className="animate-spin text-[#9a4a1d]" />
        </div>
      ) : (
        <div className="space-y-8">
          
          {/* A. FOLDERS (CATEGORIES) */}
          {categories.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">Categories</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {categories.map((cat) => (
                  <button 
                    key={cat.id}
                    onClick={() => handleEnterFolder(cat)}
                    className="flex items-center gap-4 p-4 bg-white border border-gray-200 rounded-xl hover:shadow-md hover:border-[#9a4a1d]/30 transition-all group text-left"
                  >
                    <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600 group-hover:bg-[#9a4a1d]/10 group-hover:text-[#9a4a1d] transition-colors">
                      <Folder size={24} fill="currentColor" className="opacity-80" />
                    </div>
                    <span className="font-semibold text-gray-800 group-hover:text-[#9a4a1d]">{cat.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* B. FILES (COURSES) */}
          {courses.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">Available Courses</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {courses.map((course) => (
                  <div key={course.id} className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center text-green-600 flex-shrink-0">
                        <BookOpen size={20} />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-gray-900 mb-1">{course.title}</h4>
                        <p className="text-sm text-gray-500 line-clamp-2">{course.description}</p>
                        
                        <div className="mt-4 pt-3 border-t border-gray-50 flex justify-end">
                          <button 
                            onClick={() => handleApplyClick(course)}
                            className="text-sm font-medium text-[#9a4a1d] hover:underline flex items-center gap-1"
                          >
                            View Details & Apply →
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* EMPTY STATE */}
          {categories.length === 0 && courses.length === 0 && (
            <div className="text-center py-20 bg-gray-50 rounded-xl border border-dashed border-gray-300">
              <p className="text-gray-400 font-medium">This folder is empty.</p>
            </div>
          )}
        </div>
      )}

      {/* --- 3. REQUEST MODAL --- */}
      <RequestTrainingModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)}
        course={selectedCourse}
        onSuccess={() => {
          // Opsional: Berikan feedback visual atau redirect ke "My Requests"
          console.log("Request berhasil diajukan!");
        }}
      />
    </div>
  );
}