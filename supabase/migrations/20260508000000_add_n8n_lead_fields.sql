-- Add new fields to leads table to support extended n8n extraction
ALTER TABLE public.leads 
  ADD COLUMN IF NOT EXISTS msg_id TEXT,
  ADD COLUMN IF NOT EXISTS thread_id TEXT,
  ADD COLUMN IF NOT EXISTS source TEXT,
  ADD COLUMN IF NOT EXISTS has_enquiry_label BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS delivery_location TEXT,
  ADD COLUMN IF NOT EXISTS rfq_reference TEXT,
  ADD COLUMN IF NOT EXISTS payment_terms TEXT,
  ADD COLUMN IF NOT EXISTS budget_mentioned BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS is_urgent BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS special_requirements JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS quotation_no TEXT,
  ADD COLUMN IF NOT EXISTS received_at TEXT;

-- Note: In Supabase, the existing field for the date is `date_received`, but n8n is sending `received_at`. 
-- We add `received_at` as TEXT (since n8n sends ISO string) to prevent API failure, 
-- but you could also map it in n8n.
