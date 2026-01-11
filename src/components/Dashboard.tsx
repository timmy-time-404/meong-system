import { useEffect, useState } from 'react';
import { CompetencyGauge } from './CompetencyGauge';
import { ApprovalCenter } from './ApprovalCenter';
import { QuickStats } from './QuickStats';
import { api } from '../utils/api';

export function Dashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const { stats: dashboardStats } = await api.getDashboardStats();
      setStats(dashboardStats);
    } catch (error) {
      console.error('Failed to load dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <div className="w-12 h-12 rounded-lg bg-[#9a4a1d]/10 flex items-center justify-center mx-auto mb-4 animate-pulse">
            <div className="w-6 h-6 rounded-full bg-[#9a4a1d]" />
          </div>
          <p className="text-sm text-neutral-500">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-neutral-900 mb-1">Manager Dashboard</h1>
        <p className="text-neutral-500 text-sm">Overview of team performance and pending actions</p>
      </div>

      <QuickStats stats={stats} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CompetencyGauge stats={stats} />
        <ApprovalCenter />
      </div>
    </div>
  );
}