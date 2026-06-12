import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { Lead } from '@/data/sampleData';

// Raw row shape coming back from Supabase (JSONB cols arrive as `any`)
interface DbLead {
  id: string;
  client_name: string;
  company_name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  date_received: string;
  status: string;
  amount: number;
  items: any;
  email_activity: any;
  followup_reminder: any;
  quotation_no?: string;
  email_source?: string;
  thread_id?: string;
}

function dbToLead(db: DbLead): Lead {
  return {
    id: db.id,
    clientName: db.client_name,
    companyName: db.company_name,
    email: db.email,
    phone: db.phone || '',
    subject: db.subject || '',
    message: db.message || '',
    dateReceived: db.date_received?.split('T')[0] || '',
    status: db.status,
    amount: Number(db.amount),
    quotationNo: db.quotation_no,
    emailSource: db.email_source || 'Direct',
    threadId: db.thread_id || '',
    items: Array.isArray(db.items) ? db.items : [],
    emailActivity: Array.isArray(db.email_activity) ? db.email_activity : [],
    followupReminder: db.followup_reminder ?? null,
  };
}

function leadToDb(lead: Partial<Lead>): Record<string, unknown> {
  const mapped: Record<string, unknown> = {};
  if (lead.clientName    !== undefined) mapped.client_name    = lead.clientName;
  if (lead.companyName   !== undefined) mapped.company_name   = lead.companyName;
  if (lead.email         !== undefined) mapped.email          = lead.email;
  if (lead.phone         !== undefined) mapped.phone          = lead.phone;
  if (lead.subject       !== undefined) mapped.subject        = lead.subject;
  if (lead.message       !== undefined) mapped.message        = lead.message;
  if (lead.dateReceived  !== undefined) mapped.date_received  = lead.dateReceived;
  if (lead.status        !== undefined) mapped.status         = lead.status;
  if (lead.amount        !== undefined) mapped.amount         = lead.amount;
  if (lead.quotationNo   !== undefined) mapped.quotation_no   = lead.quotationNo;
  if (lead.items         !== undefined) mapped.items          = lead.items;
  if (lead.emailActivity !== undefined) mapped.email_activity = lead.emailActivity;
  if (lead.followupReminder !== undefined) mapped.followup_reminder = lead.followupReminder;
  return mapped;
}

export function useLeads() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLeads = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('leads')
        .select('*')
        .order('date_received', { ascending: false });

      if (error) throw error;
      const parsed = Array.isArray(data) ? (data as unknown as DbLead[]).map(dbToLead) : [];
      setLeads(parsed);
    } catch (err) {
      console.error('Failed to fetch leads:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const updateLead = useCallback(async (id: string, updates: Partial<Lead>) => {
    setLeads(prev => prev.map(l => l.id === id ? { ...l, ...updates } : l));
    try {
      const { error } = await supabase
        .from('leads')
        .update(leadToDb(updates) as any)
        .eq('id', id);

      if (error) throw error;
    } catch (err) {
      console.error('Failed to update lead:', err);
      fetchLeads();
    }
  }, [fetchLeads]);

  const deleteLead = useCallback(async (id: string) => {
    setLeads(prev => prev.filter(l => l.id !== id));
    try {
      const { error } = await supabase
        .from('leads')
        .delete()
        .eq('id', id);

      if (error) throw error;
    } catch (err) {
      console.error('Failed to delete lead:', err);
      fetchLeads();
    }
  }, [fetchLeads]);

  return { leads, loading, updateLead, deleteLead, refetch: fetchLeads };
}
