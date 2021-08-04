import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.BIKE_SUPABASE_URL,
  process.env.BIKE_SUPABASE_ANON_KEY
);

export default supabase;