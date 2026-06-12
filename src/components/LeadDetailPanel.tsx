import { Lead, formatCurrency } from '@/data/sampleData';
import {
  X, Eye, Pencil, FileDown, Send,
  Mail, Phone, Building2, User, Clock, FileText, MessageSquare,
} from 'lucide-react';

interface LeadDetailPanelProps {
  lead: Lead;
  onClose: () => void;
  onEditQuote: (lead: Lead) => void;
  onSendEmail?: (lead: Lead) => void;
  onPreviewPDF?: (lead: Lead) => void;
}

const activityIcons: Record<string, typeof Mail> = {
  received: Mail,
  sent: Send,
  generated: FileText,
  reply: MessageSquare,
};

const activityColors: Record<string, string> = {
  received: 'bg-primary/10 text-primary',
  sent: 'bg-success/10 text-success',
  generated: 'bg-accent/10 text-accent',
  reply: 'bg-warning/10 text-warning',
};

const SOURCE_BADGE: Record<string, string> = {
  IndiaMART:  'bg-orange-100 text-orange-700 border border-orange-200',
  TradeIndia: 'bg-blue-100 text-blue-700 border border-blue-200',
  JustDial:   'bg-red-100 text-red-700 border border-red-200',
  Direct:     'bg-muted text-muted-foreground border border-border',
};

