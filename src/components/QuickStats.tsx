import { Users, TrendingUp, Clock, CheckCircle } from 'lucide-react';

interface QuickStatsProps {
  stats: any;
}

export function QuickStats({ stats }: QuickStatsProps) {
  if (!stats) return null;
  
  const statsData = [
    { label: 'Total Employees', value: stats.totalEmployees || '0', icon: Users, change: '+12%' },
    { label: 'Avg Competency Level', value: stats.avgCompetencyLevel || '0.0', icon: TrendingUp, change: '+0.3' },
    { label: 'Pending Approvals', value: stats.pendingApprovals || '0', icon: Clock, change: '-2' },
    { label: 'Completed Trainings', value: stats.completedTrainings || '0', icon: CheckCircle, change: '+28' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {statsData.map((stat) => {
        const Icon = stat.icon;
        return (
          <div
            key={stat.label}
            className="bg-white rounded-xl border border-neutral-200 p-5 shadow-sm hover:shadow-md transition-shadow duration-200"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 rounded-lg bg-neutral-50 flex items-center justify-center">
                <Icon className="w-5 h-5 text-neutral-600" strokeWidth={1.5} />
              </div>
              <span className="text-xs text-[#b3a66b]">{stat.change}</span>
            </div>
            <div className="text-2xl text-neutral-900 mb-1">{stat.value}</div>
            <div className="text-xs text-neutral-500">{stat.label}</div>
          </div>
        );
      })}
    </div>
  );
}