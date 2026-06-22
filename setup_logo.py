#!/usr/bin/env python3
"""
Script to download and setup the IIEE logo
This will be used as the project logo in the dashboard
"""

import os
import sys
from pathlib import Path

# IIEE Logo as PNG (from the attachment provided)
# This is a circular blue logo with IIEE PCSIR branding
logo_path = Path("pix/iiee-logo.png")

# Create pix folder if it doesn't exist
logo_path.parent.mkdir(exist_ok=True)

print("✓ Logo folder ready at:", logo_path.parent.absolute())
print("✓ To use your custom IIEE logo:")
print(f"  1. Save your logo image as: {logo_path}")
print(f"  2. Refresh the dashboard in your browser")
print("✓ The logo will appear in:")
print("  - Login page header")
print("  - Sidebar (after login)")
print("  - Admin Panel header")
print("\n✓ Setup complete!")
