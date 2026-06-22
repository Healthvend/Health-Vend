# 📸 DASHBOARD VISUAL GUIDE & SCREENSHOTS DESCRIPTION

## 🏠 Home Page Layout

```
┌─────────────────────────────────────────────────────────┐
│  Logo  User Admin▼         WELCOME TO AI SMART VENDING  │
├──────────┬──────────────────────────────────────────────┤
│ HOME     │                                              │
│ ADMIN▼   │  Hero Section with University Branding      │
│ • Overv  │                                              │
│ • Machi  │     ┌─────────┬─────────┬─────────┬──────┐  │
│ • Inven  │     │ Machines│  Sales  │  Users  │Health│  │
│ • Sales  │     │   24    │ ₨45.2K  │ 1,240   │ 450+ │  │
│ • Users  │     └─────────┴─────────┴─────────┴──────┘  │
│          │                                              │
│ CUSTOMER▼│     Vending Machines                        │
│ • Browse │     ┌──────────┐ ┌──────────┐ ┌──────────┐ │
│ • Health │     │ Machine  │ │ Premium  │ │ Specialty│ │
│ • Orders │     │ v1       │ │ Vending  │ │ Vending  │ │
│ • Nutri  │     └──────────┘ └──────────┘ └──────────┘ │
│          │                                              │
│ Settings │     Popular Healthy Items                   │
│ Logout   │     ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐    │
│          │     │Apple │ │Salad │ │Cookie│ │Coffee│    │
│          │     └──────┘ └──────┘ └──────┘ └──────┘    │
│          │     ┌──────┐ ┌──────┐                       │
│          │     │Bread │ │Protein│                      │
│          │     └──────┘ └──────┘                       │
└──────────┴──────────────────────────────────────────────┘
```

## 👨‍💼 Admin Dashboard

### Admin Overview
```
┌────────────────────────────────────────────────────────┐
│                    Admin Overview                      │
├────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐                   │
│  │ Sales Trend  │  │ Machine      │                   │
│  │              │  │ Status       │                   │
│  │ 📈 Line Chart│  │ 🔵 Doughnut  │                   │
│  └──────────────┘  └──────────────┘                   │
│  ┌──────────────┐  ┌──────────────┐                   │
│  │ Revenue      │  │ Categories   │                   │
│  │ Distribution │  │              │                   │
│  │ 📊 Bar Chart │  │🥧 Pie Chart  │                   │
│  └──────────────┘  └──────────────┘                   │
└────────────────────────────────────────────────────────┘
```

### Machine Management
```
┌────────────────────────────────────────────────────────┐
│ Machine Management              [+ Add Machine]       │
├────────────────────────────────────────────────────────┤
│ Machine ID │ Location      │ Status │ Temp │ Stock    │
├────────────┼───────────────┼────────┼──────┼──────────┤
│ MACH-001   │ Ground Floor  │ ✅Act  │ 4°C  │ 85% ████ │
│ MACH-002   │ 2nd Floor     │ ✅Act  │ 5°C  │ 65% ██   │
│ MACH-003   │ 3rd Floor     │ ⚙️Maint │ N/A  │ 0%      │
└────────────┴───────────────┴────────┴──────┴──────────┘
```

### Inventory Management
```
┌────────────────────────────────────────────────────────┐
│ Inventory Management            [+ Add Product]       │
├────────────────────────────────────────────────────────┤
│ Product      │ Category  │ Qty │ Price   │ Expiry     │
├──────────────┼───────────┼─────┼─────────┼────────────┤
│ Apple-Org    │ Fruits    │ 150 │ ₨120    │ 2026-01-20 │
│ Mixed Nuts   │ Snacks    │ 45  │ ₨250    │ ⚠️ Low Stk │
│ Veg Salad    │ Vegetable │ 0   │ ₨200    │ ❌ Out     │
└──────────────┴───────────┴─────┴─────────┴────────────┘
```

## 👤 Customer Dashboard

