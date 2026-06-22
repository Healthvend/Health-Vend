# 🚀 QUICK START GUIDE - AI Smart Vending Dashboard

## Installation & Setup

### Step 1: Locate Your Dashboard
Your unified dashboard is located at:
```
c:\Users\Vishakha Ashok\Desktop\Unified-Vending-Dashboard
```

### Step 2: Start the Server

#### Option A: Double-Click (Easiest)
1. Open folder: `c:\Users\Vishakha Ashok\Desktop\Unified-Vending-Dashboard`
2. Double-click on **`start.bat`** file
3. Server will start automatically ✓

#### Option B: Command Line
1. Open Command Prompt (Windows key + R, type `cmd`)
2. Type:
   ```bash
   cd c:\Users\Vishakha Ashok\Desktop\Unified-Vending-Dashboard
   python run_server.py
   ```
3. Press Enter

### Step 3: Open Dashboard
- **Automatic**: Browser opens automatically
- **Manual**: Go to `http://localhost:8000` in your browser

---

## 📊 Login Information

### Admin Account
```
Username: admin
Password: admin
```
**Access**: Full system management, analytics, inventory, users

### Customer Account
```
Username: customer
Password: customer
```
**Access**: Browse products, health tracking, orders, nutrition guide

---

## 🎯 Dashboard Features

### 🏠 HOME PAGE
- System overview with statistics
- Vending machine showcase
- Popular healthy items display
- University branding with IIEE logo

### 👨‍💼 ADMIN PANEL

#### Dashboard Overview
- Real-time charts and analytics
- Sales trends
- Machine status monitoring
- Revenue distribution
- Product categories breakdown

#### Machine Management
- View all vending machines
- Check machine status (Active/Maintenance/Offline)
- Monitor temperature settings
- Track stock levels

#### Inventory Control
- Product listing with quantities
- Expiry date tracking
- Price management
- Stock status alerts

#### Sales Reports
- Revenue analytics
- Order statistics
- Conversion rates
- Period comparisons

#### User Management
- Customer accounts
- Staff management
- Role assignments
- Activity tracking

### 👤 CUSTOMER PORTAL

#### Browse Products
- Filter by category (Fruits, Vegetables, Snacks, Beverages)
- Search products
- View prices and descriptions
- Add items to cart

#### Health Tracker
- Daily calorie tracking
- Protein intake monitoring
- Water consumption goals
- Vegetable servings tracking

#### My Orders
- Purchase history
- Order details
- Reorder functionality
- Order status tracking

#### Nutrition Guide
- Fruits & Berries information
- Vegetables benefits
- Protein sources
- Hydration guide

---

## 🎨 User Interface Guide

### Left Sidebar
- Click any tab to navigate
- Shows different options for Admin vs Customer
- Settings and Logout buttons at bottom

### Top Header
- Page title display
- Current user greeting
- User profile menu

### Mobile View
- Hamburger menu (☰) opens sidebar
- Touch-friendly buttons
- Responsive layout

---

## 🌟 Key Features

✅ **Professional Design**
- Dark theme with glass morphism
- Smooth animations
- Responsive on all devices

✅ **Real-Time Analytics**
- Interactive charts (Chart.js)
- Live statistics
- Performance metrics

✅ **Dual Role System**
- Admin features
- Customer features
- Easy role switching

✅ **Intuitive Navigation**
- Organized sidebar menu
- Clear page titles
- Breadcrumb-style page tracking

✅ **Health-Focused**
- Nutrition tracking
- Health education
- Wellness monitoring

---

## 🔧 Customization

