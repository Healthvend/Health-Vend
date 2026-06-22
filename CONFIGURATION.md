# AI Smart Vending Dashboard - Configuration Guide

## Customization Options

### 1. University Information

**File**: `index.html`

Find and update:
```html
<!-- Current -->
<p>Institute of Industrial Electronics Engineering</p>

<!-- Change to your university -->
<p>Your University Name</p>
```

### 2. Color Scheme

**File**: `styles.css`

Modify the `:root` variables (lines 8-20):

```css
:root {
    --primary: #6366f1;           /* Main color - buttons, links */
    --primary-hover: #4f46e5;     /* Hover state */
    --secondary: #22d3ee;         /* Accent color - highlights */
    --success: #43e97b;           /* Green - success states */
    --warning: #f5a623;           /* Orange - warnings */
    --danger: #f5576c;            /* Red - errors/alerts */
    --bg-dark: #0f172a;           /* Main background */
    --bg-darker: #020617;         /* Darker background */
    --card-bg: rgba(30, 41, 59, 0.7);
    --text-main: #f8fafc;         /* Main text */
    --text-muted: #94a3b8;        /* Muted text */
}
```

**Example Custom Colors**:
```css
/* Teal & Purple Theme */
--primary: #0d9488;
--secondary: #8b5cf6;

/* Green & Blue Theme */
--primary: #059669;
--secondary: #0ea5e9;

/* Orange & Red Theme */
--primary: #ea580c;
--secondary: #dc2626;
```

### 3. Port Number

**File**: `run_server.py`

Change line 9:
```python
# Default
PORT = 8000

# Change to any available port
PORT = 8080
PORT = 3000
PORT = 5000
```

### 4. Dashboard Logo

Current location for images:
```
c:\Users\Vishakha Ashok\Desktop\pix\
```

**Available images**:
- green-healthcare-logo-design-.jpg (University logo)
- images.png (General images)

To use custom logo:
1. Place your logo in the `pix` folder
2. Update `index.html` line with img tag
3. Replace the data URI with file path

### 5. Products & Items

**Location**: `index.html` (Foods Section - lines 250-300)

Add new food items:
```html
<div class="food-card">
    <div class="food-image">
        <i class="fas fa-icon-name"></i>
    </div>
    <h4>Product Name</h4>
    <p>Description</p>
    <span class="food-price">₨Price</span>
</div>
```

Available icons: https://fontawesome.com/icons

### 6. Machine Data

**File**: `app.js` (lines 400-450)

Add machines to table:
```javascript
// Add to data table in app.js
{
    id: "MACH-004",
    location: "Floor - Area",
    status: "Active",
    temp: "4°C",
    stock: 90
}
```

### 7. Navigation Menu Items

**File**: `index.html` (lines 150-200)

Add new nav items:
```html
<button class="nav-item" data-page="new-page" onclick="showPage('new-page')">
    <i class="fas fa-icon"></i>
    <span>New Menu Item</span>
</button>
```

### 8. Admin vs Customer Features

**File**: `index.html` (lines 180-195)

Toggle sections by role:
```html
<!-- Admin Only -->
<div id="adminSection" class="nav-section visible">
    <!-- Admin menu items -->
</div>

<!-- Customer Only -->
<div id="customerSection" class="nav-section hidden">
    <!-- Customer menu items -->
</div>
```

### 9. Modify Statistics

**File**: `index.html` (lines 210-260)

Update stat cards:
```html
<div class="stat-card">
    <div class="stat-icon">
        <i class="fas fa-icon"></i>
    </div>
    <h3>Active Machines</h3>
    <p class="stat-value">24</p>
    <span class="stat-change">↑ 5 this month</span>
</div>
```

### 10. Add New Pages

**Step 1**: Add HTML in `index.html`
```html
<div id="new-page" class="page">
    <h2>New Page Title</h2>
    <!-- Your content -->
</div>
```

**Step 2**: Add to navigation
```html
<button class="nav-item" data-page="new-page" onclick="showPage('new-page')">
    <i class="fas fa-icon"></i>
    <span>New Page</span>
</button>
```

**Step 3**: Update title mapping in `app.js`
```javascript
const titleMap = {
    'new-page': 'Your Page Title'
};
```

---

## Theme Examples

### Professional Dark
```css
--primary: #1e40af;
--secondary: #0369a1;
--bg-dark: #0f172a;
```

### Modern Vibrant
```css
--primary: #6366f1;
--secondary: #22d3ee;
--success: #43e97b;
```

### Healthcare Green
```css
--primary: #059669;
--secondary: #10b981;
--success: #34d399;
```

### Corporate Blue
```css
--primary: #0ea5e9;
--secondary: #06b6d4;
--warning: #f59e0b;
```

---

## Responsive Breakpoints

Current breakpoints in `styles.css`:
- **Desktop**: 1024px+
- **Tablet**: 768px - 1023px
- **Mobile**: 480px - 767px
- **Small Mobile**: < 480px

Adjust if needed:
```css
@media (max-width: 768px) {
    /* Tablet rules */
}

@media (max-width: 480px) {
    /* Mobile rules */
}
```

---

## Database Integration

To connect with backend servers:

**Admin Server** (currently at):
```
c:\Users\Vishakha Ashok\Desktop\admin dashboard\vending-machine-fast\run_server.py
```

**Customer Server** (currently at):
```
c:\Users\Vishakha Ashok\.gemini\antigravity\scratch\vending-machine-fast\server_run.py
```

**Integration in app.js**:
```javascript
// Add API calls
fetch('http://localhost:5000/api/machines')
    .then(response => response.json())
    .then(data => {
        // Update dashboard with data
        updateMachinesList(data);
    });
```

---

## Performance Tips

1. **Minimize CSS/JS**: Remove unused code
2. **Optimize Images**: Use compressed images
3. **Cache Busting**: Add version numbers to files
4. **Lazy Loading**: Load content on demand
5. **Minify Code**: Reduce file sizes

---

## Security Improvements

For production deployment:

1. **Implement Authentication**:
   - Use JWT tokens
   - Hash passwords with bcrypt
   - Add refresh tokens

2. **HTTPS/SSL**:
   - Get SSL certificate
   - Enable HTTPS only

3. **Input Validation**:
   - Validate all forms
   - Sanitize user input
   - Use CSRF tokens

4. **Rate Limiting**:
   - Prevent brute force
   - Limit API requests
   - DDoS protection

5. **Data Protection**:
   - Encrypt sensitive data
   - Use secure headers
   - Implement CORS properly

---

## Testing Checklist

- [ ] Test login functionality
- [ ] Test admin features
- [ ] Test customer features
- [ ] Test on mobile devices
- [ ] Test all navigation links
- [ ] Verify all charts display
- [ ] Test form submissions
- [ ] Check responsive design
- [ ] Test dark theme
- [ ] Verify all animations work

---

## Backup & Version Control

### Create Backup
```bash
xcopy "c:\Users\Vishakha Ashok\Desktop\Unified-Vending-Dashboard" "C:\Backup\Vending-Dashboard-v1" /E /I
```

### Git Version Control
```bash
cd "c:\Users\Vishakha Ashok\Desktop\Unified-Vending-Dashboard"
git init
git add .
git commit -m "Initial commit"
```

---

## Support & Resources

- **Chart.js**: https://www.chartjs.org/
- **Font Awesome Icons**: https://fontawesome.com/
- **Google Fonts**: https://fonts.google.com/
- **CSS Reference**: https://developer.mozilla.org/en-US/docs/Web/CSS

---

*Configuration Guide - v1.0*
*Last Updated: January 2026*
