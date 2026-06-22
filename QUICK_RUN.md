# 🚀 Quick Run - Easy Save & Run

## Windows PowerShell (Recommended)

**Copy and paste ONE of these commands in PowerShell:**

### Option 1: Using Python Server (Automatic)
```powershell
cd $HOME\Desktop\Unified-Vending-Dashboard; python server.py
```

### Option 2: Using Batch File
```powershell
cd $HOME\Desktop\Unified-Vending-Dashboard; .\start.bat
```

### Option 3: Direct Command
```powershell
python "$HOME\Desktop\Unified-Vending-Dashboard\server.py"
```

---

## Windows Command Prompt (CMD)

**Copy and paste ONE of these commands:**

### Option 1: Using Python Server
```cmd
cd %USERPROFILE%\Desktop\Unified-Vending-Dashboard && python server.py
```

### Option 2: Using Batch File
```cmd
cd %USERPROFILE%\Desktop\Unified-Vending-Dashboard && start.bat
```

---

## Linux / macOS (Terminal)

**Copy and paste this command:**

```bash
cd ~/Desktop/Unified-Vending-Dashboard && python3 server.py
```

---

## What Happens After Running?

✅ **Server starts automatically**
- Look for: `Server running at http://localhost:8000`

✅ **Browser opens automatically**
- Dashboard will open at: `http://localhost:8000`

✅ **Demo Credentials (Ready to use)**
```
Admin Login:    admin@iiee.edu / password: admin
Customer Login: (any email) / password: 12345
```

---

## If Browser Doesn't Open Automatically

📌 **Manually open:** `http://localhost:8000` in your browser

---

## To Stop the Server

Press `Ctrl+C` in the terminal

---

## Troubleshooting

### Python not found?
- Install Python from: https://python.org
- Restart terminal after installation

### Port 8000 already in use?
- Run with different port: `python server.py --port 9000`
- Then open: `http://localhost:9000`

### Permission denied?
- Try with: `python` instead of `python3`

---

## Features Ready to Use

✨ **Logo Upload**: Click the IIEE logo in sidebar to upload your custom logo

✨ **Supabase Cloud**: "Live Data" button connects to your Supabase project with one unified cloud button

✨ **Admin Users**: View all users with complete details (names, emails, phone numbers)

✨ **Admin Profile**: Check admin profile with full information in settings

**Enjoy! 🎉**