### Browse Products
```
┌────────────────────────────────────────────────────────┐
│ Browse Products  [Search...] [All Categories ▼]       │
├────────────────────────────────────────────────────────┤
│  ┌──────────┐  ┌──────────┐  ┌──────────┐            │
│  │   🍎     │  │   🥬     │  │   🍪     │            │
│  │  Fresh   │  │  Mixed   │  │ Protein  │            │
│  │  Apples  │  │  Salad   │  │ Cookies  │            │
│  │ ₨120     │  │ ₨200     │  │ ₨150     │            │
│  │[Add Cart]│  │[Add Cart]│  │[Add Cart]│            │
│  └──────────┘  └──────────┘  └──────────┘            │
│  ┌──────────┐  ┌──────────┐                          │
│  │   ☕     │  │   🌿     │                          │
│  │ Green    │  │ Nutrition│                          │
│  │  Tea     │  │  Guide   │                          │
│  │ ₨100     │  │ ₨150     │                          │
│  │[Add Cart]│  │[Add Cart]│                          │
│  └──────────┘  └──────────┘                          │
└────────────────────────────────────────────────────────┘
```

### Health Tracker
```
┌────────────────────────────────────────────────────────┐
│                    Health Tracker                      │
├────────────────────────────────────────────────────────┤
│ Daily Calories          Protein Intake                 │
│ 1,850 / 2,000 kcal      65g / 75g                      │
│ ████████████░░░░        ███████░░░░░░                 │
│                                                         │
│ Water Intake            Vegetables                     │
│ 6L / 8L                 4 servings                     │
│ ███████░░░░░            ████░░░░░░                     │
└────────────────────────────────────────────────────────┘
```

## 🎨 Color Scheme Reference

```
Primary Color (Indigo)
#6366f1
█ █ █ █ █
Used for: Buttons, Links, Primary Actions

Secondary Color (Cyan)
#22d3ee
█ █ █ █ █
Used for: Accents, Highlights

Success (Green)
#43e97b
█ █ █ █ █
Used for: Active Status, Positive

Warning (Orange)
#f5a623
█ █ █ █ █
Used for: Warnings, Alerts

Danger (Red)
#f5576c
█ █ █ █ █
Used for: Errors, Errors Status

Background (Dark Blue)
#0f172a
█ █ █ █ █
Main Background Color
```

## 📱 Responsive Breakpoints

```
Desktop (1024px+)
┌─────────┬──────────────────────────────────┐
│ Sidebar │  Full Content Area               │
│ 280px   │                                  │
└─────────┴──────────────────────────────────┘

Tablet (768px - 1023px)
┌─────┬────────────────────────────┐
│ Sid │  Content (2 columns)       │
│ eba │                            │
│ r   │                            │
└─────┴────────────────────────────┘

Mobile (480px - 767px)
┌──┬─────────────────────────────┐
│☰ │ Content (Full width)        │
└──┴─────────────────────────────┘
   [Sidebar slides from left]

Small Mobile (<480px)
┌──┐
│☰ │ Content
└──┴─────────────────────┐
[Single column, no sidebar]
```

## 🎯 Navigation Flow

```
                    ┌─────────────┐
                    │   LOGIN     │
                    └─────────────┘
                          │
                    ┌─────┴─────┐
                    │           │
              ┌─────▼─────┐ ┌───▼────────┐
              │   ADMIN   │ │ CUSTOMER   │
              └─────┬─────┘ └───┬────────┘
                    │           │
    ┌───────┬───────┼───────┬───┼────────┬────────┐
    │       │       │       │   │        │        │
    ▼       ▼       ▼       ▼   ▼        ▼        ▼
  HOME  Overview Machines Inv Sales Users Browse Health
                                         Orders Nutri
```

## 🔐 Login Screen Layout

```
┌──────────────────────────────────────────┐
│                                          │
│          🏫 IIEE LOGO                    │
│   AI SMART VENDING SYSTEM                │
│   Institute of Industrial Electronics    │
│                                          │
│      ○ Admin Login  ○ Customer Login    │
│                                          │
│      Username/Email                      │
│      [____________________________]      │
│                                          │
│      Password                            │
│      [____________________________]  👁️  │
│                                          │
│           [    LOGIN    ]               │
│                                          │
│      [Show Test Credentials]            │
│                                          │
└──────────────────────────────────────────┘
```

