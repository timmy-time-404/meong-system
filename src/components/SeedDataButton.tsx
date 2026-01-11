import { useState } from 'react';
import { Database } from 'lucide-react';
import { api } from '../utils/api';
import { toast } from 'sonner';

export function SeedDataButton() {
  const [loading, setLoading] = useState(false);

  const seedData = async () => {
    setLoading(true);
    try {
      // Seed employees
      const employees = [
        { name: 'Sarah Chen', position: 'Senior Developer', department: 'Engineering', level: 3 },
        { name: 'Michael Brown', position: 'Developer', department: 'Engineering', level: 2 },
        { name: 'Emily Davis', position: 'Product Manager', department: 'Product', level: 4 },
        { name: 'James Wilson', position: 'Project Manager', department: 'Operations', level: 3 },
        { name: 'Anna Martinez', position: 'Operations Manager', department: 'Operations', level: 4 },
      ];

      for (const emp of employees) {
        await api.createEmployee(emp);
      }

      // Seed training requests
      const trainingRequests = [
        {
          employee: 'Sarah Chen',
          course: 'Leadership Training Program',
          duration: '4 weeks',
          competency: 'Leadership',
          currentLevel: 3,
          targetLevel: 5,
        },
        {
          employee: 'Emily Davis',
          course: 'Advanced Excel Certification',
          duration: '2 weeks',
          competency: 'Data Analysis',
          currentLevel: 3,
          targetLevel: 4,
        },
        {
          employee: 'James Wilson',
          course: 'Project Management Workshop',
          duration: '3 weeks',
          competency: 'Project Management',
          currentLevel: 2,
          targetLevel: 4,
        },
      ];

      for (const req of trainingRequests) {
        await api.createTrainingRequest(req);
      }

      // Seed leave requests
      const leaveRequests = [
        {
          employee: 'Michael Brown',
          title: 'Annual Leave Request (5 days)',
          days: 5,
          startDate: '2025-12-01',
          endDate: '2025-12-05',
          priority: 'medium',
        },
        {
          employee: 'Anna Martinez',
          title: 'Sick Leave (2 days)',
          days: 2,
          startDate: '2025-11-20',
          endDate: '2025-11-21',
          priority: 'high',
        },
      ];

      for (const req of leaveRequests) {
        await api.createLeaveRequest(req);
      }

      // Seed competencies
      const competencies = [
        {
          employeeId: 'Sarah Chen',
          competencies: [
            { skill: 'Technical Skills', required: 4, current: 4, gap: 0 },
            { skill: 'Leadership', required: 5, current: 3, gap: 2 },
            { skill: 'Communication', required: 4, current: 4, gap: 0 },
          ],
        },
        {
          employeeId: 'Emily Davis',
          competencies: [
            { skill: 'Data Analysis', required: 4, current: 3, gap: 1 },
            { skill: 'Product Strategy', required: 5, current: 4, gap: 1 },
            { skill: 'User Research', required: 4, current: 3, gap: 1 },
          ],
        },
      ];

      for (const comp of competencies) {
        await api.setCompetencies(comp.employeeId, comp.competencies);
      }

      toast.success('Sample data loaded successfully!');
    } catch (error: any) {
      console.error('Seed data error:', error);
      toast.error('Failed to load sample data: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={seedData}
      disabled={loading}
      className="fixed bottom-8 right-8 px-4 py-3 rounded-lg bg-[#b3a66b] text-white hover:bg-[#b3a66b]/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg flex items-center gap-2 z-50"
    >
      <Database className="w-5 h-5" strokeWidth={1.5} />
      <span className="text-sm">{loading ? 'Loading...' : 'Load Sample Data'}</span>
    </button>
  );
}
