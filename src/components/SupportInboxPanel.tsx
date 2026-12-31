import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Headphones,
  Loader2,
  Mail,
  Phone,
  RefreshCw,
  Send,
} from 'lucide-react';
import {
  SUPPORT_LIMITS,
  SupportTicket,
  SupportTicketStatus,
  fetchSupportTickets,
  replyToSupportTicket,
} from '../services/supportService';

type StatusFilter = 'all' | SupportTicketStatus;

interface SupportInboxPanelProps {
  agentUid: string;
  agentName: string;
  isAdmin: boolean;
  onOpenCountChange?: (count: number) => void;
}

function formatTimestamp(ticket: SupportTicket): string {
  try {
    const ms = ticket.createdAt?.toMillis();
    if (!ms) return 'Just now';
    return new Date(ms).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'Recently';
  }
}

export function SupportInboxPanel({
  agentUid,
  agentName,
  isAdmin,
  onOpenCountChange,
}: SupportInboxPanelProps) {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<StatusFilter>('all');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [draftReplies, setDraftReplies] = useState<Record<string, string>>({});
  const [busyTicketId, setBusyTicketId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadTickets = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchSupportTickets();
      setTickets(data);
      const openCount = data.filter((t) => t.status === 'open').length;
      onOpenCountChange?.(openCount);
      setDraftReplies((prev) => {
        const next = { ...prev };
        for (const ticket of data) {
          if (next[ticket.ticketId] === undefined) {
            next[ticket.ticketId] = ticket.replyText || '';
          }
        }
        return next;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load customer queries.');
    } finally {
      setLoading(false);
    }
  }, [onOpenCountChange]);

  useEffect(() => {
    void loadTickets();
  }, [loadTickets]);

  const counts = useMemo(
    () => ({
      all: tickets.length,
      open: tickets.filter((t) => t.status === 'open').length,
      answered: tickets.filter((t) => t.status === 'answered').length,
      resolved: tickets.filter((t) => t.status === 'resolved').length,
    }),
    [tickets]
  );

  const filteredTickets = useMemo(() => {
    if (filter === 'all') return tickets;
    return tickets.filter((t) => t.status === filter);
  }, [tickets, filter]);

  const handleCopyContact = async (ticket: SupportTicket) => {
    try {
      await navigator.clipboard.writeText(ticket.contactValue);
      setCopiedId(ticket.ticketId);
      setTimeout(() => setCopiedId((prev) => (prev === ticket.ticketId ? null : prev)), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleUpdateTicket = async (ticket: SupportTicket, nextStatus: SupportTicketStatus) => {
    setError('');
    setSuccess('');
    const replyText = (draftReplies[ticket.ticketId] ?? '').trim();

    if (nextStatus === 'answered' && replyText.length < 2) {
      setError('Please write a response before clicking Send Reply.');
      return;
    }

    setBusyTicketId(ticket.ticketId);
    try {
      await replyToSupportTicket({
        ticketId: ticket.ticketId,
        replyText,
        repliedByUid: agentUid,
        repliedByName: agentName,
        status: nextStatus,
      });

      setTickets((prev) => {
        const updated = prev.map((t) =>
          t.ticketId === ticket.ticketId
            ? {
                ...t,
                replyText,
                repliedByUid: agentUid,
                repliedByName: agentName,
                status: nextStatus,
              }
            : t
        );
        onOpenCountChange?.(updated.filter((t) => t.status === 'open').length);
        return updated;
      });

      setSuccess(
        nextStatus === 'resolved'
          ? `Marked query from ${ticket.customerName} as resolved.`
          : `Reply sent to ${ticket.customerName}.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save reply.');
    } finally {
      setBusyTicketId(null);
    }
  };

  return (
    <div className="bg-white border border-[#E2E5EB] rounded-[24px] p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2E5EB]">
        <div>
          <h2 className="font-display text-[22px] font-bold text-[#0E131F] inline-flex items-center gap-2.5">
            <Headphones className="w-5 h-5 text-[#B45309]" />
            <span>Customer Support Inbox</span>
          </h2>
          <p className="text-[13.5px] text-[#475569] mt-1">
            Review customer questions from the chat widget and send direct replies.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadTickets()}
          disabled={loading}
          className="h-10 px-4 bg-[#F4F5F7] hover:border-[#0E131F] border border-[#E2E5EB] rounded-[12px] text-[13px] font-semibold text-[#0E131F] inline-flex items-center gap-2 shrink-0 cursor-pointer disabled:opacity-60"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Inbox</span>
        </button>
      </div>

      {/* Filter Row */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'all', label: `All (${counts.all})` },
            { id: 'open', label: `Open (${counts.open})` },
            { id: 'answered', label: `Answered (${counts.answered})` },
            { id: 'resolved', label: `Resolved (${counts.resolved})` },
          ] as { id: StatusFilter; label: string }[]
        ).map((item) => {
          const active = filter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={`h-9 px-3.5 rounded-[10px] text-[12.5px] font-semibold border transition-colors cursor-pointer ${
                active
                  ? 'bg-[#FBB019] border-[#D97706] text-[#0E131F]'
                  : 'bg-[#F4F5F7] border-[#E2E5EB] text-[#475569] hover:text-[#0E131F]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {error && (
        <p
          role="alert"
          className="text-[13px] font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-[12px] px-4 py-2.5"
        >
          {error}
        </p>
      )}

      {success && (
        <p
          role="status"
          className="text-[13px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-[12px] px-4 py-2.5"
        >
          {success}
        </p>
      )}

      {loading && tickets.length === 0 ? (
        <div className="py-10 text-center text-[#475569] inline-flex w-full items-center justify-center gap-2 text-[14px]">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Loading customer queries...</span>
        </div>
      ) : filteredTickets.length === 0 ? (
        <div className="py-10 text-center bg-[#F4F5F7] border border-[#E2E5EB] rounded-[18px] px-4">
          <p className="text-[15px] font-semibold text-[#0E131F]">No queries in this view yet.</p>
          <p className="text-[13px] text-[#64748B] mt-1">
            When visitors submit a question in the Chat &amp; Support widget, it appears here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredTickets.map((ticket) => {
            const isLocked = ticket.status === 'resolved' && !isAdmin;
            const isBusy = busyTicketId === ticket.ticketId;
            const draft = draftReplies[ticket.ticketId] ?? '';

            return (
              <div
                key={ticket.ticketId}
                className="bg-[#F4F5F7] border border-[#E2E5EB] rounded-[18px] p-5 space-y-3.5"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[16px] font-bold text-[#0E131F]">
                        {ticket.customerName}
                      </span>
                      <span
                        className={`text-[11.5px] font-semibold uppercase tracking-wide ${
                          ticket.status === 'resolved'
                            ? 'text-emerald-700'
                            : ticket.status === 'answered'
                              ? 'text-[#B45309]'
                              : 'text-[#64748B]'
                        }`}
                      >
                        · {ticket.status}
                      </span>
                    </div>

                    <p className="text-[13px] font-medium text-[#64748B]">
                      {ticket.tourInterest} · {formatTimestamp(ticket)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 bg-white border border-[#E2E5EB] rounded-[10px] px-3 py-1.5">
                    {ticket.contactChannel === 'email' ? (
                      <Mail className="w-3.5 h-3.5 text-[#B45309] shrink-0" />
                    ) : (
                      <Phone className="w-3.5 h-3.5 text-[#B45309] shrink-0" />
                    )}
                    <span className="text-[12.5px] font-mono text-[#0E131F] select-all">
                      {ticket.contactValue}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleCopyContact(ticket)}
                      aria-label={`Copy contact for ${ticket.customerName}`}
                      className="ml-1 text-[#64748B] hover:text-[#0E131F] cursor-pointer"
                    >
                      {copiedId === ticket.ticketId ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="rounded-[12px] bg-white border border-[#E2E5EB] p-3.5">
                  <p className="text-[11.5px] font-semibold text-[#64748B] mb-1">
                    Customer Question
                  </p>
                  <p className="text-[13.5px] text-[#0E131F] whitespace-pre-wrap break-words leading-relaxed">
                    {ticket.question}
                  </p>
                </div>

                {ticket.replyText && (
                  <div className="text-[12px] text-[#64748B]">
                    Last reply by{' '}
                    <span className="font-semibold text-[#0E131F]">
                      {ticket.repliedByName || 'Agent'}
                    </span>
                  </div>
                )}

                {isLocked ? (
                  <div className="rounded-[12px] bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-[12.5px] text-emerald-900 flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" />
                    <div>
                      <p className="font-semibold">Resolved</p>
                      {ticket.replyText && (
                        <p className="mt-0.5 whitespace-pre-wrap break-words">
                          {ticket.replyText}
                        </p>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <textarea
                      rows={3}
                      maxLength={SUPPORT_LIMITS.replyMax}
                      value={draft}
                      onChange={(e) =>
                        setDraftReplies((prev) => ({
                          ...prev,
                          [ticket.ticketId]: e.target.value,
                        }))
                      }
                      placeholder="Write a helpful reply for this customer..."
                      aria-label={`Reply to ${ticket.customerName}`}
                      className="w-full px-3.5 py-2.5 rounded-[12px] bg-white border border-[#E2E5EB] text-[13px] text-[#0E131F] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#D97706] resize-y"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11.5px] text-[#64748B] font-mono tabular-nums">
                        {draft.length}/{SUPPORT_LIMITS.replyMax}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleUpdateTicket(ticket, 'answered')}
                          className="h-9 px-4 rounded-[10px] bg-[#FBB019] hover:bg-[#E59D0A] disabled:opacity-60 text-[12.5px] font-semibold text-[#0E131F] inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          {isBusy ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Send className="w-3.5 h-3.5" />
                          )}
                          <span>Send Reply</span>
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleUpdateTicket(ticket, 'resolved')}
                          className="h-9 px-4 rounded-[10px] bg-white hover:border-[#0E131F] disabled:opacity-60 border border-[#E2E5EB] text-[12.5px] font-semibold text-[#0E131F] inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Mark Resolved</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
