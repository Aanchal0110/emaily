import { Lead } from '@/data/sampleData';
import mbMetalLogo from '@/assets/mb-metal-logo.jpg';

interface QuotationPDFPreviewProps {
  lead: Lead;
}

function numberToWords(num: number): string {
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  if (num === 0) return 'Zero';

  const crore = Math.floor(num / 10000000);
  const lakh = Math.floor((num % 10000000) / 100000);
  const thousand = Math.floor((num % 100000) / 1000);
  const hundred = Math.floor((num % 1000) / 100);
  const remainder = num % 100;

  let result = '';
  if (crore > 0) result += numberToWords(crore) + ' Crore ';
  if (lakh > 0) result += numberToWords(lakh) + ' Lakh ';
  if (thousand > 0) result += numberToWords(thousand) + ' Thousand ';
  if (hundred > 0) result += ones[hundred] + ' Hundred ';
  if (remainder > 0) {
    if (remainder < 20) result += ones[remainder];
    else result += tens[Math.floor(remainder / 10)] + ' ' + ones[remainder % 10];
  }
  return result.trim();
}

export function QuotationPDFPreview({ lead }: QuotationPDFPreviewProps) {
  const today = new Date();
  const issueDate = today.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  const validDate = new Date(today.getTime() + 2 * 86400000).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  const quoteNumber = lead.quotationNo || `MBMI-${today.toISOString().slice(0, 10).replace(/-/g, '')}-${lead.id.slice(0, 4).toUpperCase()}`;

  const taxableTotal = lead.items.reduce((s, i) => s + (Number(i.quantity) || 0) * (Number(i.unitPrice) || 0), 0);
  const taxTotal = lead.items.reduce((s, i) => s + ((Number(i.quantity) || 0) * (Number(i.unitPrice) || 0) * (Number(i.tax) || 18)) / 100, 0);
  const grandTotal = taxableTotal + taxTotal;

  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm" style={{ fontFamily: "'Segoe UI', Arial, sans-serif" }}>
      {/* Header */}
      <div className="p-6 pb-4">
        <div className="flex justify-between items-start">
          {/* Company Info */}
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-3">
              <img src={mbMetalLogo} alt="MB Metal India" className="h-10 object-contain" />
            </div>
            <h2 className="text-sm font-bold text-foreground">M B Metal India</h2>
            <p className="text-xs text-muted-foreground leading-relaxed mt-1">
              6/A Gr. Floor, Plot No.109, Patel Building, Ardeshir Dadi Street,<br />
              C P Tank, Mumbai, Maharashtra (MH-27) 400004, IN<br />
              7666428654<br />
              info@mbmetalindia.com
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              <strong className="text-foreground">GSTIN:</strong> 27AJTPJ1123B1ZK{' '}
              <strong className="text-foreground">Website:</strong> https://mbmetalindia.com/
            </p>
            <p className="text-xs text-muted-foreground">
              <strong className="text-foreground">Contact Name:</strong> Mayur Jain
            </p>
          </div>

          {/* Quote Details */}
          <div className="text-right">
            <h1 className="text-2xl font-bold text-muted-foreground tracking-wide">QUOTE</h1>
            <p className="text-lg font-bold text-foreground mt-1">{quoteNumber}</p>
            <div className="mt-2 text-xs text-muted-foreground space-y-0.5">
              <div className="flex justify-end gap-6">
                <span>Issue Date:</span>
                <span className="text-foreground font-medium">{issueDate}</span>
              </div>
              <div className="flex justify-end gap-6">
                <span>Valid Until:</span>
                <span className="text-foreground font-medium">{validDate}</span>
              </div>
              <div className="flex justify-end gap-6">
                <span>Place of Supply:</span>
                <span className="text-foreground font-medium">GA (30)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Quote To */}
        <div className="mt-5 pt-4 border-t border-border">
          <p className="text-xs text-muted-foreground font-medium mb-1">Quote To</p>
          <h3 className="text-sm font-bold text-foreground">{lead.companyName}</h3>
          <p className="text-xs text-muted-foreground leading-relaxed">
            {lead.clientName}<br />
            {lead.phone && <>{lead.phone}<br /></>}
            {lead.email}
          </p>
        </div>
      </div>

      {/* Items Table */}
      <div className="px-6">
        <table className="w-full text-xs">
          <thead>
            <tr style={{ backgroundColor: 'hsl(199, 89%, 48%)' }}>
              <th className="text-left px-3 py-2 text-accent-foreground font-semibold">S.No</th>
              <th className="text-left px-3 py-2 text-accent-foreground font-semibold">Item Description</th>
              <th className="text-left px-3 py-2 text-accent-foreground font-semibold">HSN/SAC</th>
              <th className="text-right px-3 py-2 text-accent-foreground font-semibold">Qty / Unit</th>
              <th className="text-right px-3 py-2 text-accent-foreground font-semibold">Price (INR)</th>
              <th className="text-right px-3 py-2 text-accent-foreground font-semibold">Taxable Value (INR)</th>
              <th className="text-right px-3 py-2 text-accent-foreground font-semibold">IGST (INR)</th>
              <th className="text-right px-3 py-2 text-accent-foreground font-semibold">Amount (INR)</th>
            </tr>
          </thead>
          <tbody>
            {lead.items.map((item, idx) => {
              const qty = Number(item.quantity) || 0;
              const price = Number(item.unitPrice) || 0;
              const tax = Number(item.tax) || 18;
              const taxableValue = qty * price;
              const igst = taxableValue * tax / 100;
              const amount = taxableValue + igst;
              return (
                <tr key={item.id || idx} className="border-b border-border">
                  <td className="px-3 py-3 text-foreground font-bold align-top">{idx + 1}</td>
                  <td className="px-3 py-3 align-top">
                    <div className="font-bold text-foreground">{item.name || 'Material'}</div>
                    <div className="text-muted-foreground mt-0.5 leading-relaxed">{item.description || ''}</div>
                  </td>
                  <td className="px-3 py-3 text-muted-foreground align-top">7304</td>
                  <td className="px-3 py-3 text-right text-muted-foreground align-top">{qty} {item.unit || 'MTR'}</td>
                  <td className="px-3 py-3 text-right text-muted-foreground align-top">{price.toLocaleString('en-IN')}</td>
                  <td className="px-3 py-3 text-right text-muted-foreground align-top">{taxableValue.toLocaleString('en-IN')}</td>
                  <td className="px-3 py-3 text-right text-muted-foreground align-top">
                    {igst.toLocaleString('en-IN')}<br />
                    <span className="text-xs">{tax}%</span>
                  </td>
                  <td className="px-3 py-3 text-right text-foreground font-medium align-top">{amount.toLocaleString('en-IN')}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Bank Details & Totals */}
      <div className="px-6 py-4">
        <div className="flex justify-between items-start">
          {/* Bank Details */}
          <div className="text-xs text-muted-foreground space-y-0.5">
            <p><strong className="text-foreground">Bank Name:</strong> Kotak Mahindra Bank LTD</p>
            <p><strong className="text-foreground">Account Number:</strong> 9022619788</p>
            <p><strong className="text-foreground">Branch Name:</strong> Bhayandar West</p>
            <p><strong className="text-foreground">IFSC Code:</strong> KKBK0001389</p>
          </div>

          {/* Totals */}
          <div className="text-xs space-y-1 min-w-[280px]">
            <div className="flex justify-between py-1 border-b border-border">
              <span className="text-muted-foreground font-medium">Total @18%</span>
              <span className="text-muted-foreground">{taxableTotal.toLocaleString('en-IN')}</span>
              <span className="text-muted-foreground">{taxTotal.toLocaleString('en-IN')}</span>
              <span className="text-foreground font-semibold">{grandTotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-foreground font-medium">Total Taxable Value</span>
              <span className="text-foreground font-semibold">INR {taxableTotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-foreground font-medium">Total Tax Amount</span>
              <span className="text-foreground font-semibold">INR {taxTotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-foreground font-medium">Total Value (in figure)</span>
              <span className="text-foreground font-bold">INR {grandTotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-foreground font-medium">Total Value (in words)</span>
              <span className="text-foreground font-semibold text-right max-w-[180px]">
                INR {numberToWords(Math.round(grandTotal || 0))} Only
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Terms & Signature */}
      <div className="px-6 pb-6">
        <div className="flex justify-between items-end pt-4 border-t border-border">
          <div>
            <h4 className="text-xs font-bold text-foreground mb-2">Terms & Conditions</h4>
            <ol className="text-xs text-muted-foreground space-y-0.5 list-decimal list-inside">
              <li>Price - Door.</li>
              <li>Delivery Time - 2 Days.</li>
              <li>P&F - Included.</li>
              <li>Payment - 60 Days.</li>
              <li>Price Validity - 1 Day.</li>
            </ol>
            <p className="text-xs text-muted-foreground italic mt-2">
              Note: Please confirm the Availability of Raw Materials before placing an Order.
            </p>
          </div>
          <div className="text-center">
            <div className="w-24 border-b border-foreground mb-1" />
            <p className="text-xs font-bold text-foreground">Mayur Jain</p>
          </div>
        </div>
      </div>
    </div>
  );
}
