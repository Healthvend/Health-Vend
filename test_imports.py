#!/usr/bin/env python3
"""Quick start test for dashboard"""
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)))

# Test imports
try:
    from api_handler import APIHandler
    print("✅ api_handler imported successfully")
except Exception as e:
    print(f"❌ Error importing api_handler: {e}")
    import traceback
    traceback.print_exc()

# Check files
import os
files = ['dashboard.html', 'api_handler.py', 'run_server.py']
for f in files:
    if os.path.exists(f):
        print(f"✅ {f} exists")
    else:
        print(f"❌ {f} NOT FOUND")

print("\n✅ Quick test complete!")
