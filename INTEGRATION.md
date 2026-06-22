# 🔗 Complete Integration Guide

## What We've Set Up For You

✅ **Supabase Cloud Backend** - Database, authentication, storage
✅ **API Integration** - Supabase JavaScript client
✅ **Logo Support** - IIEE PCSIR branding
✅ **Configuration Files** - Environment setup ready
✅ **Backend API Handler** - Python integration layer
✅ **Documentation** - Complete setup guide

---

## 📋 What You Need To Do

### Step 1: Create Supabase Project (5 minutes)

Visit: **https://supabase.com**

1. Sign up or login
2. Click **"New Project"**
3. Fill in details:
   - **Name**: `vending-dashboard-iiee`
   - **Database Password**: Create strong password
   - **Region**: Pick closest to you
4. Click **"Create New Project"** (wait 2-3 min)

### Step 2: Get Your Credentials (2 minutes)

1. In Supabase Dashboard, go to **Settings → API**
2. Copy these two values:
   - **Project URL** → `https://xxxxx.supabase.co`
   - **anon public key** → `eyJxx...`

### Step 3: Update Configuration Files (3 minutes)

Create file: `.env` in your project folder

```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=eyJxxx...
API_PORT=8000
DEBUG=true
```

Also update `config.json`:
```json
{
  "supabase": {
    "url": "https://your-project.supabase.co",
    "anonKey": "eyJxxx..."
  }
}
```

### Step 4: Create Database Tables (5 minutes)

In Supabase, go to **SQL Editor** and run this:

```sql
-- Products table
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  category TEXT,
  image_url TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Inventory table
CREATE TABLE inventory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID REFERENCES products(id),
  quantity INTEGER DEFAULT 0,
  reorder_level INTEGER DEFAULT 10,
  location TEXT,
  last_restocked TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Transactions table
CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID,
  product_id UUID REFERENCES products(id),
  quantity INTEGER,
  amount DECIMAL(10,2),
  payment_method TEXT,
  machine_id TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Enable RLS (Row Level Security)
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- Create policies (allow public read)
CREATE POLICY "Allow public read on products"
ON products FOR SELECT USING (true);

CREATE POLICY "Allow public read on inventory"
ON inventory FOR SELECT USING (true);
```

### Step 5: Add Your Logo (2 minutes)

Option A: **Manual File**
```bash
# Create folder if needed
mkdir -p assets/img

# Copy your logo there
cp iiee-pcsir-logo.png assets/img/
```

Option B: **Supabase Storage** (Recommended)
1. In Supabase Dashboard → **Storage**
2. Click **"Create New Bucket"** → name it `assets`
3. Click **"Upload File"**
4. Select your `iiee-pcsir-logo.png`
5. Copy the public URL
6. Update HTML to use that URL

### Step 6: Install Python Dependencies (2 minutes)

```bash
pip install supabase python-dotenv
```

### Step 7: Run the Server (1 minute)

```bash
python run_server.py
```

You should see:
```
================================================================================
🚀 UNIFIED VENDING DASHBOARD SERVER
================================================================================

✓ Server starting on port 8000...

📱 OPEN THIS LINK IN YOUR BROWSER:

   >>> http://localhost:8000  <<<

📝 Test Credentials:
   Admin:    admin / admin
   Customer: customer / customer

⚠️  Press Ctrl+C to stop

================================================================================
```

### Step 8: Open in Browser ✅

Go to: **http://localhost:8000**

You should see:
- ✅ Your IIEE PCSIR logo in the header
- ✅ Dashboard with stats
- ✅ All navigation working
- ✅ Proper branding

---

## 🔗 API Endpoints Ready to Use

```bash
# Check API is running
curl http://localhost:8000/api/health

# Get dashboard stats
curl http://localhost:8000/api/stats

# Get all products
curl http://localhost:8000/api/products

# Get inventory
curl http://localhost:8000/api/inventory

# Get recent transactions
curl http://localhost:8000/api/transactions
```

---

## 📱 Browser Console Check

Press **F12** → **Console** tab

Should show:
```
✓ Vending Dashboard Initializing...
✓ Supabase connected: https://your-project.supabase.co
✓ API Connection Status: Online
✓ Database: Connected
```

---

## 🎯 Files You've Received

| File | Purpose |
|------|---------|
| `config.json` | Supabase & API configuration |
| `api_handler.py` | Python backend for API |
| `js/supabase-api.js` | JavaScript Supabase client |
| `components/header.html` | Header with logo & nav |
| `.env.example` | Environment variables template |
| `SUPABASE_SETUP.md` | Detailed Supabase guide |
| `INTEGRATION.md` | This file |

---

## ✨ Your Custom Setup

**Logo Path**: `assets/img/iiee-pcsir-logo.png`
**University**: IIEE PCSIR
**Server**: `http://localhost:8000`
**Admin**: `admin / admin`
**Customer**: `customer / customer`

---

## 🚀 Next: Customize Your Dashboard

### Add Sample Products
```sql
INSERT INTO products (name, description, price, category) VALUES
('Coca Cola', 'Cold Beverage', 2.50, 'Drinks'),
('Snickers', 'Chocolate Bar', 1.50, 'Snacks'),
('Water Bottle', 'Purified Water', 1.00, 'Drinks');
```

### Add Stock
```sql
INSERT INTO inventory (product_id, quantity, reorder_level, location) 
SELECT id, 50, 10, 'Machine-001' FROM products LIMIT 3;
```

---

## 🐛 If Something Goes Wrong

### Logo Not Showing?
- Check file exists: `assets/img/iiee-pcsir-logo.png`
- Try Force Refresh: Ctrl+Shift+R (or Cmd+Shift+R on Mac)

### API Says "Not Connected"?
- Verify `.env` file exists
- Check SUPABASE_URL and SUPABASE_ANON_KEY are correct
- Restart server: `python run_server.py`

### Port 8000 Already in Use?
- Server will automatically find next available port (8001, 8002, etc.)
- Check the terminal output for the correct URL

### Database Connection Error?
- Make sure Supabase project is created
- Verify tables are created from SQL Editor
- Check Row Level Security is enabled

---

## 📞 Support

1. **Supabase Help**: https://supabase.com/docs
2. **Check Browser Console**: Press F12
3. **Check Terminal Output**: Look at error messages
4. **Test API Manually**: Use curl or Postman

---

## ✅ Checklist for First Run

- [ ] Supabase project created
- [ ] Credentials copied to .env
- [ ] Database tables created
- [ ] Logo file placed in assets/img/
- [ ] Dependencies installed (`pip install supabase`)
- [ ] Server running (`python run_server.py`)
- [ ] Dashboard opens at http://localhost:8000
- [ ] Logo shows in header
- [ ] Stats are loading

---

**You're all set! 🎉 Start using your vending dashboard now!**

**Any questions? Check the SUPABASE_SETUP.md file for detailed instructions.**
