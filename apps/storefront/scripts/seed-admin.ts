import { loadEnvConfig } from '@next/env';
import { createClient } from '@supabase/supabase-js';

// Load environment variables from .env.local
loadEnvConfig(process.cwd());

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secretKey = process.env.SUPABASE_SECRET_KEY;

if (!supabaseUrl || !secretKey) {
  console.error(
    'Please define NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY inside .env.local'
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, secretKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function seedAdmin() {
  try {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@deyopticals.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'adminpassword123';

    const { data: usersData, error: listError } =
      await supabase.auth.admin.listUsers({ perPage: 1000 });
    if (listError) throw listError;

    const existingUser = usersData.users.find(
      (u) => u.email?.toLowerCase() === adminEmail.toLowerCase()
    );

    if (existingUser) {
      const { error: updateError } = await supabase.auth.admin.updateUserById(
        existingUser.id,
        {
          password: adminPassword,
          email_confirm: true,
          app_metadata: { ...existingUser.app_metadata, role: 'admin' },
          user_metadata: { ...existingUser.user_metadata, name: 'Admin User' },
        }
      );
      if (updateError) throw updateError;

      const { error: profileError } = await supabase.from('profiles').upsert({
        id: existingUser.id,
        name: 'Admin User',
        email: adminEmail,
        role: 'admin',
      });
      if (profileError) {
        console.warn('Profiles table sync skipped or failed:', profileError.message);
      }

      console.log(`Admin user updated and role verified: ${adminEmail}`);
      process.exit(0);
    }

    const { data, error } = await supabase.auth.admin.createUser({
      email: adminEmail,
      password: adminPassword,
      email_confirm: true,
      user_metadata: { name: 'Admin User', phone: '9999999999' },
      app_metadata: { role: 'admin' },
    });

    if (error) throw error;

    if (data.user) {
      const { error: profileError } = await supabase.from('profiles').upsert({
        id: data.user.id,
        name: 'Admin User',
        email: adminEmail,
        phone: '9999999999',
        role: 'admin',
      });
      if (profileError) {
        console.warn('Profiles table sync skipped or failed:', profileError.message);
      }
    }

    console.log('Admin user created successfully in Supabase Auth!');
    console.log('Email: ' + adminEmail);
    process.exit(0);
  } catch (error) {
    console.error('Error seeding admin:', error);
    process.exit(1);
  }
}

seedAdmin();
