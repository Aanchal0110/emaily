import { useState } from 'react';
import { Lead, formatCurrency } from '@/data/sampleData';
import {
  X, Send, Paperclip, FileText, CheckCircle2,
  Building2, User, Mail, Phone, Package, ChevronDown, ChevronUp,
} from 'lucide-react';
import { QuotationPDFPreview } from './QuotationPDFPreview';
import { toast } from '@/hooks/use-toast';

interface SendEmailModalProps {
  lead: Lead;
  onClose: () => void;
  onSent?: () => void;
}

type Tab = 'compose' | 'preview';

export function SendEmailModal({ lead, onClose, onSent }: SendEmailModalProps) {
  const [to, setTo] = useState(typeof lead.email === 'string' ? lead.email : '');
  const [cc, setCc] = useState('');
  const isReply = !!lead.threadId;
  const [subject, setSubject] = useState(
    isReply ? `Re: ${lead.subject}` : `Quotation for ${lead.subject} — M B Metal India`
  );
  const [body, setBody] = useState(
    `Dear ${lead.clientName.split(' ')[0]},\n\nPlease find attached our quotation for your inquiry regarding ${lead.subject.toLowerCase()}.\n\nThe total quoted amount is ${formatCurrency(lead.items.reduce((s, i) => s + (Number(i.quantity) || 0) * (Number(i.unitPrice) || 0) * (1 + (Number(i.tax) || 18) / 100), 0))} inclusive of GST.\n\nKey Terms:\n• Delivery Time: 2 Days\n• Payment: 60 Days\n• Price Validity: 1 Day\n\nPlease confirm the availability of raw materials before placing an order.\n\nLooking forward to your confirmation.\n\nBest regards,\nMayur Jain\nM B Metal India\n7666428654\ninfo@mbmetalindia.com`
  );
  const [tab, setTab] = useState<Tab>('compose');
  const [showExtracted, setShowExtracted] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [sent, setSent] = useState(false);

  const quotedTotal = lead.items.reduce(
    (s, i) => s + (Number(i.quantity) || 0) * (Number(i.unitPrice) || 0) * (1 + (Number(i.tax) || 18) / 100),
    0
  );

  const handleSend = async (isDraft = false) => {
    setIsSending(true);
    try {
      const webhookUrl = import.meta.env.VITE_N8N_WEBHOOK_URL || 'https://n8n.rahtsaaai.com/webhook/send-quotation';
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leadId: lead.id,
          to,
          cc,
          subject,
          body,
          companyName: lead.companyName,
          value: lead.amount,
          isDraft,
          threadId: lead.threadId || null,
          replyMode: isReply,
        }),
      });

      if (!response.ok) throw new Error('Failed to send email via n8n webhook');

      setSent(true);
      toast({
        title: isDraft ? '✅ Draft Saved' : '✅ Email Sent',
        description: isDraft ? 'Saved to Gmail Drafts' : `Quotation sent to ${to}`,
      });
      if (!isDraft) onSent?.();
      setTimeout(onClose, 1500);
    } catch (error) {
      console.error(error);
      toast({ title: '❌ Error', description: 'Failed to send quotation', variant: 'destructive' });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-foreground/40 backdrop-blur-sm z-50 flex items-center justify-center p-2 sm:p-4">
      <div className="bg-card rounded-2xl border border-border shadow-2xl w-full max-w-5xl max-h-[95vh] flex flex-col">

        {/* Header */}
        <div className="flex items-center justify-between p-3 sm:p-4 border-b border-border">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Send className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="font-bold text-foreground text-sm sm:text-base truncate">Send Quotation</h2>
                {isReply && (
                  <span className="flex-shrink-0 text-[10px] font-semibold px-1.5 py-0.5 rounded bg-green-100 text-green-700 border border-green-200">
                    Reply to thread
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground truncate">{lead.companyName}</p>
            </div>
          </div>

          {/* Tab switcher */}
          <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
            <div className="flex rounded-lg border border-border overflow-hidden text-sm">
              <button
                onClick={() => setTab('compose')}
                className={`px-3 py-1.5 font-medium transition-colors ${tab === 'compose' ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-muted'}`}
              >
                Compose
              </button>
              <button
                onClick={() => setTab('preview')}
                className={`flex items-center gap-1.5 px-3 py-1.5 font-medium transition-colors ${tab === 'preview' ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-muted'}`}
              >
                <FileText className="w-3.5 h-3.5" />
                Preview PDF
              </button>
            </div>
            <button onClick={onClose} className="p-2 rounded-lg hover:bg-muted transition-colors">
              <X className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-hidden flex flex-col">

          {tab === 'compose' && (
            <>
              {/* Extracted Details — collapsible */}
              <div className="border-b border-border">
                <button
                  onClick={() => setShowExtracted(v => !v)}
                  className="w-full flex items-center justify-between px-4 py-2 text-xs font-semibold text-muted-foreground hover:bg-muted/50 transition-colors"
                >
                  <span>Extracted Lead Details</span>
                  {showExtracted ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>

                {showExtracted && (
                  <div className="px-4 pb-3 grid grid-cols-2 sm:grid-cols-4 gap-3 bg-muted/20">
                    <div className="flex items-start gap-2 min-w-0">
                      <User className="w-3.5 h-3.5 text-muted-foreground mt-0.5 flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Contact</p>
                        <p className="text-xs font-medium text-foreground truncate">{lead.clientName || '—'}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2 min-w-0">
                      <Building2 className="w-3.5 h-3.5 text-muted-foreground mt-0.5 flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Company</p>
                        <p className="text-xs font-medium text-foreground truncate">{lead.companyName || '—'}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2 min-w-0">
                      <Mail className="w-3.5 h-3.5 text-muted-foreground mt-0.5 flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Email</p>
                        <p className="text-xs font-medium text-foreground truncate">{lead.email || '—'}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2 min-w-0">
                      <Phone className="w-3.5 h-3.5 text-muted-foreground mt-0.5 flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Phone</p>
                        <p className="text-xs font-medium text-foreground truncate">{lead.phone || '—'}</p>
                      </div>
                    </div>

                    {lead.items.length > 0 && (
                      <div className="col-span-2 sm:col-span-4 flex items-start gap-2 min-w-0">
                        <Package className="w-3.5 h-3.5 text-muted-foreground mt-0.5 flex-shrink-0" />
                        <div className="min-w-0 w-full">
                          <p className="text-[10px] text-muted-foreground uppercase tracking-wide mb-1">
                            Items ({lead.items.length}) · Quoted: {formatCurrency(quotedTotal)}
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {lead.items.map((item, idx) => (
                              <span
                                key={idx}
                                className="inline-flex items-center gap-1 bg-primary/10 text-primary text-[10px] font-medium px-2 py-0.5 rounded"
                              >
                                {item.name}
                                {item.quantity ? ` × ${item.quantity}` : ''}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Compose form */}
              <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <label className="text-sm font-medium text-muted-foreground w-8 sm:w-10">To:</label>
                  <input
                    type="email"
                    value={to}
                    onChange={e => setTo(e.target.value)}
                    className="flex-1 bg-background border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-sm font-medium text-muted-foreground w-8 sm:w-10">CC:</label>
                  <input
                    type="email"
                    value={cc}
                    onChange={e => setCc(e.target.value)}
                    placeholder="Optional"
                    className="flex-1 bg-background border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 placeholder:text-muted-foreground/50"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <label className="text-sm font-medium text-muted-foreground w-8 sm:w-10">Sub:</label>
                  <input
                    type="text"
                    value={subject}
                    onChange={e => setSubject(e.target.value)}
                    className="flex-1 bg-background border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
                <div className="flex items-center gap-2 py-1">
                  <Paperclip className="w-4 h-4 text-muted-foreground" />
                  <span className="inline-flex items-center gap-1.5 bg-primary/10 text-primary text-xs font-medium px-2.5 py-1 rounded-lg">
                    <FileText className="w-3.5 h-3.5" />
                    Quotation.pdf
                  </span>
                </div>
                <textarea
                  value={body}
                  onChange={e => setBody(e.target.value)}
                  className="w-full min-h-[200px] sm:min-h-[220px] bg-background border border-border rounded-lg px-4 py-3 text-sm text-foreground leading-relaxed focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none"
                />
              </div>
            </>
          )}

          {tab === 'preview' && (
            <div className="flex-1 overflow-y-auto p-4 bg-muted/30">
              <div className="transform scale-[0.85] origin-top">
                <QuotationPDFPreview lead={lead} />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-3 sm:p-4 border-t border-border bg-muted/30">
          <p className="text-xs text-muted-foreground hidden sm:block">PDF will be attached automatically</p>
          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              onClick={onClose}
              className="px-3 sm:px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Cancel
            </button>
            {sent ? (
              <div className="flex items-center gap-2 px-4 py-2 bg-success text-success-foreground rounded-lg text-sm font-medium">
                <CheckCircle2 className="w-4 h-4" /> Done
              </div>
            ) : (
              <>
                <button
                  onClick={() => handleSend(true)}
                  disabled={isSending || !to}
                  className="flex items-center gap-2 px-3 sm:px-4 py-2 border border-border rounded-lg text-sm font-medium text-foreground hover:bg-muted transition-colors disabled:opacity-50"
                >
                  <FileText className="w-4 h-4" /> Save Draft
                </button>
                <button
                  autoFocus
                  onClick={() => handleSend(false)}
                  disabled={isSending || !to}
                  className="flex items-center gap-2 px-4 sm:px-5 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
                >
                  <Send className="w-4 h-4" /> {isSending ? 'Sending...' : 'Send'}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
