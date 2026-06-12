-- ==========================================
-- EMAILY DATABASE INITIALIZATION SCRIPT
-- ==========================================
-- Paste this entire script into your Supabase Dashboard -> SQL Editor and hit "Run"

-- 1. Create leads table with all base fields and new n8n fields
CREATE TABLE public.leads (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  client_name TEXT NOT NULL,
  company_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  subject TEXT,
  message TEXT,
  date_received TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  status TEXT NOT NULL DEFAULT 'new',
  amount NUMERIC NOT NULL DEFAULT 0,
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  email_activity JSONB NOT NULL DEFAULT '[]'::jsonb,
  followup_reminder JSONB,
  
  -- Extra fields from n8n extraction
  msg_id TEXT,
  thread_id TEXT,
  source TEXT,
  email_source TEXT DEFAULT 'Direct',
  has_enquiry_label BOOLEAN DEFAULT false,
  delivery_location TEXT,
  rfq_reference TEXT,
  payment_terms TEXT,
  budget_mentioned BOOLEAN DEFAULT false,
  is_urgent BOOLEAN DEFAULT false,
  special_requirements JSONB DEFAULT '[]'::jsonb,
  quotation_no TEXT,
  received_at TEXT,

  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),

  -- Prevent re-inserting the same Gmail message across workflow runs
  CONSTRAINT leads_msg_id_unique UNIQUE (msg_id)
);

-- 2. Enable Row Level Security (RLS)
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

-- 3. Create policies to allow public access (Since there is no auth setup yet)
CREATE POLICY "Allow public read" ON public.leads FOR SELECT USING (true);
CREATE POLICY "Allow public insert" ON public.leads FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update" ON public.leads FOR UPDATE USING (true);
CREATE POLICY "Allow public delete" ON public.leads FOR DELETE USING (true);

-- 4. Create trigger to automatically update the 'updated_at' column
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_leads_updated_at
  BEFORE UPDATE ON public.leads
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