export function LeadDetailPanel({ lead, onClose, onEditQuote, onSendEmail, onPreviewPDF }: LeadDetailPanelProps) {
  const quotationTotal = lead.items.reduce((sum, item) => sum + item.total, 0);
  const source = lead.emailSource || 'Direct';
  const badgeClass = SOURCE_BADGE[source] || SOURCE_BADGE.Direct;
  const hasQuote = lead.items.length > 0;

  return (
    <div className="w-[480px] flex-shrink-0 bg-card border-l border-border h-full overflow-y-auto">
      {/* Header */}
      <div className="sticky top-0 bg-card border-b border-border p-4 flex items-center justify-between z-10">
        <div className="flex items-start gap-2 min-w-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-bold text-foreground">{lead.clientName}</h2>
              <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${badgeClass}`}>
                {source}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">{lead.companyName}</p>
          </div>
        </div>
        <button onClick={onClose} className="p-2 rounded-lg hover:bg-muted transition-colors flex-shrink-0">
          <X className="w-5 h-5 text-muted-foreground" />
        </button>
      </div>

      <div className="p-4 space-y-5">

        {/* ── Action Buttons (top) ─────────────────────────────── */}
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => onSendEmail?.(lead)}
            className="col-span-2 flex items-center justify-center gap-2 px-3 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            <Send className="w-4 h-4" /> Send to Client
          </button>
          <button
            onClick={() => onEditQuote(lead)}
            className="flex items-center justify-center gap-2 px-3 py-2.5 border border-border rounded-lg text-sm font-medium text-foreground hover:bg-muted transition-colors"
          >
            <Pencil className="w-4 h-4" /> {hasQuote ? 'Edit Quote' : 'Create Quote'}
          </button>
          <button
            onClick={() => onPreviewPDF?.(lead)}
            disabled={!hasQuote}
            className="flex items-center justify-center gap-2 px-3 py-2.5 border border-border rounded-lg text-sm font-medium text-foreground hover:bg-muted transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Eye className="w-4 h-4" /> View Quote
          </button>
          <button
            onClick={() => onPreviewPDF?.(lead)}
            disabled={!hasQuote}
            className="col-span-2 flex items-center justify-center gap-2 px-3 py-2 border border-border rounded-lg text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <FileDown className="w-4 h-4" /> Download PDF
          </button>
        </div>

        {/* ── Lead Details ─────────────────────────────────────── */}
        <section>
          <h3 className="text-sm font-semibold text-foreground mb-3">Lead Details</h3>
          <div className="space-y-2">
            <div className="flex items-center gap-3 text-sm">
              <User className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <span className="text-muted-foreground w-16">Name:</span>
              <span className="text-foreground font-medium">{lead.clientName}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Building2 className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <span className="text-muted-foreground w-16">Company:</span>
              <span className="text-foreground font-medium">{lead.companyName}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Mail className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <span className="text-muted-foreground w-16">Email:</span>
              <span className="text-foreground font-medium break-all">{lead.email || '—'}</span>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Phone className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <span className="text-muted-foreground w-16">Phone:</span>
              <span className="text-foreground font-medium">{lead.phone || '—'}</span>
            </div>
          </div>
        </section>

        {/* ── Actual Email ─────────────────────────────────────── */}
        <section>
          <h3 className="text-sm font-semibold text-foreground mb-2">Actual Email</h3>
          <div className="border border-border rounded-lg overflow-hidden">
            <div className="bg-muted/50 px-3 py-2 border-b border-border space-y-1">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Mail className="w-3.5 h-3.5 flex-shrink-0" />
                  <span className="font-medium text-foreground">{lead.clientName}</span>
                  {lead.email && (
                    <span className="text-muted-foreground">{'<'}{lead.email}{'>'}</span>
                  )}
                </div>
                <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${badgeClass}`}>
                  {source}
                </span>
              </div>
              {lead.subject && (
                <p className="text-xs font-semibold text-foreground">{lead.subject}</p>
              )}
              {lead.dateReceived && (
                <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                  <Clock className="w-3 h-3" />
                  {new Date(lead.dateReceived).toLocaleDateString('en-IN', {
                    day: 'numeric', month: 'short', year: 'numeric',
                  })}
                </div>
              )}
            </div>
            <div className="p-3 text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap max-h-64 overflow-y-auto">
              {lead.message || 'No message content.'}
            </div>
          </div>
        </section>

        {/* ── Quotation Preview ─────────────────────────────────── */}
        {hasQuote && (
          <section>
            <h3 className="text-sm font-semibold text-foreground mb-3">Quotation Preview</h3>
            <div className="border border-border rounded-lg overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-muted">
                    <th className="text-left px-3 py-2 text-xs font-medium text-muted-foreground">Item</th>
                    <th className="text-right px-3 py-2 text-xs font-medium text-muted-foreground">Qty</th>
                    <th className="text-right px-3 py-2 text-xs font-medium text-muted-foreground">Rate</th>
                    <th className="text-right px-3 py-2 text-xs font-medium text-muted-foreground">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {lead.items.map((item) => (
                    <tr key={item.id} className="border-t border-border">
                      <td className="px-3 py-2 text-foreground">
                        <div>{item.name}</div>
                        {item.description && (
                          <div className="text-xs text-muted-foreground mt-0.5 leading-snug">{item.description}</div>
                        )}
                      </td>
                      <td className="px-3 py-2 text-right text-muted-foreground">{item.quantity} {item.unit || 'kg'}</td>
                      <td className="px-3 py-2 text-right text-muted-foreground">{formatCurrency(item.unitPrice)}</td>
                      <td className="px-3 py-2 text-right font-medium text-foreground">{formatCurrency(item.total)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-border bg-muted">
                    <td colSpan={3} className="px-3 py-2 text-right font-semibold text-foreground">Total (incl. GST)</td>
                    <td className="px-3 py-2 text-right font-bold text-primary">{formatCurrency(quotationTotal)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>
        )}

        {/* ── Email Activity Timeline ───────────────────────────── */}
        {lead.emailActivity.length > 0 && (
          <section>
            <h3 className="text-sm font-semibold text-foreground mb-3">Email Activity</h3>
            <div className="space-y-3">
              {lead.emailActivity.map((activity, index) => {
                const Icon = activityIcons[activity.type] || Mail;
                return (
                  <div key={activity.id} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${activityColors[activity.type]}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      {index < lead.emailActivity.length - 1 && (
                        <div className="w-px h-full bg-border mt-1" />
                      )}
                    </div>
                    <div className="pb-3">
                      <p className="text-sm font-medium text-foreground">{activity.title}</p>
                      <p className="text-xs text-muted-foreground">{activity.description}</p>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                        <Clock className="w-3 h-3" />
                        {new Date(activity.timestamp).toLocaleString('en-IN', {
                          day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
