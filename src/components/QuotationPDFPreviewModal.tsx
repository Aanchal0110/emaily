import { useRef, useState } from 'react';
import { Lead } from '@/data/sampleData';
import { X, Send, Download, Loader2 } from 'lucide-react';
import { QuotationPDFPreview } from './QuotationPDFPreview';
import { toast } from '@/hooks/use-toast';
import { downloadQuotationPDF } from '@/lib/pdfDownload';

interface QuotationPDFPreviewModalProps {
  lead: Lead;
  onClose: () => void;
  onSendEmail: (lead: Lead) => void;
}

export function QuotationPDFPreviewModal({ lead, onClose, onSendEmail }: QuotationPDFPreviewModalProps) {
  const pdfRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    if (!pdfRef.current) return;
    setDownloading(true);
    try {
      await downloadQuotationPDF(pdfRef.current, `Quotation.pdf`);
      toast({ title: '✅ PDF Downloaded', description: `Quotation saved as PDF` });
    } catch {
      toast({ title: 'Download failed', description: 'Could not generate PDF', variant: 'destructive' });
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-foreground/40 backdrop-blur-sm z-50 flex items-center justify-center p-2 sm:p-4">
      <div className="bg-card rounded-2xl border border-border shadow-2xl w-full max-w-4xl max-h-[95vh] flex flex-col">
        <div className="flex items-center justify-between p-3 sm:p-4 border-b border-border">
          <h2 className="font-bold text-foreground text-sm sm:text-base truncate">Quotation — {lead.clientName}</h2>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-muted transition-colors flex-shrink-0">
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 sm:p-6 bg-muted/30">
          <div ref={pdfRef}>
            <QuotationPDFPreview lead={lead} />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 p-3 sm:p-4 border-t border-border">
          <button
            onClick={handleDownload}
            disabled={downloading}
            className="flex items-center gap-2 px-3 sm:px-4 py-2 border border-border rounded-lg text-sm font-medium text-foreground hover:bg-muted transition-colors disabled:opacity-50"
          >
            {downloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            <span className="hidden sm:inline">{downloading ? 'Generating...' : 'Download PDF'}</span>
            <span className="sm:hidden">PDF</span>
          </button>
          <button
            onClick={() => onSendEmail(lead)}
            className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Send via Email</span>
            <span className="sm:hidden">Send</span>
          </button>
        </div>
      </div>
    </div>
  );
}