### Add Your Images
Place your images in: `c:\Users\Vishakha Ashok\Desktop\pix\`

Current images:
- University logo
- Vending machine pictures
- Food item images

### Change University Name
Edit `index.html` and search for "Institute of Industrial Electronics Engineering"

### Update Colors
Edit `styles.css` `:root` section:
```css
:root {
    --primary: #6366f1;      /* Main color */
    --secondary: #22d3ee;    /* Accent color */
    /* ... more colors ... */
}
```

---

## ⚡ Tips & Tricks

### Keyboard Shortcuts
- Tab: Navigate between fields
- Enter: Submit forms
- Ctrl+Shift+R: Hard refresh (clear cache)

### Browser Tips
- Use Chrome for best performance
- Open DevTools: F12
- Responsive Design: Ctrl+Shift+M

### Server Tips
- Server runs on port 8000
- Auto-opens in default browser
- Press Ctrl+C to stop server

---

## 🐛 Common Issues

### Issue: "Port Already in Use"
**Solution**: 
- Stop other programs using port 8000
- Or edit port in `run_server.py` (change `PORT = 8000`)

### Issue: "Python Not Found"
**Solution**:
- Install Python 3 from python.org
- Make sure "Add Python to PATH" is checked

### Issue: Page Not Loading
**Solution**:
- Refresh browser (Ctrl+R)
- Hard refresh (Ctrl+Shift+R)
- Check if server is running

### Issue: Mobile Not Connecting
**Solution**:
- Find your computer IP: `ipconfig` in Command Prompt
- Use `http://<YOUR_IP>:8000` on phone

---

## 📁 File Structure Explained

```
Unified-Vending-Dashboard/
│
├── index.html           # Main page (HTML structure)
├── styles.css           # Design & styling
├── app.js               # Functionality & interactions
├── run_server.py        # Python web server
├── start.bat            # Windows launcher
└── README.md            # Full documentation
```

### What Each File Does

**index.html**
- Contains all HTML elements
- Page structure and layout
- Form inputs and buttons

**styles.css**
- All visual styling
- Colors, fonts, layouts
- Responsive design rules
- Animation effects

**app.js**
- Dashboard functionality
- Login system
- Page navigation
- Chart creation
- User interactions

**run_server.py**
- Starts web server
- Serves files to browser
- Runs on localhost:8000

**start.bat**
- Windows batch file
- Double-click to start
- Easier than command line

---

## 🌐 Access Methods

### Local Access
```
http://localhost:8000
```

### Same Network (from another computer)
1. Find your IP: Open Command Prompt, type `ipconfig`
2. Look for IPv4 Address (e.g., 192.168.1.100)
3. Use: `http://192.168.1.100:8000`

### From Mobile Phone (on same WiFi)
- Connect phone to same WiFi
- Use computer's IP address as shown above

---

## 📞 Getting Help

### Check Documentation
- Read full README.md for detailed info
- Check comments in app.js code

### Browser Console
- Press F12
- Go to Console tab
- Look for error messages

### Common Fixes
1. Restart server
2. Clear browser cache
3. Try different browser
4. Check internet connection

---

## 🎓 Learning Resources

### Dashboard Components

**Login System**
- Role-based authentication
- Password verification
- Session management

**Navigation**
- Sidebar menu
- Page routing
- Active state indicators

**Charts**
- Sales trends
- Machine status
- Revenue distribution
- Category breakdown

**Tables**
- Data display
- Status indicators
- Progress bars

**Forms**
- Input validation
- Settings management
- User profiles

---

## ✅ Next Steps

1. ✅ **Start Server**: Run `start.bat` or `python run_server.py`
2. ✅ **Login**: Use admin or customer credentials
3. ✅ **Explore**: Navigate through all pages
4. ✅ **Customize**: Update branding and images
5. ✅ **Test**: Try all features and functionality
6. ✅ **Integrate**: Connect with backend servers

---

## 📊 System Requirements

- Windows 10 or later
- Python 3.6+
- Any modern web browser
- 10 MB disk space
- Basic internet connection (for initial setup)

---

## 🎉 Congratulations!

Your professional AI Smart Vending Dashboard is ready to use!

For questions or support:
- Check README.md for detailed documentation
- Review comments in code files
- Test both admin and customer roles

**Happy Vending! 🚀**

---

*Last Updated: January 2026*
*Version: 1.0 - Unified Edition*
