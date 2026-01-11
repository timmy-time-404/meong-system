import { createClient } from '@supabase/supabase-js';
import * as kv from './kv_store.tsx';

export async function seedDemoUser() {
  const supabase = createClient(
    (globalThis as any).Deno.env.get('SUPABASE_URL')!,
    (globalThis as any).Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  );

  try {
    // Check if demo user already exists
    const existingUser = await kv.get('demo:user:created');
    if (existingUser) {
      console.log('Demo user already exists');
      return;
    }

    // Create demo manager user
    const { data, error } = await supabase.auth.admin.createUser({
      email: 'manager@meong.com',
      password: 'demo123',
      user_metadata: { 
        name: 'Demo Manager', 
        role: 'manager' 
      },
      email_confirm: true
    });

    if (error) {
      console.error('Error creating demo user:', error);
      return;
    }

    // Store user profile
    await kv.set(`user:${data.user.id}`, {
      id: data.user.id,
      email: 'manager@meong.com',
      name: 'Demo Manager',
      role: 'manager',
      createdAt: new Date().toISOString()
    });

    // Mark demo user as created
    await kv.set('demo:user:created', true);

    console.log('Demo user created successfully: manager@meong.com / demo123');
  } catch (error) {
    console.error('Seed demo user error:', error);
  }
}
