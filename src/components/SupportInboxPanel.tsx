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
    <div className="bg-[#052FAE] border border-white/15 rounded-2xl p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/15">
        <div>
          <h2 className="font-display text-[24px] font-medium text-white inline-flex items-center gap-2.5">
            <Headphones className="w-5 h-5 text-blue-200" />
            <span>Customer Support Inbox</span>
          </h2>
          <p className="text-[13.5px] text-blue-100 mt-1">
            Review customer questions from the chat widget and send direct replies.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadTickets()}
          disabled={loading}
          className="h-10 px-4 bg-[#001B73] hover:bg-[#1D4ED8] border border-white/25 rounded-lg text-[13px] font-semibold text-white inline-flex items-center gap-2 shrink-0 cursor-pointer disabled:opacity-60"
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
              className={`h-9 px-3.5 rounded-lg text-[12.5px] font-semibold border transition-colors cursor-pointer ${
                active
                  ? 'bg-[#1D4ED8] border-white/30 text-white'
                  : 'bg-[#001B73] border-white/15 text-blue-100 hover:text-white'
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
          className="text-[13px] font-medium text-rose-100 bg-rose-500/20 border border-rose-300/40 rounded-lg px-4 py-2.5"
        >
          {error}
        </p>
      )}

      {success && (
        <p
          role="status"
          className="text-[13px] font-medium text-emerald-100 bg-emerald-500/20 border border-emerald-300/40 rounded-lg px-4 py-2.5"
        >
          {success}
        </p>
      )}

      {loading && tickets.length === 0 ? (
        <div className="py-10 text-center text-blue-100 inline-flex w-full items-center justify-center gap-2 text-[14px]">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Loading customer queries...</span>
        </div>
      ) : filteredTickets.length === 0 ? (
        <div className="py-10 text-center bg-[#001B73] border border-white/15 rounded-xl px-4">
          <p className="text-[15px] font-medium text-white">No queries in this view yet.</p>
          <p className="text-[13px] text-blue-200 mt-1">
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
                className="bg-[#001B73] border border-white/15 rounded-xl p-5 space-y-3.5"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[16px] font-semibold text-white">
                        {ticket.customerName}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[11px] font-semibold uppercase tracking-wide border ${
                          ticket.status === 'resolved'
                            ? 'bg-emerald-500/20 border-emerald-300/40 text-emerald-100'
                            : ticket.status === 'answered'
                              ? 'bg-[#1D4ED8] border-white/30 text-white'
                              : 'bg-[#052FAE] border-white/25 text-blue-100'
                        }`}
                      >
                        {ticket.status}
                      </span>
                    </div>

                    <p className="text-[13px] font-medium text-blue-200">
                      {ticket.tourInterest} · {formatTimestamp(ticket)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 bg-[#052FAE] border border-white/15 rounded-lg px-3 py-1.5">
                    {ticket.contactChannel === 'email' ? (
                      <Mail className="w-3.5 h-3.5 text-blue-200 shrink-0" />
                    ) : (
                      <Phone className="w-3.5 h-3.5 text-blue-200 shrink-0" />
                    )}
                    <span className="text-[12.5px] font-mono text-white select-all">
                      {ticket.contactValue}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleCopyContact(ticket)}
                      aria-label={`Copy contact for ${ticket.customerName}`}
                      className="ml-1 text-blue-200 hover:text-white cursor-pointer"
                    >
                      {copiedId === ticket.ticketId ? (
                        <Check className="w-3.5 h-3.5 text-emerald-300" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="rounded-lg bg-[#052FAE]/60 border border-white/15 p-3.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-blue-200 mb-1">
                    Customer Question
                  </p>
                  <p className="text-[13.5px] text-white whitespace-pre-wrap break-words leading-relaxed">
                    {ticket.question}
                  </p>
                </div>

                {ticket.replyText && (
                  <div className="text-[12px] text-blue-200">
                    Last reply by{' '}
                    <span className="font-semibold text-white">
                      {ticket.repliedByName || 'Agent'}
                    </span>
                  </div>
                )}

                {isLocked ? (
                  <div className="rounded-lg bg-emerald-500/15 border border-emerald-300/30 px-3.5 py-2.5 text-[12.5px] text-emerald-100 flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-white">Resolved</p>
                      {ticket.replyText && (
                        <p className="mt-0.5 text-emerald-50 whitespace-pre-wrap break-words">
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
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#012390] border border-white/25 text-[13px] text-white placeholder:text-blue-200/70 focus:outline-none focus:border-white resize-y"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11.5px] text-blue-200/80 font-mono tabular-nums">
                        {draft.length}/{SUPPORT_LIMITS.replyMax}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleUpdateTicket(ticket, 'answered')}
                          className="h-9 px-4 rounded-lg bg-[#1D4ED8] hover:bg-[#2563EB] disabled:opacity-60 border border-white/25 text-[12.5px] font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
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
                          className="h-9 px-4 rounded-lg bg-[#052FAE] hover:bg-white/15 disabled:opacity-60 border border-white/25 text-[12.5px] font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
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
