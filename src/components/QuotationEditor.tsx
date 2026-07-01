import { useState } from 'react';
import { Lead, QuotationItem, formatCurrency, ITEM_CATEGORIES, UNIT_OPTIONS } from '@/data/sampleData';
import {
  Plus, Trash2, Save, Eye, Send, ArrowLeft,
  Mail, ChevronDown, ChevronUp, Building2, Phone, User, Calendar, PhoneCall,
} from 'lucide-react';

interface QuotationEditorProps {
  lead: Lead;
  onBack: () => void;
  onSave?: (items: QuotationItem[], followup: Lead['followupReminder']) => void;
  onPreviewPDF?: (lead: Lead) => void;
  onSendEmail?: (lead: Lead) => void;
}

const SOURCE_COLORS: Record<string, string> = {
  IndiaMART:  'bg-orange-100 text-orange-700 border-orange-200',
  TradeIndia: 'bg-blue-100 text-blue-700 border-blue-200',
  JustDial:   'bg-red-100 text-red-700 border-red-200',
  Direct:     'bg-muted text-muted-foreground border-border',
};

const FOLLOWUP_TYPES = ['call', 'email', 'meeting', 'whatsapp'] as const;

export function QuotationEditor({ lead, onBack, onSave, onPreviewPDF, onSendEmail }: QuotationEditorProps) {
  const [items, setItems] = useState<QuotationItem[]>(
    (lead.items ?? []).map((item, index) => {
      // n8n-extracted items only carry name/description/specifications/quantity/unit —
      // unitPrice / tax / total are missing, which produced ₹NaN totals. Default them.
      const quantity  = Number(item.quantity)  || 0;
      const unitPrice = Number(item.unitPrice) || 0;
      const tax       = item.tax === undefined || item.tax === null || isNaN(Number(item.tax)) ? 18 : Number(item.tax);
      // Fold any extracted grade/shape/specifications into the description so it survives editing.
      const raw = item as unknown as Record<string, unknown>;
      const extra = [raw.grade, raw.shape, raw.specifications].filter(Boolean).join(' · ');
      const description = item.description || extra || '';
      return {
        ...item,
        id: item.id || `item-${index}-${Date.now()}`,
        unit: item.unit || 'kg',
        category: item.category || '',
        description,
        quantity,
        unitPrice,
        tax,
        total: quantity * unitPrice * (1 + tax / 100),
      };
    })
  );
  const [followup, setFollowup] = useState(lead.followupReminder ?? null);
  // Collapsed by default so the quotation table is the focus (esp. on mobile).
  const [emailOpen, setEmailOpen] = useState(false);

  const source = lead.emailSource || 'Direct';
  const sourceColor = SOURCE_COLORS[source] || SOURCE_COLORS.Direct;

  // ── item mutations ──────────────────────────────────────────────
  const addRow = () =>
    setItems(prev => [...prev, {
      id: `new-${Date.now()}`,
      name: '', category: '', unit: 'kg',
      quantity: 1, unitPrice: 0, tax: 18, total: 0,
    }]);

  const deleteRow = (id: string) => setItems(prev => prev.filter(i => i.id !== id));

  const updateItem = (id: string, field: keyof QuotationItem, value: string | number) => {
    setItems(prev => prev.map(item => {
      if (item.id !== id) return item;
      const updated = { ...item, [field]: value };
      if (['quantity', 'unitPrice', 'tax'].includes(field as string)) {
        const qty   = Number(field === 'quantity'  ? value : updated.quantity);
        const price = Number(field === 'unitPrice' ? value : updated.unitPrice);
        const tax   = Number(field === 'tax'       ? value : updated.tax);
        updated.total = qty * price * (1 + tax / 100);
      }
      return updated;
    }));
  };

  // ── totals ──────────────────────────────────────────────────────
  const subtotal   = items.reduce((s, i) => s + (Number(i.quantity) || 0) * (Number(i.unitPrice) || 0), 0);
  const totalTax   = items.reduce((s, i) => s + ((Number(i.quantity) || 0) * (Number(i.unitPrice) || 0) * (Number(i.tax) || 0)) / 100, 0);
  const grandTotal = subtotal + totalTax;

  const handleSave = () =>
    onSave?.(items, followup);

  const unitLabel = (item: QuotationItem) =>
    item.unit === 'custom' ? (item.customUnit || '—') : (item.unit || 'kg');

  return (
    <div className="flex flex-col h-full gap-4">

      {/* ── sticky top bar ─────────────────────────────────────── */}
      <div className="flex items-center justify-between flex-shrink-0 bg-background pb-2 border-b border-border">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-2 rounded-lg hover:bg-muted transition-colors">
            <ArrowLeft className="w-5 h-5 text-muted-foreground" />
          </button>
          <div>
            <h1 className="text-lg font-bold text-foreground leading-tight">Edit Quotation</h1>
            <p className="text-xs text-muted-foreground">
              {lead.clientName} · {lead.companyName}
              {lead.quotationNo && <span className="ml-2 text-primary font-medium">{lead.quotationNo}</span>}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap justify-end">
          <button onClick={onBack}
            className="px-3 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            Cancel
          </button>
          <button onClick={handleSave}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-border rounded-lg text-sm font-medium text-foreground hover:bg-muted transition-colors">
            <Save className="w-4 h-4" /> Save
          </button>
          <button onClick={() => onPreviewPDF?.({ ...lead, items })}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-primary/10 text-primary rounded-lg text-sm font-medium hover:bg-primary/20 transition-colors">
            <Eye className="w-4 h-4" /> Preview PDF
          </button>
          <button onClick={() => onSendEmail?.({ ...lead, items })}
            className="flex items-center gap-1.5 px-4 py-1.5 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors">
            <Send className="w-4 h-4" /> Send Email
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 flex-1 min-h-0 lg:overflow-hidden overflow-y-auto">

        {/* ── left: original email + follow-up ─────────────────── */}
        {/* On mobile this stacks BELOW the quote table (order-2) so the quote is the focus. */}
        <div className="w-full lg:w-72 flex-shrink-0 flex flex-col gap-3 lg:overflow-y-auto order-2 lg:order-1">

          {/* Original enquiry */}
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <button
              onClick={() => setEmailOpen(v => !v)}
              className="w-full flex items-center justify-between px-4 py-3 border-b border-border hover:bg-muted/50 transition-colors"
            >
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm font-semibold text-foreground">Original Enquiry</span>
                <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${sourceColor}`}>{source}</span>
              </div>
              <span className="flex items-center gap-1 text-xs font-medium text-primary">
                {emailOpen ? <>Hide <ChevronUp className="w-4 h-4" /></> : <>View Email <ChevronDown className="w-4 h-4" /></>}
              </span>
            </button>

            {emailOpen && (
              <>
                <div className="px-3 py-2.5 border-b border-border space-y-1 bg-muted/20">
                  {lead.clientName && (
                    <div className="flex items-center gap-2 text-xs">
                      <User className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                      <span className="font-medium text-foreground">{lead.clientName}</span>
                    </div>
                  )}
                  {lead.companyName && lead.companyName !== 'Unknown' && (
                    <div className="flex items-center gap-2 text-xs">
                      <Building2 className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                      <span className="text-muted-foreground">{lead.companyName}</span>
                    </div>
                  )}
                  {lead.email && (
                    <div className="flex items-center gap-2 text-xs">
                      <Mail className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                      <span className="text-muted-foreground truncate">{lead.email}</span>
                    </div>
                  )}
                  {lead.phone && (
                    <div className="flex items-center gap-2 text-xs">
                      <Phone className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                      <span className="text-muted-foreground">{lead.phone}</span>
                    </div>
                  )}
                  {lead.subject && (
                    <p className="text-xs font-semibold text-foreground pt-1 border-t border-border">{lead.subject}</p>
                  )}
                </div>
                <div className="px-3 py-2.5 max-h-48 overflow-y-auto">
                  <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-wrap">
                    {lead.message || 'No message content.'}
                  </p>
                </div>
              </>
            )}
          </div>

          {/* Follow-up */}
          <div className="bg-card border border-border rounded-xl overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-border">
              <Calendar className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-semibold text-foreground">Follow-up</span>
            </div>
            <div className="px-4 py-3 space-y-3">
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Date</label>
                <input
                  type="date"
                  value={followup?.date || ''}
                  onChange={e => setFollowup(f => ({ date: e.target.value, note: f?.note || '', type: f?.type || 'call' }))}
                  className="w-full bg-background border border-border rounded-lg px-3 py-1.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Type</label>
                <div className="flex gap-1 flex-wrap">
                  {FOLLOWUP_TYPES.map(t => (
                    <button
                      key={t}
                      onClick={() => setFollowup(f => ({ date: f?.date || '', note: f?.note || '', type: t }))}
                      className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-medium border transition-colors ${
                        followup?.type === t
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'border-border text-muted-foreground hover:bg-muted'
                      }`}
                    >
                      {t === 'call' && <PhoneCall className="w-3 h-3" />}
                      {t.charAt(0).toUpperCase() + t.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Note</label>
                <textarea
                  value={followup?.note || ''}
                  onChange={e => setFollowup(f => ({ date: f?.date || '', type: f?.type || 'call', note: e.target.value }))}
                  rows={2}
                  placeholder="e.g. Confirm price, discuss delivery..."
                  className="w-full bg-background border border-border rounded-lg px-3 py-1.5 text-xs text-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/20 placeholder:text-muted-foreground/50"
                />
              </div>
            </div>
          </div>
        </div>

        {/* ── right: quotation table ────────────────────────────── */}
        <div className="flex-1 flex flex-col min-w-0 lg:overflow-hidden order-1 lg:order-2">
          <div className="bg-card rounded-xl border border-border overflow-auto flex-1">
            <table className="w-full min-w-[700px]">
              <thead className="sticky top-0 z-10">
                <tr className="bg-muted">
                  <th className="text-left px-3 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide w-10">#</th>
                  <th className="text-left px-3 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide w-28">Category</th>
                  <th className="text-left px-3 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide">Item / Specification</th>
                  <th className="text-right px-3 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide w-20">Qty</th>
                  <th className="text-left px-3 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide w-32">Unit</th>
                  <th className="text-right px-3 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide w-28">Rate / Unit</th>
                  <th className="text-right px-3 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide w-16">GST%</th>
                  <th className="text-right px-3 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide w-28">Total</th>
                  <th className="w-8"></th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, index) => (
                  <tr key={item.id} className="border-t border-border group hover:bg-muted/30 transition-colors">
                    <td className="px-3 py-2 text-xs text-muted-foreground font-medium">{index + 1}</td>

                    {/* Category */}
                    <td className="px-3 py-2">
                      <select
                        value={item.category || ''}
                        onChange={e => updateItem(item.id, 'category', e.target.value)}
                        className="w-full bg-transparent text-xs text-foreground focus:outline-none focus:bg-background focus:ring-1 focus:ring-primary/20 rounded px-1 py-1 border-0 cursor-pointer"
                      >
                        <option value="">— Select —</option>
                        {ITEM_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </td>

                    {/* Item name + extracted spec */}
                    <td className="px-3 py-2">
                      <input
                        type="text"
                        value={item.name}
                        onChange={e => updateItem(item.id, 'name', e.target.value)}
                        placeholder="e.g. SS 304 Pipe 2 inch"
                        className="w-full bg-transparent text-sm text-foreground focus:outline-none focus:bg-background focus:ring-1 focus:ring-primary/20 rounded px-1 py-1 placeholder:text-muted-foreground/40"
                      />
                      <input
                        type="text"
                        value={item.description || ''}
                        onChange={e => updateItem(item.id, 'description', e.target.value)}
                        placeholder="Specification / size from enquiry"
                        className="w-full bg-transparent text-[11px] text-muted-foreground focus:outline-none focus:bg-background focus:ring-1 focus:ring-primary/20 rounded px-1 py-0.5 placeholder:text-muted-foreground/30"
                      />
                    </td>

                    {/* Qty */}
                    <td className="px-3 py-2">
                      <input
                        type="number"
                        value={item.quantity}
                        onChange={e => updateItem(item.id, 'quantity', Number(e.target.value))}
                        className="w-full bg-transparent text-sm text-right text-foreground focus:outline-none focus:bg-background focus:ring-1 focus:ring-primary/20 rounded px-1 py-1"
                      />
                    </td>

                    {/* Unit */}
                    <td className="px-3 py-2">
                      <div className="flex gap-1 items-center">
                        <select
                          value={item.unit || 'kg'}
                          onChange={e => updateItem(item.id, 'unit', e.target.value)}
                          className="flex-1 bg-transparent text-xs text-foreground focus:outline-none focus:bg-background focus:ring-1 focus:ring-primary/20 rounded px-1 py-1 border-0 cursor-pointer"
                        >
                          {UNIT_OPTIONS.map(u => <option key={u.value} value={u.value}>{u.label}</option>)}
                        </select>
                        {item.unit === 'custom' && (
                          <input
                            type="text"
                            value={item.customUnit || ''}
                            onChange={e => updateItem(item.id, 'customUnit', e.target.value)}
                            placeholder="unit"
                            className="w-16 bg-background border border-border text-xs rounded px-1 py-1 focus:outline-none focus:ring-1 focus:ring-primary/20"
                          />
                        )}
                      </div>
                    </td>

                    {/* Rate */}
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-1 justify-end">
                        <span className="text-xs text-muted-foreground">₹</span>
                        <input
                          type="number"
                          value={item.unitPrice}
                          onChange={e => updateItem(item.id, 'unitPrice', Number(e.target.value))}
                          className="w-full bg-transparent text-sm text-right text-foreground focus:outline-none focus:bg-background focus:ring-1 focus:ring-primary/20 rounded px-1 py-1"
                        />
                      </div>
                      <p className="text-[10px] text-muted-foreground text-right pr-1">per {unitLabel(item)}</p>
                    </td>

                    {/* GST */}
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-0.5 justify-end">
                        <input
                          type="number"
                          value={item.tax}
                          onChange={e => updateItem(item.id, 'tax', Number(e.target.value))}
                          className="w-12 bg-transparent text-sm text-right text-muted-foreground focus:outline-none focus:bg-background focus:ring-1 focus:ring-primary/20 rounded px-1 py-1"
                        />
                        <span className="text-xs text-muted-foreground">%</span>
                      </div>
                    </td>

                    {/* Total */}
                    <td className="px-3 py-2 text-right text-sm font-semibold text-foreground whitespace-nowrap">
                      {formatCurrency(item.total)}
                    </td>

                    {/* Delete */}
                    <td className="px-2 py-2">
                      <button
                        onClick={() => deleteRow(item.id)}
                        className="p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-destructive/10 text-destructive transition-all"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Add row */}
            <div className="border-t border-border px-3 py-2">
              <button
                onClick={addRow}
                className="flex items-center gap-2 px-3 py-1.5 text-sm text-primary hover:bg-primary/5 rounded-lg transition-colors font-medium"
              >
                <Plus className="w-4 h-4" /> Add Line Item
              </button>
            </div>

            {/* Totals */}
            <div className="border-t border-border bg-muted px-4 py-3">
              <div className="flex justify-end">
                <div className="w-64 space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="font-medium text-foreground">{formatCurrency(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">GST</span>
                    <span className="font-medium text-foreground">{formatCurrency(totalTax)}</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold border-t border-border pt-1.5">
                    <span className="text-foreground">Grand Total</span>
                    <span className="text-primary text-base">{formatCurrency(grandTotal)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
