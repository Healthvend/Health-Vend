import sys
import os
import shutil
from pathlib import Path

def main():
    if len(sys.argv) < 2:
        print("Usage: python copy_logo.py <path-to-your-logo-file>")
        sys.exit(1)
    src = Path(sys.argv[1]).expanduser().resolve()
    if not src.exists():
        print(f"Source file not found: {src}")
        sys.exit(1)
    project = Path(__file__).parent
    pix = project / "pix"
    pix.mkdir(exist_ok=True)
    # Determine destination name (preserve extension)
    dest_name = "iiee-logo" + src.suffix
    dest = pix / dest_name
    # Backup existing files named iiee-logo.*
    for f in pix.glob('iiee-logo.*'):
        backup = f.with_suffix(f.suffix + '.bak')
        print(f"Backing up existing logo {f} -> {backup}")
        shutil.move(str(f), str(backup))
    # Copy new file
    shutil.copy2(str(src), str(dest))
    print(f"Copied {src} -> {dest}")
    print("If your HTML references a different filename, update it to use:")
    print(f"  pix/{dest_name}")

if __name__ == '__main__':
    main()
