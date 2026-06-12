import { Users, FileText, Send, CheckCircle2, TrendingUp, Mail } from 'lucide-react';
import { Lead, formatCurrency } from '@/data/sampleData';

interface DashboardOverviewProps {
  leads: Lead[];
}

const STATUS_COLORS: Record<string, string> = {
  'new':                  'bg-muted text-muted-foreground',
  'email-received':       'bg-blue-100 text-blue-700',
  'quotation-generated':  'bg-purple-100 text-purple-700',
  'review-pending':       'bg-yellow-100 text-yellow-700',
  'sent-to-client':       'bg-green-100 text-green-700',
  'closed':               'bg-gray-100 text-gray-600',
};

export function DashboardOverview({ leads }: DashboardOverviewProps) {
  const totalLeads      = leads.length;
  const quotationsDone  = leads.filter(l => l.items && l.items.length > 0).length;
  const sentToClient    = leads.filter(l => l.status === 'sent-to-client').length;
  const closedDeals     = leads.filter(l => l.status === 'closed').length;
  const revenuePipeline = leads.reduce(
    (sum, l) => sum + (l.items || []).reduce(
      (s, i) => s + (Number(i.quantity) || 0) * (Number(i.unitPrice) || 0) * (1 + (Number(i.tax) || 18) / 100), 0
    ), 0
  );

  const stats = [
    { label: 'Total Leads',           value: String(totalLeads),      icon: Users,        color: 'bg-primary/10 text-primary' },
    { label: 'Quotations Generated',  value: String(quotationsDone),  icon: FileText,     color: 'bg-accent/10 text-accent' },
    { label: 'Sent to Clients',       value: String(sentToClient),    icon: Send,         color: 'bg-success/10 text-success' },
    { label: 'Closed Deals',          value: String(closedDeals),     icon: CheckCircle2, color: 'bg-warning/10 text-warning' },
    { label: 'Revenue Pipeline',      value: formatCurrency(revenuePipeline), icon: TrendingUp, color: 'bg-primary/10 text-primary' },
    { label: 'Emails Processed',      value: String(totalLeads),      icon: Mail,         color: 'bg-accent/10 text-accent' },
  ];

  const recentLeads = [...leads]
    .sort((a, b) => new Date(b.dateReceived).getTime() - new Date(a.dateReceived).getTime())
    .slice(0, 10);

  return (
    <div>
      <h1 className="text-xl font-bold text-foreground mb-6">Dashboard Overview</h1>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-card border border-border rounded-xl p-5 hover:shadow-md transition-shadow">
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.color}`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                <p className="text-2xl font-bold text-foreground">{stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Leads */}
      <h2 className="text-lg font-semibold text-foreground mb-4">Recent Leads</h2>
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        {recentLeads.length === 0 ? (
          <div className="py-12 text-center text-sm text-muted-foreground">
            No leads yet. Emails will appear here once the n8n workflow runs.
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="bg-muted">
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Client</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Company</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Subject</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Source</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Amount</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase">Status</th>
              </tr>
            </thead>
            <tbody>
              {recentLeads.map((lead) => {
                const total = (lead.items || []).reduce(
                  (s, i) => s + (Number(i.quantity) || 0) * (Number(i.unitPrice) || 0) * (1 + (Number(i.tax) || 18) / 100), 0
                );
                return (
                  <tr key={lead.id} className="border-t border-border hover:bg-muted/50 transition-colors">
                    <td className="px-4 py-3 text-sm font-medium text-foreground">{lead.clientName}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{lead.companyName}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground max-w-[200px] truncate">{lead.subject}</td>
                    <td className="px-4 py-3">
                      <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                        lead.emailSource === 'IndiaMART'  ? 'bg-orange-100 text-orange-700' :
                        lead.emailSource === 'TradeIndia' ? 'bg-blue-100 text-blue-700'     :
                        lead.emailSource === 'JustDial'   ? 'bg-red-100 text-red-700'       :
                        'bg-muted text-muted-foreground'
                      }`}>
                        {lead.emailSource || 'Direct'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-right font-medium text-foreground">
                      {total > 0 ? formatCurrency(total) : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${STATUS_COLORS[lead.status] || STATUS_COLORS['new']}`}>
                        {lead.status.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
