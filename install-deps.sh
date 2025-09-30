#!/bin/bash

echo "🏁 Installing Sperm Race Game Dependencies"
echo ""
echo "This will install only the required packages:"
echo "  - @solana/web3.js (for blockchain queries)"
echo "  - @supabase/supabase-js (for database)"
echo ""
echo "Note: Wallet adapter packages are NOT needed since users don't connect wallets!"
echo ""

# Check if npm cache has permission issues
if [ ! -w "$HOME/.npm" ]; then
    echo "⚠️  NPM cache permission issue detected!"
    echo ""
    echo "Please run this command first:"
    echo "  sudo chown -R \$(id -u):\$(id -g) \"\$HOME/.npm\""
    echo ""
    read -p "Press Enter after fixing permissions, or Ctrl+C to exit..."
fi

echo "📦 Installing dependencies..."
npm install @solana/web3.js @supabase/supabase-js

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Dependencies installed successfully!"
    echo ""
    echo "Next steps:"
    echo "  1. Set up Supabase (see INSTALL.md)"
    echo "  2. Configure .env.local"
    echo "  3. Run: npm run dev"
    echo "  4. Visit: http://localhost:3000/admin"
    echo "  5. Schedule a race and watch it run!"
else
    echo ""
    echo "❌ Installation failed!"
    echo ""
    echo "Try fixing npm permissions:"
    echo "  sudo chown -R \$(id -u):\$(id -g) \"\$HOME/.npm\""
    echo ""
    echo "Or clear npm cache:"
    echo "  sudo rm -rf ~/.npm"
    echo "  npm cache clean --force"
    echo "  npm install @solana/web3.js @supabase/supabase-js"
fi

