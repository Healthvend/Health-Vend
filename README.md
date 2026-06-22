# 🏥 AI Smart Vending Dashboard - Professional Unified Interface

**Institute of Industrial Electronics Engineering (IIEE)**

A comprehensive, modern dashboard system for AI-powered health-focused vending machines combining both Admin and Customer interfaces in one professional application.

---

## ⚡ **QUICKEST START** 

### **👉 For Easy Copy-Paste Commands:** 
📖 **[SEE QUICK_RUN.md](QUICK_RUN.md)** - Copy one command to your terminal and you're done!

### **🌍 Permanent Live Deployment:**
📖 **[SEE DEPLOY_RENDER.md](DEPLOY_RENDER.md)** - Deploy with permanent URL + custom domain + Google indexing.

---

## ✨ Features

### 🔐 Role-Based Access
- **Admin Panel**: Full system management and analytics
- **Customer Portal**: Product browsing and health tracking

### 👨‍💼 Admin Features
- **Dashboard Overview**: Real-time sales trends and key metrics
- **Machine Management**: Monitor vending machines across locations
- **Inventory Control**: Track product stock and expiry dates
- **Sales Analytics**: Comprehensive revenue and sales reports
- **User Management**: View all users with complete details (name, email, contact, role, join date)
- **Admin Profile**: Complete profile information with department and join date
- **Supabase Cloud Integration**: Unified button to open and manage your Supabase cloud database
- **Logo Upload**: Click the IIEE logo to upload your custom organization logo

### 👤 Customer Features
- **Product Browsing**: Browse healthy vending items with filters
- **Health Tracker**: Monitor daily nutrition and wellness goals
- **My Orders**: Track purchase history and reorder items
- **Nutrition Guide**: Learn about healthy eating habits

### 🎨 Design Highlights
- **Professional Dark Theme**: Modern glassmorphic UI with smooth animations
- **Responsive Layout**: Works perfectly on desktop, tablet, and mobile
- **Left Sidebar Navigation**: Easy access to all features
- **Real-time Analytics**: Interactive charts and statistics
- **University Branding**: IIEE logo and professional styling

## 📁 Project Structure

```
Unified-Vending-Dashboard/
├── index.html          # Main dashboard HTML
├── styles.css          # Complete styling
├── app.js              # Dashboard functionality & interactions
├── run_server.py       # Python web server
├── start.bat           # Windows batch launcher
└── README.md           # This file
```

## 🚀 Quick Start

### Method 1: Using Batch File (Windows)
1. Double-click `start.bat`
2. Dashboard opens automatically at `http://localhost:8000`

### Method 2: Using Python Command
1. Open Command Prompt/PowerShell
2. Navigate to project folder:
   ```bash
   cd "c:\Users\Vishakha Ashok\Desktop\Unified-Vending-Dashboard"
   ```
3. Run server:
   ```bash
   python run_server.py
   ```
4. Open browser and go to `http://localhost:8000`

### Method 3: Using Terminal with Port 8000
```bash
python -m http.server 8000
```

## 🔐 Test Credentials

### Admin Login
- **Username**: admin
- **Password**: admin

### Customer Login
- **Username**: customer
- **Password**: customer

*Note: Credentials are for demonstration. Implement real authentication for production.*

## 🎯 Navigation Guide

### Left Sidebar Tabs

#### Home
- Welcome section with system overview
- Key statistics (Active Machines, Sales, Users, Healthy Items)
- Vending machine showcase
- Popular healthy items display
- University branding

#### Admin Section (when logged as Admin)
- **Overview**: Dashboard with charts and metrics
- **Machines**: Manage vending machine locations and status
- **Inventory**: Track products, quantities, and expiry dates
- **Sales Report**: View revenue and sales trends
- **Users**: Manage customer and staff accounts

#### Customer Section (when logged as Customer)
- **Browse Products**: Shop healthy vending items
- **Health Tracker**: Monitor nutrition and wellness
- **My Orders**: View order history
- **Nutrition Guide**: Educational health content

#### Settings
- Account preferences
- Notification settings
- Theme customization
- Password management

## 🌐 Localhost Access

After running the server, access the dashboard at:
```
http://localhost:8000
```

### Mobile Access (on same network)
Find your computer's IP address and access:
```
http://<YOUR_IP>:8000
```

## 📊 Dashboard Sections

