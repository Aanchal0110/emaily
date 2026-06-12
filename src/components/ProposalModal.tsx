import { useState, useRef } from 'react';
import { Lead, formatCurrency } from '@/data/sampleData';
import { X, Building2, Mail, Phone, User, FileText, Send, CheckCircle2, Pencil, Download, Loader2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { downloadQuotationPDF } from '@/lib/pdfDownload';
import { QuotationPDFPreview } from './QuotationPDFPreview';

interface ProposalModalProps {
  lead: Lead;
  onClose: () => void;
  onSendEmail: (lead: Lead) => void;
  onPreviewPDF: (lead: Lead) => void;
}

export function ProposalModal({ lead, onClose, onSendEmail, onPreviewPDF }: ProposalModalProps) {
  const [proposalText, setProposalText] = useState(() => generateProposalText(lead));
  const [isSending, setIsSending] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const pdfRef = useRef<HTMLDivElement>(null);

  const handleSend = () => { onSendEmail(lead); };
  const handlePreviewPDF = () => { onPreviewPDF(lead); };

  const handleApprove = () => {
    toast({ title: 'Proposal Approved', description: `Proposal for ${lead.clientName} has been approved` });
  };

  const handleDownload = async () => {
    if (!pdfRef.current) return;
    setDownloading(true);
    try {
      await downloadQuotationPDF(pdfRef.current, `Proposal-${lead.id.padStart(4, '0')}.pdf`);
      toast({ title: '✅ PDF Downloaded' });
    } catch {
      toast({ title: 'Download failed', variant: 'destructive' });
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-foreground/40 backdrop-blur-sm z-50 flex items-center justify-center p-2 sm:p-4">
      <div className="bg-card rounded-2xl border border-border shadow-2xl w-full max-w-3xl max-h-[95vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-3 sm:p-5 border-b border-border">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
              <FileText className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
            </div>
            <div className="min-w-0">
              <h2 className="font-bold text-foreground text-sm sm:text-base truncate">Proposal — {lead.clientName}</h2>
              <p className="text-xs sm:text-sm text-muted-foreground truncate">{lead.companyName}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-muted transition-colors flex-shrink-0">
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        {/* Client Info - hide on small screens */}
        <div className="hidden sm:flex px-5 py-3 bg-muted/50 border-b border-border items-center gap-6 text-sm text-muted-foreground flex-wrap">
          <span className="flex items-center gap-1.5"><User className="w-3.5 h-3.5" /> {lead.clientName}</span>
          <span className="flex items-center gap-1.5"><Building2 className="w-3.5 h-3.5" /> {lead.companyName}</span>
          <span className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> {lead.email}</span>
          <span className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" /> {lead.phone}</span>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-5">
          {isEditing ? (
            <textarea value={proposalText} onChange={(e) => setProposalText(e.target.value)}
              className="w-full h-full min-h-[300px] sm:min-h-[400px] bg-background border border-border rounded-xl p-4 text-sm text-foreground leading-relaxed focus:outline-none focus:ring-2 focus:ring-primary/20 font-mono resize-none" />
          ) : (
            <div className="bg-background border border-border rounded-xl p-4 sm:p-6 text-sm text-foreground leading-relaxed whitespace-pre-wrap">
              {proposalText}
            </div>
          )}

          {lead.items.length > 0 && (
            <div className="mt-5 border border-border rounded-xl overflow-hidden">
              <div className="bg-muted px-4 py-2">
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Quotation Breakdown</h4>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-muted/50">
                      <th className="text-left px-4 py-2 text-xs font-medium text-muted-foreground">Item</th>
                      <th className="text-right px-4 py-2 text-xs font-medium text-muted-foreground">Qty</th>
                      <th className="text-right px-4 py-2 text-xs font-medium text-muted-foreground">Rate</th>
                      <th className="text-right px-4 py-2 text-xs font-medium text-muted-foreground">Tax</th>
                      <th className="text-right px-4 py-2 text-xs font-medium text-muted-foreground">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lead.items.map(item => (
                      <tr key={item.id} className="border-t border-border">
                        <td className="px-4 py-2 text-foreground">
                          <div>{item.name}</div>
                          <div className="text-xs text-muted-foreground">{item.description}</div>
                        </td>
                        <td className="px-4 py-2 text-right text-muted-foreground">{item.quantity}</td>
                        <td className="px-4 py-2 text-right text-muted-foreground">{formatCurrency(item.unitPrice)}</td>
                        <td className="px-4 py-2 text-right text-muted-foreground">{item.tax}%</td>
                        <td className="px-4 py-2 text-right font-medium text-foreground">{formatCurrency(item.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="border-t-2 border-border bg-muted">
                      <td colSpan={4} className="px-4 py-2 text-right font-semibold text-foreground">Grand Total</td>
                      <td className="px-4 py-2 text-right font-bold text-primary">{formatCurrency(lead.items.reduce((s, i) => s + i.total, 0))}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          )}

          {/* Hidden PDF for download */}
          <div className="absolute -left-[9999px]" aria-hidden>
            <div ref={pdfRef}><QuotationPDFPreview lead={lead} /></div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between p-3 sm:p-5 border-t border-border bg-muted/30 gap-2">
          <button onClick={() => setIsEditing(!isEditing)}
            className="flex items-center justify-center gap-2 px-4 py-2 border border-border rounded-lg text-sm font-medium text-foreground hover:bg-muted transition-colors">
            <Pencil className="w-4 h-4" /> {isEditing ? 'Preview' : 'Edit'}
          </button>
          <div className="flex items-center gap-2">
            <button onClick={handleDownload} disabled={downloading}
              className="flex items-center gap-2 px-3 sm:px-4 py-2 border border-border rounded-lg text-sm font-medium text-foreground hover:bg-muted transition-colors disabled:opacity-50">
              {downloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              <span className="hidden sm:inline">PDF</span>
            </button>
            <button onClick={handleApprove}
              className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-success text-success-foreground rounded-lg text-sm font-medium hover:bg-success/90 transition-colors">
              <CheckCircle2 className="w-4 h-4" /> <span className="hidden sm:inline">Approve</span>
            </button>
            <button onClick={handleSend} disabled={isSending}
              className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50">
              <Send className="w-4 h-4" /> <span className="hidden sm:inline">Send</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function generateProposalText(lead: Lead): string {
  const today = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  const total = lead.items.reduce((s, i) => s + i.total, 0);

  return `PROPOSAL\n\nDate: ${today}\nRef: PRO-${lead.id.padStart(3, '0')}\n\nTo:\n${lead.clientName}\n${lead.companyName}\n${lead.email}\n${lead.phone}\n\nSubject: ${lead.subject}\n\nDear ${lead.clientName.split(' ')[0]},\n\nThank you for reaching out to us regarding your requirements. We are pleased to present our proposal for your consideration.\n\nBased on your inquiry — "${lead.message.slice(0, 100)}..." — we have prepared a detailed quotation covering all the requested items.\n\n${lead.items.length > 0 ? `The total estimated value for this order is ${formatCurrency(total)} (inclusive of applicable taxes).\n\nKey highlights of our offer:\n• Competitive pricing with volume discounts\n• Quality-assured materials with test certificates\n• Delivery within 7-10 working days\n• 30-day payment terms\n• After-sales support and warranty` : `We will prepare a detailed quotation based on your specific requirements and share it with you shortly.`}\n\nWe look forward to the opportunity to serve your business needs. Please feel free to reach out for any clarifications or modifications.\n\nBest regards,\nSales Team\nQuoteAI Systems`;
}
