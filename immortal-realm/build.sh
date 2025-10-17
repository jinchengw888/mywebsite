#!/bin/bash

echo "🚀 开始构建 Immortal Realm MMORPG..."

# 1. 生成资源
echo "📦 生成占位资源..."
npm run generate:assets

# 2. 构建后端
echo "🔨 构建后端..."
cd backend
npm run build
cd ..

# 3. 构建前端
echo "🎨 构建前端..."
cd client
npm run build
cd ..

# 4. 创建 dist 目录
echo "📁 创建发布包..."
mkdir -p dist
cp -r backend/dist dist/backend
cp -r client/dist dist/frontend
cp -r backend/data dist/data

echo "✅ 构建完成！"
echo "📦 发布包位置: ./dist"
echo ""
echo "运行命令:"
echo "  开发环境: npm run dev:all"
echo "  Docker部署: docker-compose up -d"
