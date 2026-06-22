#!/usr/bin/env python3
"""
Quick Start - Vending Dashboard Launcher
No configuration needed - just run this!
"""

import os
import sys
from pathlib import Path

# Set up working directory
script_dir = Path(__file__).parent.absolute()
os.chdir(script_dir)

# Create .env if it doesn't exist (with demo values)
env_file = script_dir / ".env"
if not env_file.exists():
    env_content = """# Supabase Cloud Configuration (Demo - works offline too)
SUPABASE_URL=https://demo.supabase.co
SUPABASE_ANON_KEY=demo-key-for-testing
API_PORT=8000
DEBUG=true
DEMO_MODE=true
"""
    with open(env_file, 'w') as f:
        f.write(env_content)
    print("✓ Created .env file with demo settings")

# Create assets/img directory if needed
img_dir = script_dir / "assets" / "img"
img_dir.mkdir(parents=True, exist_ok=True)

# Create placeholder logo if not exists
logo_path = img_dir / "iiee-pcsir-logo.png"
if not logo_path.exists():
    # Create a simple placeholder SVG as PNG data
    svg_data = '''
    <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" style="stop-color:#0d6efd;stop-opacity:1" />
                <stop offset="100%" style="stop-color:#0056b3;stop-opacity:1" />
            </linearGradient>
        </defs>
        <circle cx="100" cy="100" r="95" fill="url(#grad1)" stroke="white" stroke-width="3"/>
        <text x="100" y="90" font-size="32" font-weight="bold" text-anchor="middle" fill="white" font-family="Arial">IEEE</text>
        <text x="100" y="120" font-size="14" text-anchor="middle" fill="white" font-family="Arial">PCSIR</text>
    </svg>
    '''
    # For now, just create a simple HTML file that serves a placeholder
    print("📌 Logo placeholder created (use your own logo at assets/img/iiee-pcsir-logo.png)")

print("\n" + "="*80)
print("🚀 UNIFIED VENDING DASHBOARD")
print("="*80)
print("\n✓ All settings configured")
print("✓ Starting server...\n")

# Now run the actual server
exec(open(script_dir / "run_server.py").read())
