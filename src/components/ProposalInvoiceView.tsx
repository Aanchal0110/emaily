import { useState, useMemo } from 'react';
import { Lead, formatCurrency } from '@/data/sampleData';
import {
  Pencil, Eye, Send, Search, ChevronDown, Building2,
  PhoneCall, Calendar, TrendingUp, FileText, Filter,
} from 'lucide-react';

interface ProposalInvoiceViewProps {
  type: 'proposals' | 'invoices';
  leads: Lead[];
  onEditQuote?: (lead: Lead) => void;
  onSendEmail?: (lead: Lead) => void;
  onPreviewPDF?: (lead: Lead) => void;
}

const STATUS_COLORS: Record<string, string> = {
  'new':                  'bg-muted text-muted-foreground',
  'email-received':       'bg-blue-100 text-blue-700',
  'quotation-generated':  'bg-purple-100 text-purple-700',
  'review-pending':       'bg-yellow-100 text-yellow-700',
  'sent-to-client':       'bg-green-100 text-green-700',
  'closed':               'bg-gray-100 text-gray-600',
};

const SOURCE_COLORS: Record<string, string> = {
  IndiaMART:  'bg-orange-100 text-orange-700',
  TradeIndia: 'bg-blue-100 text-blue-700',
  JustDial:   'bg-red-100 text-red-700',
  Direct:     'bg-muted text-muted-foreground',
};

