interface CompetencyData {
  skill: string;
  required: number;
  current: number;
  gap: number;
}

interface CompetencyGapChartProps {
  data: CompetencyData[];
}

export function CompetencyGapChart({ data }: CompetencyGapChartProps) {
  const maxLevel = 5;

  return (
    <div className="space-y-6">
      {data.map((item) => (
        <div key={item.skill} className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-neutral-900">{item.skill}</span>
            <div className="flex items-center gap-4 text-xs">
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-[#9a4a1d]" />
                <span className="text-neutral-500">Target: <span className="font-bold text-neutral-900">{item.required}</span></span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-neutral-300" />
                <span className="text-neutral-500">Current: <span className="font-bold text-neutral-900">{item.current}</span></span>
              </div>
              <span className={`font-bold ${item.gap > 0 ? 'text-red-600' : 'text-green-600'}`}>
                {item.gap > 0 ? `Gap: -${item.gap}` : 'On Track'}
              </span>
            </div>
          </div>

          <div className="relative h-3 bg-neutral-100 rounded-full overflow-hidden">
            {/* Current Level Bar (Abu-abu) */}
            <div
              className="absolute top-0 left-0 h-full bg-neutral-300 rounded-full transition-all duration-1000"
              style={{ width: `${(item.current / maxLevel) * 100}%` }}
            />
            
            {/* Target Level Marker (Garis Merah Tipis) */}
            <div
              className="absolute top-0 h-full w-1 bg-[#9a4a1d] z-10"
              style={{ left: `${(item.required / maxLevel) * 100}%` }}
            />
          </div>
        </div>
      ))}

      <div className="pt-6 border-t border-neutral-100 grid grid-cols-5 gap-2 text-center">
        {['Beginner', 'Basic', 'Intermediate', 'Advanced', 'Expert'].map((label, i) => (
          <div key={label} className="text-[10px] text-neutral-400 uppercase tracking-wider font-medium">
            Lvl {i + 1}<br/>{label}
          </div>
        ))}
      </div>
    </div>
  );
}