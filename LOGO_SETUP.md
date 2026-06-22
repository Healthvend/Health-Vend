╔════════════════════════════════════════════════════════════════════════════════╗
║                    LOGO SETUP - IIEE PCSIR BRANDING                              ║
╚════════════════════════════════════════════════════════════════════════════════╝

Your university logo has been provided: iiee-pcsir-logo.png

🎯 WHAT TO DO NOW
════════════════════════════════════════════════════════════════════════════════

1. Copy your logo file to the project folder:
   
   BEFORE: Your Downloads / Desktop
   ↓↓↓
   AFTER:  Unified-Vending-Dashboard/assets/img/iiee-pcsir-logo.png

   Windows Command (PowerShell):
   mkdir assets\img
   cp iiee-pcsir-logo.png assets\img\

   macOS/Linux Command:
   mkdir -p assets/img
   cp iiee-pcsir-logo.png assets/img/


════════════════════════════════════════════════════════════════════════════════

📁 FOLDER STRUCTURE
════════════════════════════════════════════════════════════════════════════════

Unified-Vending-Dashboard/
├── assets/
│   └── img/
│       └── iiee-pcsir-logo.png  ← PUT YOUR LOGO HERE
│
├── index.html
├── run_server.py
└── ... other files


════════════════════════════════════════════════════════════════════════════════

🖼️  LOGO REQUIREMENTS
════════════════════════════════════════════════════════════════════════════════

Supported Formats:
  ✓ PNG (recommended - supports transparency)
  ✓ JPG
  ✓ SVG
  ✓ GIF

Recommended Specifications:
  • Dimensions: 200x200px (square)
  • File Size: < 500KB
  • Background: Transparent (PNG)
  • Format: PNG with RGBA color space

Current Display Sizes:
  • Header: 50x50px (automatically scaled)
  • Mobile: 40x40px (responsive)
  • Full Size: 200x200px


════════════════════════════════════════════════════════════════════════════════

🎨 WHERE YOUR LOGO WILL APPEAR
════════════════════════════════════════════════════════════════════════════════

1. Navigation Header
   ┌──────────────────────────────────────────────────────┐
   │ [LOGO] Vending Dashboard        Dashboard Products   │
   │        IIEE PCSIR               Inventory Settings   │
   └──────────────────────────────────────────────────────┘
   
   Location: Top-left of every page
   Size: 50x50px circular

2. Browser Tab
   [LOGO] Vending Dashboard - IIEE PCSIR

3. Footer (Future Expansion)
   Various locations across dashboard


════════════════════════════════════════════════════════════════════════════════

🔧 CONFIGURATION FILES
════════════════════════════════════════════════════════════════════════════════

The logo path is configured in these files:

1. config.json
   {
     "app": {
       "logo": "assets/img/iiee-pcsir-logo.png"
     }
   }

2. index.html (Direct reference)
   <img src="assets/img/iiee-pcsir-logo.png" 
        alt="IIEE PCSIR Logo"
        class="navbar-logo">

3. components/header.html (Reusable component)
   <img src="assets/img/iiee-pcsir-logo.png"
        alt="IIEE PCSIR Logo"
        class="navbar-logo">


════════════════════════════════════════════════════════════════════════════════

✅ VERIFICATION CHECKLIST
════════════════════════════════════════════════════════════════════════════════

After placing your logo:

1. File Exists
   [ ] File: assets/img/iiee-pcsir-logo.png exists
   [ ] File size is reasonable (< 500KB)
   [ ] File format is PNG/JPG/SVG

2. Permissions
   [ ] File is readable (chmod 644 on macOS/Linux)
   [ ] File is not hidden or system-protected

3. Server Running
   [ ] Run: python run_server.py
   [ ] Check: http://localhost:8000 opens

4. Visual Check
   [ ] Open browser F12 Developer Tools
   [ ] Check Console tab for errors
   [ ] Check Network tab - logo loads (200 OK)
   [ ] Logo appears in header (top-left corner)
   [ ] Logo looks clear and not distorted

