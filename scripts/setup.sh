#!/bin/bash

echo "🚀 Setting up Zapchat..."

# Check for required tools
command -v node >/dev/null 2>&1 || { echo "Node.js is required but not installed. Aborting."; exit 1; }
command -v npm >/dev/null 2>&1 || { echo "npm is required but not installed. Aborting."; exit 1; }
command -v docker >/dev/null 2>&1 || { echo "Docker is required but not installed. Aborting."; exit 1; }
command -v docker-compose >/dev/null 2>&1 || { echo "docker-compose is required but not installed. Aborting."; exit 1; }

echo "📦 Installing dependencies..."

# Install root dependencies
npm install

# Install shared dependencies
cd shared
npm install
cd ..

# Install server dependencies
cd server
npm install
cd ..

# Install client dependencies
cd client
npm install
cd ..

echo "🐳 Starting Docker services..."

# Start Docker containers
docker-compose up -d

echo "⏳ Waiting for services to start..."
sleep 10

echo "🗄️ Setting up databases..."

# Setup PostgreSQL
docker exec zapchat-postgres psql -U postgres -c "CREATE DATABASE zapchat;"

# Setup MongoDB
docker exec zapchat-mongo mongosh --eval "use zapchat"

echo "✅ Setup complete!"

echo ""
echo "🎉 Next steps:"
echo "1. Update environment variables in .env files"
echo "2. Run database migrations: npm run db:migrate"
echo "3. Start development: npm run dev"
echo ""
echo "📱 Client: http://localhost:3000"
echo "🚀 Server: http://localhost:5001"