### 1. Home Page
- **Hero Section**: Welcome banner with system description
- **Stats Grid**: Quick overview of key metrics
  - Active Machines: 24
  - Total Sales: ₨45.2K
  - Active Users: 1,240
  - Healthy Items: 450+
- **Machine Showcase**: Visual cards of vending machines
- **Food Items**: Popular healthy products with pricing

### 2. Admin Analytics
- **Sales Trend Chart**: Line graph showing daily/weekly sales
- **Machine Status**: Pie chart of machine states
- **Revenue Distribution**: Bar chart of revenue by period
- **Product Categories**: Breakdown of product types

### 3. Data Tables
- Machine Management: Status, temperature, stock levels
- Inventory: Products, quantities, expiry dates, prices
- Users: Accounts, roles, join dates
- Orders: Customer purchase history

### 4. Health & Nutrition
- Daily calorie tracking with progress bars
- Protein intake monitoring
- Water consumption goals
- Nutrition education cards

## 🎨 Color Scheme

| Element | Color | Hex |
|---------|-------|-----|
| Primary | Indigo | #6366f1 |
| Secondary | Cyan | #22d3ee |
| Success | Green | #43e97b |
| Warning | Orange | #f5a623 |
| Danger | Red | #f5576c |
| Background | Dark Blue | #0f172a |
| Text Main | Light Gray | #f8fafc |
| Text Muted | Gray | #94a3b8 |

## 📱 Responsive Breakpoints

- **Desktop**: Full layout with all features visible
- **Tablet** (< 1024px): Optimized column layout
- **Mobile** (< 768px): Hamburger menu, stacked layout
- **Small Mobile** (< 480px): Full-width content

## 🔄 Integration with Backend

To connect to actual backend services:

1. **Admin Dashboard Server**:
   ```
   c:\Users\Vishakha Ashok\Desktop\admin dashboard\vending-machine-fast\run_server.py
   ```

2. **Customer Dashboard Server**:
   ```
   c:\Users\Vishakha Ashok\.gemini\antigravity\scratch\vending-machine-fast\server_run.py
   ```

3. **Integration Method**: Update `app.js` with API endpoints to connect to these servers.

## 🛠️ Customization

### Change Port Number
Edit `run_server.py`:
```python
PORT = 8000  # Change this to your preferred port
```

### Add University Logo
Replace the IIEE logo in `index.html` with your actual logo from:
```
c:\Users\Vishakha Ashok\Desktop\pix\
```

### Update Branding
- Modify university name in `index.html`
- Update color scheme in `styles.css` `:root` variables
- Add custom fonts in CSS

## 📝 Features Implemented

- ✅ Professional responsive design
- ✅ Dual role-based interface (Admin/Customer)
- ✅ Interactive navigation sidebar
- ✅ Chart.js integration for analytics
- ✅ Product management system
- ✅ Health tracking dashboard
- ✅ Order management system
- ✅ Nutrition guide section
- ✅ Mobile-friendly layout
- ✅ Glass morphism UI design
- ✅ Real-time statistics
- ✅ Settings panel
- ✅ Multiple data tables
- ✅ Progress tracking indicators

## 🔐 Security Notes

**For Development Only**: The current implementation uses simple authentication. For production:
- Implement proper user authentication
- Use secure password hashing
- Add backend validation
- Implement HTTPS/SSL
- Add CSRF protection
- Implement proper authorization

## 🐛 Troubleshooting

### Port Already in Use
```
Error: [Errno 48] Address already in use
```
**Solution**: 
- Stop other processes using port 8000
- Or change PORT number in `run_server.py`

### Python Not Found
```
'python' is not recognized as an internal or external command
```
**Solution**:
- Install Python 3 from python.org
- Add Python to system PATH
- Use `python3 run_server.py` if using Linux/Mac

### Localhost Won't Connect
**Solution**:
- Check if server is running
- Verify port number
- Try `http://127.0.0.1:8000`
- Check firewall settings

## 📚 Browser Compatibility

- ✅ Chrome/Chromium 80+
- ✅ Firefox 75+
- ✅ Safari 13+
- ✅ Edge 80+
- ✅ Mobile browsers

## 📞 Support & Contact

**Institute of Industrial Electronics Engineering**
- Dashboard developed for smart vending system
- For technical support, contact IT department

## 📄 License

Professional Dashboard System - IIEE

---

**Last Updated**: January 2026
**Version**: 1.0 (Unified Edition)