5. Responsive Check
   [ ] Resize browser window (make it narrow)
   [ ] Logo still visible on mobile size
   [ ] Logo remains circular and centered


════════════════════════════════════════════════════════════════════════════════

🐛 TROUBLESHOOTING
════════════════════════════════════════════════════════════════════════════════

Problem: Logo shows broken image icon (X)
Solution:
  1. Check file exists at exact path
  2. Force refresh browser: Ctrl+Shift+R
  3. Clear browser cache
  4. Check console for 404 errors

Problem: Logo is distorted or stretched
Solution:
  1. Ensure image is square (200x200px minimum)
  2. Update CSS if needed (aspect-ratio: 1)
  3. Use PNG with transparent background

Problem: Logo not visible on mobile
Solution:
  1. Test on actual mobile device
  2. Check responsive CSS in style.css
  3. Verify media queries are correct

Problem: Server won't start
Solution:
  1. Check port 8000 is free
  2. Verify Python is installed
  3. Run: pip install supabase python-dotenv


════════════════════════════════════════════════════════════════════════════════

💻 DEVELOPER CONSOLE CHECKS
════════════════════════════════════════════════════════════════════════════════

Press F12 to open Developer Tools, then:

1. Go to Console tab
   Should NOT show 404 errors for logo
   Should show: ✓ Vending Dashboard Initializing...

2. Go to Network tab
   Look for: iiee-pcsir-logo.png
   Status should be: 200 (not 404)
   Type should be: image/png

3. Go to Elements tab
   Search for: <img src="assets/img/iiee-pcsir-logo.png"
   Verify element exists and is visible


════════════════════════════════════════════════════════════════════════════════

📸 ALTERNATIVE: USE SUPABASE STORAGE
════════════════════════════════════════════════════════════════════════════════

For a cloud-based approach:

1. In Supabase Dashboard:
   Storage → Create Bucket → "assets"

2. Upload your logo to the bucket

3. Copy the public URL:
   https://your-project.supabase.co/storage/v1/object/public/assets/iiee-pcsir-logo.png

4. Update config.json:
   {
     "app": {
       "logo": "https://your-project.supabase.co/storage/v1/object/public/assets/iiee-pcsir-logo.png"
     }
   }


════════════════════════════════════════════════════════════════════════════════

🎯 QUICK START (3 STEPS)
════════════════════════════════════════════════════════════════════════════════

1. Create the folder:
   mkdir -p assets/img

2. Copy your logo:
   cp iiee-pcsir-logo.png assets/img/

3. Run and check:
   python run_server.py
   # Open http://localhost:8000
   # Your logo should appear in top-left!


════════════════════════════════════════════════════════════════════════════════

📱 LOGO IN DIFFERENT CONTEXTS
════════════════════════════════════════════════════════════════════════════════

Header (Desktop):     50x50px circular
Header (Mobile):      40x40px circular
Favicon:              16x16px or 32x32px
Print:                200x200px or larger

Your logo will automatically scale to fit each context.


════════════════════════════════════════════════════════════════════════════════

✨ CUSTOMIZATION NOTES
════════════════════════════════════════════════════════════════════════════════

If you want to customize how the logo appears:

Edit: css/style.css

```css
.navbar-logo {
  width: 50px;           ← Change size
  height: 50px;          ← Change size
  border-radius: 50%;    ← Make circular (0% = square)
  background: white;     ← Logo background color
  padding: 3px;          ← Space inside
  box-shadow: 0 2px 4px rgba(0,0,0,0.2);  ← Shadow effect
}
```


════════════════════════════════════════════════════════════════════════════════

🚀 YOU'RE READY!

1. Place logo in: assets/img/iiee-pcsir-logo.png
2. Run server: python run_server.py
3. Open browser: http://localhost:8000
4. See your IIEE PCSIR logo in the header!

════════════════════════════════════════════════════════════════════════════════