## 📊 Data Table Structure

```
┌──────────────┬──────────────┬──────────┬──────────┐
│ Column 1     │ Column 2     │ Column 3 │ Column 4 │
├──────────────┼──────────────┼──────────┼──────────┤
│ Data         │ Data         │ Status   │ Action   │
│              │              │ ✅ Active│ [Edit]   │
├──────────────┼──────────────┼──────────┼──────────┤
│ Data         │ Data         │ ⚠️ Warn │ [Edit]   │
│              │              │          │          │
├──────────────┼──────────────┼──────────┼──────────┤
│ Data         │ Data         │ ❌ Inact │ [Edit]   │
│              │              │          │          │
└──────────────┴──────────────┴──────────┴──────────┘
```

## 💾 File Size Breakdown

```
index.html      40.6 KB  ████████████████████░░ HTML
styles.css      27.0 KB  ██████████████░░░░░░░░░ CSS
app.js          11.0 KB  ██████░░░░░░░░░░░░░░░░░ JS
run_server.py    2.5 KB  █░░░░░░░░░░░░░░░░░░░░░░ Python
README.md        8.2 KB  █████░░░░░░░░░░░░░░░░░░ Docs
QUICK_START.md   8.0 KB  █████░░░░░░░░░░░░░░░░░░ Docs
CONFIGURATION.md 7.1 KB  ████░░░░░░░░░░░░░░░░░░░ Docs

Total: ~104 KB (Very lightweight!)
```

## 🎨 UI Component Examples

### Button Styles
```
[   Primary Button   ]  Blue with hover effect
[  Secondary Button  ]  Cyan with hover effect
[    Small Button    ]  Compact version
[  Disabled Button   ]  Grayed out (inactive)
```

### Card Styles
```
┌──────────────────┐
│  Stat Card       │
│  ┌────────────┐  │
│  │ Icon 🎯    │  │
│  └────────────┘  │
│  Title           │
│  Value 123       │
│  Trend ↑ 12%     │
└──────────────────┘
```

### Status Badges
```
✅ Active    (Green background)
⚙️ Maintenance (Orange background)
❌ Offline   (Red background)
⏳ Pending    (Gray background)
```

## 🎬 Animation Effects

```
1. Fade In        Content fades in smoothly (0.3s)
2. Slide Up       Login card slides from bottom
3. Hover Lift     Cards lift up on mouse hover
4. Chart Draw     Charts animate on load
5. Progress Fill  Progress bars animate filling
6. Pulse          Icons pulse on hover
7. Rotate         Loading spinner rotation
```

## 🔔 Notification Examples

```
✅ Success Message (Green)
   Account updated successfully

⚠️  Warning Message (Orange)
   Low stock alert - 5 items remaining

❌ Error Message (Red)
   Failed to update record

ℹ️  Info Message (Blue)
   New machine added to system
```

---

## 📐 Layout Grid System

```
Desktop Layout (280px sidebar + content)
┌────────────────────────────────────────┐
│ Header (60px)                          │
├────────────────────────────────────────┤
│ Side │ Content Grid (Responsive)      │
│ bar  │ ┌─────────┐ ┌─────────┐       │
│ 280  │ │  Card   │ │  Card   │       │
│ px   │ └─────────┘ └─────────┘       │
│      │ ┌─────────┐ ┌─────────┐       │
│      │ │  Chart  │ │  Chart  │       │
│      │ └─────────┘ └─────────┘       │
└─────┴────────────────────────────────┘

Mobile Layout (Full width)
┌──┐
│☰ │ Mobile Menu
├──┤
│  │ Header (40px)
├──┤
│  │ Content (Full Width)
│  │ ┌─────────────┐
│  │ │   Card      │
│  │ └─────────────┘
│  │ ┌─────────────┐
│  │ │   Card      │
│  │ └─────────────┘
└──┘
```

---

*Visual Guide - Dashboard Layout & Design Reference*  
*Version 1.0 - January 2026*
