import { Lead, pipelineColumns, formatCurrency } from '@/data/sampleData';
import { Calendar, Building2, DollarSign, GripVertical } from 'lucide-react';

interface LeadPipelineProps {
  leads: Lead[];
  onSelectLead: (lead: Lead) => void;
  selectedLeadId?: string;
}

const SOURCE_BADGE: Record<string, string> = {
  IndiaMART:  'bg-orange-100 text-orange-700 border-orange-200',
  TradeIndia: 'bg-blue-100 text-blue-700 border-blue-200',
  JustDial:   'bg-red-100 text-red-700 border-red-200',
  Direct:     'bg-muted text-muted-foreground border-border',
};

const statusColors: Record<string, string> = {
  'new': 'bg-info/10 text-info',
  'email-received': 'bg-primary/10 text-primary',
  'quotation-generated': 'bg-accent/10 text-accent',
  'review-pending': 'bg-warning/10 text-warning',
  'sent-to-client': 'bg-success/10 text-success',
  'closed': 'bg-muted text-muted-foreground',
};

export function LeadPipeline({ leads, onSelectLead, selectedLeadId }: LeadPipelineProps) {
  return (
    <div className="flex gap-4 overflow-x-auto pb-4 min-h-[calc(100vh-10rem)]">
      {pipelineColumns.map((column) => {
        const columnLeads = leads.filter((l) => l.status === column.id);
        return (
          <div key={column.id} className="flex-shrink-0 w-72">
            {/* Column Header */}
            <div className="flex items-center gap-2 mb-3 px-1">
              <div className={`w-2 h-2 rounded-full ${column.color}`} />
              <h3 className="text-sm font-semibold text-foreground">{column.title}</h3>
              <span className="ml-auto text-xs font-medium bg-muted text-muted-foreground px-2 py-0.5 rounded-full">
                {columnLeads.length}
              </span>
            </div>

            {/* Cards */}
            <div className="space-y-3">
              {columnLeads.map((lead) => (
                <button
                  key={lead.id}
                  onClick={() => onSelectLead(lead)}
                  className={`w-full text-left bg-card rounded-xl border transition-all hover:shadow-md hover:-translate-y-0.5 p-4 group ${
                    selectedLeadId === lead.id
                      ? 'border-primary shadow-md ring-2 ring-primary/20'
                      : 'border-border hover:border-primary/30'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-semibold text-sm text-foreground">{lead.clientName}</h4>
                        <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${SOURCE_BADGE[lead.emailSource || 'Direct'] || SOURCE_BADGE.Direct}`}>
                          {lead.emailSource || 'Direct'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                        <Building2 className="w-3 h-3" />
                        {lead.companyName}
                      </div>
                    </div>
                    <GripVertical className="w-4 h-4 text-muted-foreground/40 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab" />
                  </div>

                  <p className="text-xs text-muted-foreground line-clamp-1 mb-3">{lead.subject}</p>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Calendar className="w-3 h-3" />
                      {new Date(lead.dateReceived).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </div>
                    {lead.amount > 0 && (
                      <span className="text-xs font-semibold text-foreground">
                        {formatCurrency(lead.amount)}
                      </span>
                    )}
                  </div>

                  <div className="mt-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[lead.status] || 'bg-muted text-muted-foreground'}`}>
                      {pipelineColumns.find(c => c.id === lead.status)?.title}
                    </span>
                  </div>
                </button>
              ))}

              {columnLeads.length === 0 && (
                <div className="border-2 border-dashed border-border rounded-xl p-6 text-center">
                  <p className="text-xs text-muted-foreground">No leads</p>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
