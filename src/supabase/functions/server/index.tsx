import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { createClient } from '@supabase/supabase-js';

// --- 1. KONFIGURASI ---
const getEnv = (key: string) => {
  const val = Deno.env.get(key);
  if (!val) throw new Error(`Missing env: ${key}`);
  return val;
};

const getSupabaseAdmin = () => createClient(
  getEnv('SUPABASE_URL'),
  getEnv('SUPABASE_SERVICE_ROLE_KEY')
);

const app = new Hono();

// Middleware
app.use('*', cors());
app.use('*', logger());

// Auth Middleware
const requireAuth = async (c: any, next: any) => {
  const authHeader = c.req.header('Authorization');
  if (!authHeader) return c.json({ error: 'Missing Authorization Header' }, 401);

  const accessToken = authHeader.split(' ')[1];
  const supabase = getSupabaseAdmin();
  
  const { data: { user }, error } = await supabase.auth.getUser(accessToken);
  
  if (!user || error) {
    console.error("Auth Error:", error);
    return c.json({ error: 'Unauthorized' }, 401);
  }
  
  c.set('userId', user.id);
  c.set('userEmail', user.email);
  await next();
};

// ==========================================
// MODULE 1: AUTH & PROFILE
// ==========================================
app.get('/make-server-5e5477a0/auth/profile', requireAuth, async (c) => {
  try {
    const userId = c.get('userId');
    const supabase = getSupabaseAdmin();

    const { data, error } = await supabase
      .from('employee_profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) return c.json({ error: 'Profile not found' }, 404);

    const profile = {
      id: data.id,
      email: c.get('userEmail'),
      name: data.full_name,
      role: data.user_role,
      position: data.job_title,
      department: data.department,
      site: data.site_location
    };

    return c.json({ profile });
  } catch (err) {
    return c.json({ error: err.message }, 500);
  }
});

// ==========================================
// MODULE 2: EMPLOYEES
// ==========================================
app.get('/make-server-5e5477a0/employees', requireAuth, async (c) => {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.from('employee_profiles').select('*').order('created_at', { ascending: false });
    if (error) throw error;

    const mappedEmployees = data.map((emp: any) => ({
      id: emp.id,
      name: emp.full_name,
      email: '', 
      position: emp.job_title,
      role: emp.user_role,
      department: emp.department,
      site: emp.site_location,
      manager_id: emp.manager_id
      external_manager_id: emp.external_manager_id,
      external_manager_name: emp.external_manager_name
    }));

  return c.json({ employees: mappedEmployees });
  } catch (err) {
    return c.json({ error: err.message }, 500);
  }
});

app.post('/make-server-5e5477a0/employees', requireAuth, async (c) => {
  try {
    const body = await c.req.json();
    const supabase = getSupabaseAdmin();
    const empId = `EMP-${Date.now().toString().slice(-6)}`;

    const newEmployee = {
      employee_id: empId,
      full_name: body.name,
      job_title: body.job_title || body.position,
      department: body.department,
      site_location: body.site,
      user_role: body.role || 'staff',
      manager_id: body.manager_id || null
    };

    const { data, error } = await supabase.from('employee_profiles').insert(newEmployee).select().single();
    if (error) throw error;
    return c.json({ employee: data }, 201);
  } catch (err) {
    return c.json({ error: err.message }, 400);
  }
});

// ==========================================
// MODULE 3: COMPETENCIES (MISSING PART FIXED)
// ==========================================

// Get All Competencies
app.get('/make-server-5e5477a0/competencies', requireAuth, async (c) => {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase.from('competencies').select('*').order('created_at');
  if (error) return c.json({ error: error.message }, 400);
  return c.json({ competencies: data });
});

// Create Competency
app.post('/make-server-5e5477a0/competencies', requireAuth, async (c) => {
  const body = await c.req.json();
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase.from('competencies').insert(body).select();
  if (error) return c.json({ error: error.message }, 400);
  return c.json({ competency: data });
});

// Save Assessment (Penilaian)
app.post('/make-server-5e5477a0/competencies/:employeeId', requireAuth, async (c) => {
  const employeeId = c.req.param('employeeId');
  const ratings = await c.req.json(); 
  const supabase = getSupabaseAdmin();

  const upsertData = ratings.map((r: any) => ({
    employee_id: employeeId,
    competency_id: r.competency_id,
    current_level: r.level,
    updated_at: new Date()
  }));

  const { data, error } = await supabase
    .from('employee_competencies')
    .upsert(upsertData, { onConflict: 'employee_id,competency_id' })
    .select();

  if (error) return c.json({ error: error.message }, 400);
  return c.json({ data });
});

// API Analytics Baru (Get Competency Gap Stats)
app.get('/make-server-5e5477a0/analytics/competency-gap', requireAuth, async (c) => {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.rpc('get_competency_gap_stats');

    if (error) throw error;
    return c.json({ data });
  } catch (err) {
    return c.json({ error: err.message }, 500);
  }
});


// ==========================================
// MODULE 4: TRAINING (MISSING PART FIXED)
// ==========================================

// Get Training Requests
app.get('/make-server-5e5477a0/training-requests', requireAuth, async (c) => {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.from('training_requests').select('*').order('created_at', {ascending: false});
    if (error) return c.json({ error: error.message }, 400);
    return c.json({ requests: data });
});

// Create Training Request
app.post('/make-server-5e5477a0/training-requests', requireAuth, async (c) => {
    const body = await c.req.json();
    const userId = c.get('userId');
    const supabase = getSupabaseAdmin();
    
    const { data, error } = await supabase.from('training_requests').insert({
        employee_id: userId,
        course_title: body.course_title || body.course,
        reason: body.reason,
        status: 'pending'
    }).select();

    if (error) return c.json({ error: error.message }, 400);
    return c.json({ request: data });
});

// ==========================================
// MODULE 5: DASHBOARD
// ==========================================
app.get('/make-server-5e5477a0/dashboard/stats', requireAuth, async (c) => {
    const supabase = getSupabaseAdmin();
    const { count } = await supabase.from('employee_profiles').select('*', { count: 'exact', head: true });
    
    return c.json({
        stats: {
            totalEmployees: count || 0,
            avgCompetencyLevel: 0,
            pendingApprovals: 0,
            completedTrainings: 0,
            teamReadiness: 0
        }
    });
});

// START SERVER
Deno.serve(app.fetch);