import { useState } from 'react';
import { DashboardLayout } from '@/components/DashboardLayout';
import { DashboardOverview } from '@/components/DashboardOverview';
import { LeadTableView } from '@/components/LeadTableView';
import { LeadDetailPanel } from '@/components/LeadDetailPanel';
import { QuotationEditor } from '@/components/QuotationEditor';
import { ProposalInvoiceView } from '@/components/ProposalInvoiceView';
import { ProposalModal } from '@/components/ProposalModal';
import { SendEmailModal } from '@/components/SendEmailModal';
import { QuotationPDFPreviewModal } from '@/components/QuotationPDFPreviewModal';
import { Lead } from '@/data/sampleData';
import { useLeads } from '@/hooks/useLeads';

const Index = () => {
  const [currentPage, setCurrentPage] = useState('leads');
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [proposalLead, setProposalLead] = useState<Lead | null>(null);
  const [emailLead, setEmailLead] = useState<Lead | null>(null);
  const [pdfPreviewLead, setPdfPreviewLead] = useState<Lead | null>(null);
  const { leads, loading, updateLead, deleteLead } = useLeads();

  const handleUpdateLead = (id: string, updates: Partial<Lead>) => {
    updateLead(id, updates);
  };

  const handleDeleteLead = (id: string) => {
    deleteLead(id);
    if (selectedLead?.id === id) setSelectedLead(null);
  };

  const renderContent = () => {
    if (editingLead) {
      return (
        <QuotationEditor
          lead={editingLead}
          onBack={() => setEditingLead(null)}
          onSave={(items, followup) => {
            const amount = items.reduce(
              (s, i) => s + (Number(i.quantity) || 0) * (Number(i.unitPrice) || 0) * (1 + (Number(i.tax) || 18) / 100), 0
            );
            const newStatus =
              editingLead.status === 'new' || editingLead.status === 'email-received'
                ? 'quotation-generated'
                : editingLead.status;
            handleUpdateLead(editingLead.id, { items, followupReminder: followup, amount, status: newStatus });
            setEditingLead(null);
          }}
          onPreviewPDF={(lead) => setPdfPreviewLead(lead)}
          onSendEmail={(lead) => setEmailLead(lead)}
        />
      );
    }

    switch (currentPage) {
      case 'dashboard':
        return <DashboardOverview leads={leads} />;
      case 'leads':
        return (
          <div className="flex flex-col lg:flex-row h-full -m-3 sm:-m-6">
            <div className="flex-1 overflow-auto p-3 sm:p-6">
              <div className="flex items-center justify-between mb-4 sm:mb-6">
                <h1 className="text-lg sm:text-xl font-bold text-foreground">Leads</h1>
                <span className="text-xs sm:text-sm text-muted-foreground">
                  {loading ? '...' : `${leads.length} total`}
                </span>
              </div>
              <LeadTableView
                leads={leads}
                onSelectLead={(lead) => setSelectedLead(lead)}
                onEditQuote={(lead) => { setEditingLead(lead); setSelectedLead(null); }}
                onUpdateLead={handleUpdateLead}
                onDeleteLead={handleDeleteLead}
                onOpenProposal={(lead) => setProposalLead(lead)}
                onSendEmail={(lead) => setEmailLead(lead)}
                onPreviewPDF={(lead) => setPdfPreviewLead(lead)}
              />
            </div>
            {selectedLead && (
              <LeadDetailPanel
                lead={selectedLead}
                onClose={() => setSelectedLead(null)}
                onEditQuote={(lead) => { setEditingLead(lead); setSelectedLead(null); }}
                onSendEmail={(lead) => setEmailLead(lead)}
                onPreviewPDF={(lead) => setPdfPreviewLead(lead)}
              />
            )}
          </div>
        );
      case 'quotations':
        return (
          <ProposalInvoiceView
            type="proposals"
            leads={leads}
            onEditQuote={(lead) => setEditingLead(lead)}
            onPreviewPDF={(lead) => setPdfPreviewLead(lead)}
            onSendEmail={(lead) => setEmailLead(lead)}
          />
        );
      default:
        return (
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <h2 className="text-lg font-semibold text-foreground mb-2">{currentPage.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</h2>
              <p className="text-sm text-muted-foreground">This section is coming soon.</p>
            </div>
          </div>
        );
    }
  };

  return (
    <DashboardLayout onNavigate={(page) => { setCurrentPage(page); setSelectedLead(null); setEditingLead(null); }} currentPage={currentPage}>
      {renderContent()}
      {proposalLead && (
        <ProposalModal lead={proposalLead} onClose={() => setProposalLead(null)}
          onSendEmail={(lead) => { setProposalLead(null); setEmailLead(lead); }}
          onPreviewPDF={(lead) => { setProposalLead(null); setPdfPreviewLead(lead); }} />
      )}
      {emailLead && (
        <SendEmailModal lead={emailLead} onClose={() => setEmailLead(null)}
          onSent={() => handleUpdateLead(emailLead.id, { status: 'sent-to-client' })} />
      )}
      {pdfPreviewLead && (
        <QuotationPDFPreviewModal lead={pdfPreviewLead} onClose={() => setPdfPreviewLead(null)}
          onSendEmail={(lead) => { setPdfPreviewLead(null); setEmailLead(lead); }} />
      )}
    </DashboardLayout>
  );
};

export default Index;
