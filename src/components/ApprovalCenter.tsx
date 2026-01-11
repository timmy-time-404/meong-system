import { Clock, User } from 'lucide-react';
import { useState, useEffect } from 'react';
import { ApprovalModal } from './ApprovalModal';
import { api } from '../utils/api';

interface Approval {
  id: string;
  type: 'training' | 'leave';
  employee: string;
  title: string;
  date: string;
  priority: 'high' | 'medium' | 'low';
  status: string;
}

export function ApprovalCenter() {
  const [selectedApproval, setSelectedApproval] = useState<Approval | null>(null);
  const [approvals, setApprovals] = useState<Approval[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadApprovals();
  }, []);

  const loadApprovals = async () => {
    try {
      const [trainingData, leaveData] = await Promise.all([
        api.getTrainingRequests(),
        api.getLeaveRequests()
      ]);

      const trainingApprovals = trainingData.requests
        .filter((r: any) => r.status === 'pending')
        .map((r: any) => ({
          id: r.id,
          type: 'training' as const,
          employee: r.employee || 'Unknown Employee',
          title: r.course || r.title,
          date: formatDate(r.createdAt),
          priority: 'medium' as const,
          status: r.status
        }));

      const leaveApprovals = leaveData.requests
        .filter((r: any) => r.status === 'pending')
        .map((r: any) => ({
          id: r.id,
          type: 'leave' as const,
          employee: r.employee || 'Unknown Employee',
          title: r.title || `Leave Request (${r.days} days)`,
          date: formatDate(r.createdAt),
          priority: r.priority || 'medium' as const,
          status: r.status
        }));

      setApprovals([...trainingApprovals, ...leaveApprovals]);
    } catch (error) {
      console.error('Failed to load approvals:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'Recently';
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    return date.toLocaleDateString();
  };

  const handleApprovalComplete = () => {
    setSelectedApproval(null);
    loadApprovals();
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-neutral-200 p-8 shadow-md backdrop-blur-sm">
        <div className="flex items-center justify-center py-12">
          <p className="text-sm text-neutral-500">Loading approvals...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="bg-white rounded-xl border border-neutral-200 p-8 shadow-md backdrop-blur-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-neutral-900 mb-1">Approval Center</h2>
            <p className="text-sm text-neutral-500">Pending actions requiring your approval</p>
          </div>
          <div className="px-3 py-1 rounded-full bg-[#9a4a1d] text-white text-sm">
            {approvals.length}
          </div>
        </div>

        {approvals.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-sm text-neutral-500">No pending approvals</p>
          </div>
        ) : (
          <div className="space-y-2">
            {approvals.map((approval) => (
              <button
                key={approval.id}
                onClick={() => setSelectedApproval(approval)}
                className="w-full text-left p-4 rounded-lg border border-neutral-200 hover:border-[#9a4a1d]/30 hover:bg-neutral-50/50 transition-all duration-200 group"
              >
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-neutral-100 flex items-center justify-center flex-shrink-0 group-hover:bg-[#9a4a1d]/10 transition-colors">
                    <User className="w-4 h-4 text-neutral-600 group-hover:text-[#9a4a1d]" strokeWidth={1.5} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm text-neutral-900">{approval.employee}</span>
                      <span className={`
                        px-2 py-0.5 rounded text-xs
                        ${approval.type === 'training' ? 'bg-[#b3a66b]/10 text-[#b3a66b]' : 'bg-neutral-100 text-neutral-600'}
                      `}>
                        {approval.type === 'training' ? 'Training' : 'Leave'}
                      </span>
                    </div>
                    <p className="text-sm text-neutral-600 mb-1">{approval.title}</p>
                    <div className="flex items-center gap-1 text-xs text-neutral-400">
                      <Clock className="w-3 h-3" />
                      <span>{approval.date}</span>
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {selectedApproval && (
        <ApprovalModal
          approval={selectedApproval}
          onClose={handleApprovalComplete}
        />
      )}
    </>
  );
}