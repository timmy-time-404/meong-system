import { AlertCircle } from 'lucide-react';

interface CompetencyGaugeProps {
  stats: any; // Menerima data statistik dari API
}

export function CompetencyGauge({ stats }: CompetencyGaugeProps) {
  // Ambil nilai dari props, default ke 0 jika belum ada
  const teamReadiness = stats?.teamReadiness || 0;
  
  // Konfigurasi Lingkaran SVG
  const radius = 90;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (teamReadiness / 100) * circumference;

  return (
    <div className="bg-white rounded-xl border border-neutral-200 p-8 shadow-md h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-bold text-neutral-900 mb-1">Team Readiness</h2>
          <p className="text-sm text-neutral-500">Overall competency score.</p>
        </div>
        <div className="w-8 h-8 rounded-lg bg-[#9a4a1d]/10 flex items-center justify-center">
          <AlertCircle className="w-4 h-4 text-[#9a4a1d]" strokeWidth={1.5} />
        </div>
      </div>

      <div className="flex flex-col items-center justify-center flex-1 py-4">
        <div className="relative w-48 h-48">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 200 200">
            {/* Background Circle */}
            <circle
              cx="100" cy="100" r={radius}
              fill="none" stroke="#f5f5f5" strokeWidth="12"
            />
            {/* Progress Circle */}
            <circle
              cx="100" cy="100" r={radius}
              fill="none" stroke="#9a4a1d" strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-1000 ease-out"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="text-4xl font-bold text-neutral-900">{teamReadiness}%</div>
            <div className="text-xs text-neutral-500 uppercase tracking-wider mt-1">Ready</div>
          </div>
        </div>

        {/* Detail Text */}
        <div className="mt-8 w-full space-y-3">
          <div className="flex items-center justify-between border-b border-neutral-100 pb-2">
            <span className="text-sm text-neutral-600">Critical Gaps</span>
            <span className="text-sm font-bold text-red-600">{stats?.criticalGaps || 0} positions</span>
          </div>
          <div className="flex items-center justify-between border-b border-neutral-100 pb-2">
            <span className="text-sm text-neutral-600">Training Active</span>
            <span className="text-sm font-bold text-blue-600">{stats?.trainingInProgress || 0} employees</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-neutral-600">Avg Competency</span>
            <span className="text-sm font-bold text-[#9a4a1d]">Level {stats?.avgCompetencyLevel || '0.0'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}