import { Lead, pipelineColumns, formatCurrency } from '@/data/sampleData';
import {
  Pencil, MessageSquare, FileText, Clock, UserPlus, Trash2, Send, XCircle,
  Handshake, Mail, CalendarClock, Phone, Video, AlertCircle, Eye, MoreVertical,
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { useState } from 'react';

interface LeadTableViewProps {
  leads: Lead[];
  onSelectLead: (lead: Lead) => void;
  onEditQuote: (lead: Lead) => void;
  onUpdateLead: (id: string, updates: Partial<Lead>) => void;
  onDeleteLead: (id: string) => void;
  onOpenProposal: (lead: Lead) => void;
  onSendEmail: (lead: Lead) => void;
  onPreviewPDF: (lead: Lead) => void;
}

const SOURCE_BADGE: Record<string, string> = {
  IndiaMART:  'bg-orange-100 text-orange-700 border-orange-200',
  TradeIndia: 'bg-blue-100 text-blue-700 border-blue-200',
  JustDial:   'bg-red-100 text-red-700 border-red-200',
  Direct:     'bg-muted text-muted-foreground border-border',
};

const statusBadge: Record<string, string> = {
  'new': 'bg-info/10 text-info border-info/20',
  'email-received': 'bg-primary/10 text-primary border-primary/20',
  'quotation-generated': 'bg-accent/10 text-accent border-accent/20',
  'review-pending': 'bg-warning/10 text-warning border-warning/20',
  'sent-to-client': 'bg-success/10 text-success border-success/20',
  'closed': 'bg-muted text-muted-foreground border-border',
  'in-talks': 'bg-primary/10 text-primary border-primary/20',
  'negotiation': 'bg-warning/10 text-warning border-warning/20',
  'converted': 'bg-success/10 text-success border-success/20',
  'lost': 'bg-destructive/10 text-destructive border-destructive/20',
};

const reminderTypeIcons: Record<string, typeof Phone> = {
  call: Phone, email: Mail, meeting: Video, whatsapp: MessageSquare,
};

const reminderTypeColors: Record<string, string> = {
  call: 'text-primary', email: 'text-accent', meeting: 'text-warning', whatsapp: 'text-success',
};

function LeadActions({ lead, onEditQuote, onSelectLead, onUpdateLead, onDeleteLead, onOpenProposal, onSendEmail, onPreviewPDF }: {
  lead: Lead;
} & Omit<LeadTableViewProps, 'leads'>) {
  const [open, setOpen] = useState(false);

  const actions = [
    { label: 'Edit Quote', icon: Pencil, onClick: () => onEditQuote(lead) },
    { label: 'View PDF', icon: Eye, onClick: () => onPreviewPDF(lead) },
    { label: 'Send Email', icon: Send, onClick: () => onSendEmail(lead), className: 'text-accent' },
    { label: 'Proposal', icon: FileText, onClick: () => onOpenProposal(lead), className: 'text-primary' },
    { label: 'History', icon: Clock, onClick: () => onSelectLead(lead) },
    { label: 'In Talks', icon: Handshake, onClick: () => { onUpdateLead(lead.id, { status: 'in-talks' }); toast({ title: 'Status Updated' }); } },
    { label: 'Convert', icon: UserPlus, onClick: () => { onUpdateLead(lead.id, { status: 'converted' }); toast({ title: '🎉 Converted!' }); }, className: 'text-success' },
    { label: 'Negotiation', icon: Mail, onClick: () => { onUpdateLead(lead.id, { status: 'negotiation' }); toast({ title: 'In Negotiation' }); } },
    { label: 'Lost', icon: XCircle, onClick: () => { onUpdateLead(lead.id, { status: 'lost' }); toast({ title: 'Lead Lost', variant: 'destructive' }); }, className: 'text-destructive' },
    { label: 'Delete', icon: Trash2, onClick: () => { onDeleteLead(lead.id); toast({ title: 'Deleted', variant: 'destructive' }); }, className: 'text-destructive' },
  ];

  return (
    <div className="relative">
      {/* Desktop: inline buttons */}
      <div className="hidden lg:flex flex-col gap-1.5">
        <div className="flex items-center gap-1.5">
          {actions.slice(0, 4).map(a => (
            <button key={a.label} onClick={a.onClick} className={`flex items-center gap-1 px-2 py-1 text-xs font-medium border border-border rounded-lg hover:bg-muted transition-colors ${a.className || 'text-foreground'}`}>
              <a.icon className="w-3.5 h-3.5" /> {a.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          {actions.slice(4, 8).map(a => (
            <button key={a.label} onClick={a.onClick} className={`flex items-center gap-1 px-2 py-1 text-xs font-medium border border-border rounded-lg hover:bg-muted transition-colors ${a.className || 'text-foreground'}`}>
              <a.icon className="w-3.5 h-3.5" /> {a.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          {actions.slice(8).map(a => (
            <button key={a.label} onClick={a.onClick} className={`flex items-center gap-1 px-2 py-1 text-xs font-medium border border-border rounded-lg hover:bg-muted transition-colors ${a.className || 'text-foreground'}`}>
              <a.icon className="w-3.5 h-3.5" /> {a.label}
            </button>
          ))}
        </div>
      </div>

      {/* Mobile: dropdown menu */}
      <div className="lg:hidden">
        <button onClick={() => setOpen(!open)} className="p-2 rounded-lg hover:bg-muted transition-colors">
          <MoreVertical className="w-5 h-5 text-muted-foreground" />
        </button>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <div className="absolute right-0 top-10 z-50 bg-card border border-border rounded-xl shadow-xl py-1 w-44">
              {actions.map(a => (
                <button key={a.label} onClick={() => { a.onClick(); setOpen(false); }} className={`w-full flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted transition-colors ${a.className || 'text-foreground'}`}>
                  <a.icon className="w-4 h-4" /> {a.label}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export function LeadTableView(props: LeadTableViewProps) {
  const { leads } = props;
  const isOverdue = (dateStr: string) => new Date(dateStr) < new Date();

  return (
    <>
      {/* Mobile card view */}
      <div className="lg:hidden space-y-3">
        {leads.map(lead => {
          const statusLabel = pipelineColumns.find(c => c.id === lead.status)?.title ?? lead.status.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
          const emailSent = lead.status === 'sent-to-client' || lead.status === 'closed' || lead.status === 'converted';
          const reminder = lead.followupReminder;
          const ReminderIcon = reminder ? (reminderTypeIcons[reminder.type] || CalendarClock) : CalendarClock;
          const overdue = reminder && isOverdue(reminder.date);

          const source = lead.emailSource || 'Direct';
          const sourceClass = SOURCE_BADGE[source] || SOURCE_BADGE.Direct;

          return (
            <div
              key={lead.id}
              onClick={() => props.onEditQuote(lead)}
              className="bg-card rounded-xl border border-border p-4 cursor-pointer hover:border-primary/40 hover:shadow-sm transition-all"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-semibold text-sm text-foreground">{lead.clientName}</h3>
                    <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${sourceClass}`}>{source}</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{lead.companyName}</p>
                </div>
                <div onClick={e => e.stopPropagation()}>
                  <LeadActions lead={lead} {...props} />
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium border ${statusBadge[lead.status] || 'bg-muted text-muted-foreground border-border'}`}>
                  {statusLabel}
                </span>
                {emailSent ? (
                  <span className="text-xs px-2 py-0.5 rounded-full font-medium border bg-success/10 text-success border-success/20">Sent</span>
                ) : (
                  <span className="text-xs px-2 py-0.5 rounded-full font-medium border bg-destructive/10 text-destructive border-destructive/20">Not Sent</span>
                )}
                {lead.amount > 0 && <span className="text-sm font-medium text-foreground ml-auto">{formatCurrency(lead.amount)}</span>}
              </div>
              {reminder && (
                <div className={`flex items-center gap-1.5 mt-2 text-xs ${overdue ? 'text-destructive' : 'text-muted-foreground'}`}>
                  {overdue && <AlertCircle className="w-3 h-3" />}
                  <ReminderIcon className={`w-3.5 h-3.5 ${reminderTypeColors[reminder.type] || ''}`} />
                  <span className={overdue ? 'font-medium' : ''}>{new Date(reminder.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span>
                  <span className="text-muted-foreground truncate">{reminder.note}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Desktop table view */}
      <div className="hidden lg:block bg-card rounded-xl border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-muted/50">
                <th className="text-left px-4 py-3.5 text-xs font-semibold text-primary uppercase tracking-wider">Name</th>
                <th className="text-left px-4 py-3.5 text-xs font-semibold text-primary uppercase tracking-wider">Phone</th>
                <th className="text-left px-4 py-3.5 text-xs font-semibold text-primary uppercase tracking-wider">Company</th>
                <th className="text-right px-4 py-3.5 text-xs font-semibold text-primary uppercase tracking-wider">Amount</th>
                <th className="text-left px-4 py-3.5 text-xs font-semibold text-primary uppercase tracking-wider">Status</th>
                <th className="text-left px-4 py-3.5 text-xs font-semibold text-primary uppercase tracking-wider">Email</th>
                <th className="text-left px-4 py-3.5 text-xs font-semibold text-primary uppercase tracking-wider">Followup</th>
                <th className="text-left px-4 py-3.5 text-xs font-semibold text-primary uppercase tracking-wider">Date</th>
                <th className="text-left px-4 py-3.5 text-xs font-semibold text-primary uppercase tracking-wider min-w-[320px]">Actions</th>
              </tr>
            </thead>
            <tbody>
              {leads.map(lead => {
                const statusLabel = pipelineColumns.find(c => c.id === lead.status)?.title ?? lead.status.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
                const emailSent = lead.status === 'sent-to-client' || lead.status === 'closed' || lead.status === 'converted';
                const reminder = lead.followupReminder;
                const ReminderIcon = reminder ? (reminderTypeIcons[reminder.type] || CalendarClock) : CalendarClock;
                const overdue = reminder && isOverdue(reminder.date);
                const source = lead.emailSource || 'Direct';
                const sourceClass = SOURCE_BADGE[source] || SOURCE_BADGE.Direct;

                return (
                  <tr
                    key={lead.id}
                    onClick={() => props.onEditQuote(lead)}
                    className="border-t border-border hover:bg-muted/30 transition-colors align-top cursor-pointer"
                  >
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-foreground">{lead.clientName}</span>
                        <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${sourceClass}`}>{source}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm text-muted-foreground whitespace-nowrap">{lead.phone}</td>
                    <td className="px-4 py-4 text-sm text-muted-foreground">{lead.companyName}</td>
                    <td className="px-4 py-4 text-sm text-right font-medium text-foreground whitespace-nowrap">{lead.amount > 0 ? formatCurrency(lead.amount) : '—'}</td>
                    <td className="px-4 py-4">
                      <span className={`inline-block text-xs px-2.5 py-1 rounded-full font-medium border ${statusBadge[lead.status] || 'bg-muted text-muted-foreground border-border'}`}>{statusLabel}</span>
                    </td>
                    <td className="px-4 py-4">
                      {emailSent ? (
                        <span className="inline-block text-xs px-2.5 py-1 rounded-full font-medium border bg-success/10 text-success border-success/20">Sent</span>
                      ) : (
                        <span className="inline-block text-xs px-2.5 py-1 rounded-full font-medium border bg-destructive/10 text-destructive border-destructive/20">Not Sent</span>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      {reminder ? (
                        <div className={`flex items-start gap-1.5 text-xs ${overdue ? 'text-destructive' : 'text-muted-foreground'}`}>
                          <div className="flex items-center gap-1">
                            {overdue && <AlertCircle className="w-3 h-3 text-destructive flex-shrink-0" />}
                            <ReminderIcon className={`w-3.5 h-3.5 flex-shrink-0 ${reminderTypeColors[reminder.type] || ''}`} />
                          </div>
                          <div>
                            <div className={`font-medium whitespace-nowrap ${overdue ? 'text-destructive' : 'text-foreground'}`}>
                              {new Date(reminder.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                            </div>
                            <div className="text-muted-foreground line-clamp-1 max-w-[120px]">{reminder.note}</div>
                          </div>
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground/50">—</span>
                      )}
                    </td>
                    <td className="px-4 py-4 text-sm text-muted-foreground whitespace-nowrap">
                      {new Date(lead.dateReceived).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="px-4 py-4" onClick={e => e.stopPropagation()}>
                      <LeadActions lead={lead} {...props} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
