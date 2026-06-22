import os
import shutil
import json

"""
sync_pix.py
Copies image files from the user's Desktop pix folder into the project's pix/ folder
and writes pix/list.json containing the filenames. Run this before starting the server.

Usage:
    python sync_pix.py

"""

SRC_DIR = r"C:\Users\Vishakha Ashok\Desktop\pix"
DEST_DIR = os.path.join(os.path.dirname(__file__), 'pix')

if __name__ == '__main__':
    print('Syncing images from', SRC_DIR)
    if not os.path.isdir(SRC_DIR):
        print('Source folder not found:', SRC_DIR)
        print('Please ensure your images are in that folder or update the path in this script.')
        raise SystemExit(1)

    os.makedirs(DEST_DIR, exist_ok=True)

    exts = ('.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg')
    files = [f for f in os.listdir(SRC_DIR) if f.lower().endswith(exts)]

    if not files:
        print('No image files found in', SRC_DIR)
    else:
        copied = []
        for f in files:
            src = os.path.join(SRC_DIR, f)
            dst = os.path.join(DEST_DIR, f)
            try:
                shutil.copy2(src, dst)
                copied.append(f)
            except Exception as e:
                print('Failed to copy', f, e)

        # Write list.json
        list_path = os.path.join(DEST_DIR, 'list.json')
        with open(list_path, 'w', encoding='utf-8') as fh:
            json.dump(copied, fh, indent=2)

        print(f'Copied {len(copied)} files to {DEST_DIR}')
        print('Wrote', list_path)
