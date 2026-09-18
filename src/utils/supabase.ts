import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_URL) ||
  'https://hcqhrzdskyzdqzdrhisc.supabase.co';
const supabaseKey =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_PUBLISHABLE_KEY) ||
  'sb_publishable_9xsDUlHz9EkDtdbXqMAA7Q_lpAf4p1e';

export const supabase = createClient(supabaseUrl, supabaseKey);
