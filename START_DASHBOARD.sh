#!/bin/bash
# Vending Dashboard Launcher for Linux/Mac

clear
echo ""
echo "╔════════════════════════════════════════════════════════════╗"
echo "║   VENDING DASHBOARD - IIEE PCSIR                          ║"
echo "║   Starting Server...                                      ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is not installed"
    echo "   Please install Python 3.7+ first"
    exit 1
fi

python3 --version | grep -oP '\d+\.\d+' > /dev/null && \
echo "✅ Python found: $(python3 --version)" || echo "❌ Python version check failed"

echo ""

# Get script directory
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
cd "$SCRIPT_DIR"

echo "📂 Project directory: $SCRIPT_DIR"
echo ""

# Check required files
echo "Checking required files..."
for file in dashboard.html api_handler.py start_server.py; do
    if [ -f "$file" ]; then
        echo "✅ $file exists"
    else
        echo "❌ $file NOT FOUND"
        exit 1
    fi
done

echo ""

# Check .env file
if [ ! -f ".env" ]; then
    echo "⚠️  WARNING: .env file not found!"
    echo "   Using default configuration..."
    echo ""
fi

# Display information
echo "╔════════════════════════════════════════════════════════════╗"
echo "║   🚀 SERVER STARTING...                                   ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

echo "📊 DASHBOARD URL: http://localhost:8000/"
echo "📊 DASHBOARD URL: http://localhost:8000/dashboard.html"
echo "🔌 API HEALTH:   http://localhost:8000/api/health"
echo ""
echo "📝 Features:"
echo "   ✅ Real-time dashboard with statistics"
echo "   ✅ Product and inventory management"
echo "   ✅ Supabase Cloud integration"
echo "   ✅ IIEE PCSIR branding"
echo "   ✅ Responsive design"
echo ""
echo "⚠️  Press Ctrl+C to stop the server"
echo ""

# Start the server
python3 start_server.py