export function ProposalInvoiceView({ leads, onEditQuote, onSendEmail, onPreviewPDF }: ProposalInvoiceViewProps) {
  const [search, setSearch]           = useState('');
  const [companyFilter, setCompany]   = useState('ALL');
  const [statusFilter, setStatus]     = useState('ALL');
  const [sourceFilter, setSource]     = useState('ALL');
  const [followupFilter, setFollowup] = useState('ALL');

  // Only show leads that have a quotation (items entered)
  const quotationLeads = useMemo(() => leads.filter(l => l.items && l.items.length > 0), [leads]);

  // Unique companies for filter dropdown
  const companies = useMemo(() => {
    const set = new Set(quotationLeads.map(l => l.companyName).filter(Boolean));
    return ['ALL', ...Array.from(set).sort()];
  }, [quotationLeads]);

  const statuses   = ['ALL', 'quotation-generated', 'review-pending', 'sent-to-client', 'closed'];
  const sources    = ['ALL', 'Direct', 'IndiaMART', 'TradeIndia', 'JustDial'];
  const followups  = ['ALL', 'call', 'email', 'meeting', 'whatsapp'];

  const filtered = useMemo(() => quotationLeads.filter(l => {
    const q = search.toLowerCase();
    const matchSearch   = !q ||
      l.companyName?.toLowerCase().includes(q) ||
      l.clientName?.toLowerCase().includes(q) ||
      l.subject?.toLowerCase().includes(q) ||
      l.quotationNo?.toLowerCase().includes(q);
    const matchCompany  = companyFilter  === 'ALL' || l.companyName === companyFilter;
    const matchStatus   = statusFilter   === 'ALL' || l.status === statusFilter;
    const matchSource   = sourceFilter   === 'ALL' || (l.emailSource || 'Direct') === sourceFilter;
    const matchFollowup = followupFilter === 'ALL' || l.followupReminder?.type === followupFilter;
    return matchSearch && matchCompany && matchStatus && matchSource && matchFollowup;
  }), [quotationLeads, search, companyFilter, statusFilter, sourceFilter, followupFilter]);

  // Company-wise summary
  const companySummary = useMemo(() => {
    const map: Record<string, { count: number; total: number }> = {};
    filtered.forEach(l => {
      const key = l.companyName || '—';
      if (!map[key]) map[key] = { count: 0, total: 0 };
      map[key].count++;
      map[key].total += l.items.reduce(
        (s, i) => s + (Number(i.quantity) || 0) * (Number(i.unitPrice) || 0) * (1 + (Number(i.tax) || 18) / 100),
        0
      );
    });
    return Object.entries(map).sort((a, b) => b[1].total - a[1].total);
  }, [filtered]);

  const grandTotal = filtered.reduce(
    (s, l) => s + l.items.reduce(
      (ss, i) => ss + (Number(i.quantity) || 0) * (Number(i.unitPrice) || 0) * (1 + (Number(i.tax) || 18) / 100), 0
    ), 0
  );

  return (
    <div className="flex flex-col gap-4 h-full">

      {/* ── header ──────────────────────────────────────────── */}
      <div className="flex items-center justify-between flex-shrink-0">
        <h1 className="text-xl font-bold text-foreground">Quotations</h1>
        <span className="text-sm text-muted-foreground">{filtered.length} of {quotationLeads.length}</span>
      </div>

      {/* ── filters ─────────────────────────────────────────── */}
      <div className="flex flex-wrap gap-2 flex-shrink-0">
        {/* Search */}
        <div className="relative flex-1 min-w-48">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
          <input
            type="text"
            placeholder="Search company, client, quote no..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-card border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>

        {/* Company filter */}
        <div className="relative">
          <Building2 className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
          <select value={companyFilter} onChange={e => setCompany(e.target.value)}
            className="pl-9 pr-8 py-2 bg-card border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 appearance-none cursor-pointer">
            {companies.map(c => <option key={c} value={c}>{c === 'ALL' ? 'All Companies' : c}</option>)}
          </select>
          <ChevronDown className="w-4 h-4 absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
        </div>

        {/* Status filter */}
        <div className="relative">
          <Filter className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
          <select value={statusFilter} onChange={e => setStatus(e.target.value)}
            className="pl-9 pr-8 py-2 bg-card border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 appearance-none cursor-pointer">
            {statuses.map(s => <option key={s} value={s}>{s === 'ALL' ? 'All Statuses' : s.replace(/-/g, ' ')}</option>)}
          </select>
          <ChevronDown className="w-4 h-4 absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
        </div>

        {/* Source filter */}
        <div className="relative">
          <select value={sourceFilter} onChange={e => setSource(e.target.value)}
            className="px-3 pr-8 py-2 bg-card border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 appearance-none cursor-pointer">
            {sources.map(s => <option key={s} value={s}>{s === 'ALL' ? 'All Sources' : s}</option>)}
          </select>
          <ChevronDown className="w-4 h-4 absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
        </div>

        {/* Follow-up type filter */}
        <div className="relative">
          <select value={followupFilter} onChange={e => setFollowup(e.target.value)}
            className="px-3 pr-8 py-2 bg-card border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 appearance-none cursor-pointer">
            {followups.map(f => <option key={f} value={f}>{f === 'ALL' ? 'All Follow-ups' : f.charAt(0).toUpperCase() + f.slice(1)}</option>)}
          </select>
          <ChevronDown className="w-4 h-4 absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
        </div>
      </div>

      <div className="flex gap-4 flex-1 min-h-0 overflow-hidden">

        {/* ── main table ──────────────────────────────────────── */}
        <div className="flex-1 flex flex-col min-w-0 overflow-auto bg-card rounded-xl border border-border">
          <table className="w-full min-w-[800px]">
            <thead className="sticky top-0 z-10">
              <tr className="bg-muted">
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Quote #</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Company / Client</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Subject</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Date</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Follow-up</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Amount</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Status</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Source</th>
                <th className="px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(lead => {
                const total = lead.items.reduce(
                  (s, i) => s + (Number(i.quantity) || 0) * (Number(i.unitPrice) || 0) * (1 + (Number(i.tax) || 18) / 100), 0
                );
                const src = lead.emailSource || 'Direct';
                const fu  = lead.followupReminder;

                return (
                  <tr key={lead.id} className="border-t border-border hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                        <span className="text-xs font-medium text-primary">{lead.quotationNo || '—'}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-foreground">{lead.companyName}</p>
                      <p className="text-xs text-muted-foreground">{lead.clientName}</p>
                    </td>
                    <td className="px-4 py-3 max-w-[180px]">
                      <p className="text-xs text-foreground truncate">{lead.subject || '—'}</p>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <p className="text-xs text-muted-foreground">
                        {lead.dateReceived ? new Date(lead.dateReceived).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '—'}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      {fu ? (
                        <div className="flex items-center gap-1">
                          {fu.type === 'call' && <PhoneCall className="w-3 h-3 text-warning flex-shrink-0" />}
                          {fu.type === 'email' && <Send className="w-3 h-3 text-primary flex-shrink-0" />}
                          {!['call','email'].includes(fu.type) && <Calendar className="w-3 h-3 text-muted-foreground flex-shrink-0" />}
                          <span className="text-xs text-foreground whitespace-nowrap">
                            {new Date(fu.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                          </span>
                        </div>
                      ) : <span className="text-xs text-muted-foreground">—</span>}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="text-sm font-semibold text-foreground whitespace-nowrap">
                        {total > 0 ? formatCurrency(total) : <span className="text-muted-foreground text-xs">TBD</span>}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full whitespace-nowrap ${STATUS_COLORS[lead.status] || STATUS_COLORS['new']}`}>
                        {lead.status.replace(/-/g, ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${SOURCE_COLORS[src] || SOURCE_COLORS.Direct}`}>
                        {src}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button onClick={() => onEditQuote?.(lead)}
                          className="p-1.5 rounded hover:bg-muted transition-colors" title="Edit">
                          <Pencil className="w-3.5 h-3.5 text-muted-foreground" />
                        </button>
                        <button onClick={() => onPreviewPDF?.(lead)}
                          className="p-1.5 rounded hover:bg-muted transition-colors" title="Preview PDF">
                          <Eye className="w-3.5 h-3.5 text-muted-foreground" />
                        </button>
                        <button onClick={() => onSendEmail?.(lead)}
                          className="p-1.5 rounded hover:bg-primary/10 transition-colors" title="Send Email">
                          <Send className="w-3.5 h-3.5 text-primary" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <FileText className="w-10 h-10 text-muted-foreground/30 mb-3" />
              <p className="text-sm text-muted-foreground">No quotations match your filters.</p>
            </div>
          )}

          {/* Grand total row */}
          {filtered.length > 0 && (
            <div className="sticky bottom-0 border-t-2 border-border bg-muted px-4 py-2.5 flex justify-between items-center">
              <span className="text-sm font-semibold text-foreground">{filtered.length} quotations</span>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Grand Total:</span>
                <span className="text-base font-bold text-primary">{formatCurrency(grandTotal)}</span>
              </div>
            </div>
          )}
        </div>

        {/* ── right: company summary ────────────────────────── */}
        <div className="w-60 flex-shrink-0 bg-card border border-border rounded-xl overflow-hidden flex flex-col">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
            <TrendingUp className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-semibold text-foreground">Company Summary</span>
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-border">
            {companySummary.map(([company, data]) => (
              <button
                key={company}
                onClick={() => setCompany(companyFilter === company ? 'ALL' : company)}
                className={`w-full px-4 py-3 text-left hover:bg-muted/50 transition-colors ${companyFilter === company ? 'bg-primary/5' : ''}`}
              >
                <p className="text-xs font-medium text-foreground truncate">{company}</p>
                <div className="flex items-center justify-between mt-0.5">
                  <span className="text-[10px] text-muted-foreground">{data.count} quote{data.count !== 1 ? 's' : ''}</span>
                  <span className="text-xs font-semibold text-primary">{formatCurrency(data.total)}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
