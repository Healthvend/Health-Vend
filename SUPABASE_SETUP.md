# Supabase Cloud Setup Guide

## 📋 Prerequisites
- Supabase Account (create at https://supabase.com)
- Your IIEE PCSIR University Logo (provided as `iiee-pcsir-logo.png`)

---

## 🚀 Step 1: Create Supabase Project

1. Go to **https://supabase.com** and sign up/login
2. Click **"New Project"**
3. Fill in the form:
   - **Project Name:** `vending-dashboard-iiee`
   - **Database Password:** Create a strong password
   - **Region:** Select closest to your location
   - **Pricing Plan:** Free tier is fine to start

4. Click **"Create New Project"** (takes 2-3 minutes)

---

## 🔑 Step 2: Get Your Credentials

Once your project is ready:

1. Go to **Settings → API** (left sidebar)
2. You'll see:
   - **Project URL:** (copy this)
   - **anon public key:** (copy this)

3. Update your `config.json`:

```json
{
  "supabase": {
    "url": "YOUR_PROJECT_URL_HERE",
    "anonKey": "YOUR_ANON_KEY_HERE",
    "apiVersion": "v1"
  },
  ...
}
```

---

## 📊 Step 3: Create Database Tables

In Supabase Dashboard, go to **SQL Editor** and paste these commands:

### Create Products Table
```sql
create table products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  price decimal(10,2) not null,
  category text,
  image_url text,
  created_at timestamp default now(),
  updated_at timestamp default now()
);

-- Enable RLS (Row Level Security)
alter table products enable row level security;

-- Create policy to allow public read
create policy "Products are viewable by everyone"
on products for select
using (true);
```

### Create Inventory Table
```sql
create table inventory (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references products(id) on delete cascade,
  quantity integer default 0,
  reorder_level integer default 10,
  last_restocked timestamp,
  location text,
  created_at timestamp default now(),
  updated_at timestamp default now()
);

alter table inventory enable row level security;

create policy "Inventory is viewable by everyone"
on inventory for select
using (true);
```

### Create Transactions Table
```sql
create table transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id),
  product_id uuid references products(id),
  quantity integer,
  amount decimal(10,2),
  payment_method text,
  transaction_type text, -- 'purchase', 'refund', 'restock'
  machine_id text,
  created_at timestamp default now(),
  updated_at timestamp default now()
);

alter table transactions enable row level security;

create policy "Users can view own transactions"
on transactions for select
using (auth.uid() = user_id or current_setting('app.is_admin')::text = 'true');

create policy "Users can insert own transactions"
on transactions for insert
with check (auth.uid() = user_id);
```

### Create Profiles Table
```sql
create table profiles (
  id uuid primary key references auth.users(id),
  full_name text,
  email text,
  role text default 'customer', -- 'customer', 'admin', 'operator'
  avatar_url text,
  phone text,
  university text default 'IIEE PCSIR',
  created_at timestamp default now(),
  updated_at timestamp default now()
);

alter table profiles enable row level security;

create policy "Users can view own profile"
on profiles for select
using (auth.uid() = id);

create policy "Users can update own profile"
on profiles for update
using (auth.uid() = id);
```

---

## 🎨 Step 4: Upload Your Logo

1. In Supabase, go to **Storage** (left sidebar)
2. Click **"Create New Bucket"**
   - **Name:** `assets`
   - **Public:** Yes
   - Click **"Create Bucket"**

3. Inside `assets` bucket:
   - Click **"Upload File"**
   - Select your `iiee-pcsir-logo.png`
   - Copy the public URL (you'll see it after upload)
   - Update in your HTML to use this URL

---

## 🔌 Step 5: Configure Backend API

Update your Python `run_server.py`:

```python
import os
from dotenv import load_dotenv

load_dotenv()

# Supabase Configuration
SUPABASE_URL = os.getenv('SUPABASE_URL')
SUPABASE_KEY = os.getenv('SUPABASE_KEY')

# Initialize Supabase Client
from supabase import create_client, Client

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)
```

Create `.env` file:
```
SUPABASE_URL=your_project_url
SUPABASE_KEY=your_anon_key
```

---

## ✅ Step 6: Test Connection

1. Start your server: `python run_server.py`
2. Open browser to `http://localhost:8000`
3. Check browser console for Supabase connection status
4. Look for green checkmarks ✅ for:
   - API Connection
   - Supabase Database
   - Logo Loading

---

## 🔐 Step 7: Setup Authentication (Optional but Recommended)

In Supabase Dashboard:

1. Go to **Authentication → Providers**
2. Enable **Email/Password**
3. Go to **User Management → Users** to add test users:
   - Email: `admin@iiee.edu` | Password: `admin123`
   - Email: `customer@iiee.edu` | Password: `customer123`

---

## 📱 Step 8: Environment Variables Setup

Create a `.env` file in your project root:

```
# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_KEY=your-service-key-here

# API
API_PORT=8000
API_HOST=localhost
DEBUG=true

# University Info
UNIVERSITY_NAME=IIEE PCSIR
UNIVERSITY_LOGO=assets/img/iiee-pcsir-logo.png
```

---

## 🚨 Troubleshooting

### Logo Not Showing
- Check if file exists: `assets/img/iiee-pcsir-logo.png`
- Verify file permissions
- Check browser console for CORS errors

### API Connection Failed
- Verify `SUPABASE_URL` and `SUPABASE_ANON_KEY` are correct
- Check if Supabase project is active
- Test connection with: `curl https://your-project.supabase.co`

### Database Connection Error
- Ensure tables are created
- Check Row Level Security (RLS) policies
- Verify user authentication

---

## 📞 Support Resources

- **Supabase Docs:** https://supabase.com/docs
- **Official Examples:** https://github.com/supabase/supabase/tree/master/examples
- **Supabase Discord:** https://discord.supabase.io

---

## ✨ Next Steps

Once setup is complete, you can:

1. **Add Products** → Dashboard → Products Section
2. **Manage Inventory** → Dashboard → Inventory Section
3. **View Transactions** → Dashboard → Analytics
4. **Create Users** → Auth System → User Management

Happy vending! 🎉
