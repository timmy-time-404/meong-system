import { X, Check, XCircle } from 'lucide-react';
import { useState } from 'react';
import { api } from '../utils/api';
import { toast } from 'sonner';

interface Approval {
  id: string;
  type: 'training' | 'leave';
  employee: string;
  title: string;
  date: string;
  priority: 'high' | 'medium' | 'low';
}

interface ApprovalModalProps {
  approval: Approval;
  onClose: () => void;
}

export function ApprovalModal({ approval, onClose }: ApprovalModalProps) {
  const [reason, setReason] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleApprove = async () => {
    if (!reason.trim()) {
      toast.error('Please provide a reason for your decision');
      return;
    }
    setIsProcessing(true);
    try {
      if (approval.type === 'training') {
        await api.approveTrainingRequest(approval.id, reason);
      } else {
        await api.approveLeaveRequest(approval.id, reason);
      }
      toast.success('Request approved successfully');
      onClose();
    } catch (error: any) {
      console.error('Approve request error:', error);
      toast.error(error.message || 'Failed to approve request');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!reason.trim()) {
      toast.error('Please provide a reason for your decision');
      return;
    }
    setIsProcessing(true);
    try {
      if (approval.type === 'training') {
        await api.rejectTrainingRequest(approval.id, reason);
      } else {
        await api.rejectLeaveRequest(approval.id, reason);
      }
      toast.success('Request rejected');
      onClose();
    } catch (error: any) {
      console.error('Reject request error:', error);
      toast.error(error.message || 'Failed to reject request');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop with blur */}
      <div 
        className="absolute inset-0 bg-black/20 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden">
        {/* Header */}
        <div className="border-b border-neutral-200 p-6 flex items-center justify-between">
          <div>
            <h3 className="text-neutral-900 mb-1">Approval Request</h3>
            <p className="text-sm text-neutral-500">Review and take action</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg hover:bg-neutral-100 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5 text-neutral-600" strokeWidth={1.5} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Employee Details */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-neutral-500">Employee</span>
              <span className="text-sm text-neutral-900">{approval.employee}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-neutral-500">Request Type</span>
              <span className={`
                px-3 py-1 rounded-lg text-sm
                ${approval.type === 'training' ? 'bg-[#b3a66b]/10 text-[#b3a66b]' : 'bg-neutral-100 text-neutral-600'}
              `}>
                {approval.type === 'training' ? 'Training' : 'Leave'}
              </span>
            </div>
            <div className="pt-2 border-t border-neutral-100">
              <p className="text-sm text-neutral-900">{approval.title}</p>
            </div>
          </div>

          {/* Reason Input */}
          <div className="space-y-2">
            <label className="block text-sm text-neutral-900">
              Decision Reason <span className="text-[#9a4a1d]">*</span>
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Please provide a reason for your decision..."
              className="w-full px-4 py-3 rounded-lg border border-neutral-200 focus:border-[#9a4a1d] focus:outline-none focus:ring-2 focus:ring-[#9a4a1d]/10 resize-none transition-all text-sm"
              rows={4}
              required
            />
            <p className="text-xs text-neutral-500">
              This field is required to complete the approval process
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="border-t border-neutral-200 p-6 flex items-center gap-3">
          <button
            onClick={handleReject}
            disabled={!reason.trim() || isProcessing}
            className="flex-1 px-4 py-3 rounded-lg border border-neutral-200 text-neutral-700 hover:bg-neutral-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
          >
            <XCircle className="w-4 h-4" strokeWidth={1.5} />
            <span className="text-sm">Reject</span>
          </button>
          <button
            onClick={handleApprove}
            disabled={!reason.trim() || isProcessing}
            className="flex-1 px-4 py-3 rounded-lg bg-[#9a4a1d] text-white hover:bg-[#9a4a1d]/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm flex items-center justify-center gap-2"
          >
            <Check className="w-4 h-4" strokeWidth={1.5} />
            <span className="text-sm">Approve</span>
          </button>
        </div>
      </div>
    </div>
  );
}