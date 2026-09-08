import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://hcqhrzdskyzdqzdrhisc.supabase.co';
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_9xsDUlHz9EkDtdbXqMAA7Q_lpAf4p1e';

export const supabase = createClient(supabaseUrl, supabaseKey);
