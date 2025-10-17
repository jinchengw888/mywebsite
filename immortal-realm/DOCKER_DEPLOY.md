# 🐳 Docker 部署指南

## 📋 前置要求

- Docker >= 20.10
- Docker Compose >= 2.0
- 至少 4GB RAM
- 至少 10GB 磁盘空间

---

## 🚀 快速部署

### 一键启动
```bash
docker-compose up -d
```

### 访问应用
- **前端**: http://localhost
- **后端**: http://localhost:3000/api
- **Swagger**: http://localhost:3000/api-docs

---

## 📦 容器说明

### 1. MongoDB
- **镜像**: mongo:6
- **端口**: 27017
- **数据卷**: mongodb_data
- **数据库**: immortal_realm

### 2. Redis
- **镜像**: redis:7-alpine
- **端口**: 6379
- **数据卷**: redis_data

### 3. Backend
- **构建**: Dockerfile.backend
- **端口**: 3000
- **依赖**: MongoDB, Redis

### 4. Frontend
- **构建**: Dockerfile.frontend
- **端口**: 80
- **Web服务器**: Nginx
- **依赖**: Backend

---

## 🔧 详细步骤

### 步骤 1: 克隆项目
```bash
git clone <repository-url>
cd immortal-realm
```

### 步骤 2: 配置环境变量
创建 `.env` 文件：
```env
# MongoDB
MONGODB_URI=mongodb://mongodb:27017/immortal_realm

# Redis
REDIS_URL=redis://redis:6379

# JWT
JWT_SECRET=your-secret-key-here

# Node
NODE_ENV=production
```

### 步骤 3: 构建镜像
```bash
docker-compose build
```

### 步骤 4: 启动服务
```bash
docker-compose up -d
```

### 步骤 5: 查看日志
```bash
docker-compose logs -f
```

---

## 📊 容器管理

### 查看运行状态
```bash
docker-compose ps
```

### 停止服务
```bash
docker-compose down
```

### 重启服务
```bash
docker-compose restart
```

### 清理数据
```bash
docker-compose down -v
```

---

## 🔍 故障排查

### 问题 1: 容器无法启动

**检查日志**:
```bash
docker-compose logs backend
docker-compose logs frontend
```

**常见原因**:
- 端口被占用
- 内存不足
- 依赖服务未启动

### 问题 2: 前端无法访问后端

**检查网络**:
```bash
docker network inspect immortal-realm_default
```

**解决方案**:
- 确保所有容器在同一网络
- 检查 nginx.conf 配置

### 问题 3: 数据库连接失败

**检查 MongoDB**:
```bash
docker exec -it immortal-realm-mongodb mongosh
```

**检查 Redis**:
```bash
docker exec -it immortal-realm-redis redis-cli ping
```

---

## 🔐 安全配置

### 1. 修改默认密码
```yaml
# docker-compose.yml
mongodb:
  environment:
    MONGO_INITDB_ROOT_USERNAME: admin
    MONGO_INITDB_ROOT_PASSWORD: your-password
```

### 2. 使用 secrets
```yaml
secrets:
  jwt_secret:
    file: ./secrets/jwt_secret.txt
```

### 3. 限制端口暴露
```yaml
# 仅内部访问
mongodb:
  ports:
    - "127.0.0.1:27017:27017"
```

---

## 📈 性能优化

### 1. 资源限制
```yaml
backend:
  deploy:
    resources:
      limits:
        cpus: '1'
        memory: 1G
      reservations:
        cpus: '0.5'
        memory: 512M
```

### 2. 健康检查
```yaml
backend:
  healthcheck:
    test: ["CMD", "curl", "-f", "http://localhost:3000/api/health"]
    interval: 30s
    timeout: 10s
    retries: 3
```

### 3. 日志管理
```yaml
backend:
  logging:
    driver: "json-file"
    options:
      max-size: "10m"
      max-file: "3"
```

---

## 🔄 更新部署

### 更新代码
```bash
git pull
docker-compose build
docker-compose up -d
```

### 滚动更新
```bash
docker-compose up -d --no-deps --build backend
docker-compose up -d --no-deps --build frontend
```

---

## 💾 数据备份

### 备份 MongoDB
```bash
docker exec immortal-realm-mongodb mongodump \
  --out /backup \
  --db immortal_realm

docker cp immortal-realm-mongodb:/backup ./backup
```

### 备份 Redis
```bash
docker exec immortal-realm-redis redis-cli SAVE
docker cp immortal-realm-redis:/data/dump.rdb ./backup/
```

### 恢复数据
```bash
docker cp ./backup immortal-realm-mongodb:/backup
docker exec immortal-realm-mongodb mongorestore \
  --db immortal_realm \
  /backup/immortal_realm
```

---

## 🌐 生产环境配置

### 使用 HTTPS
```nginx
server {
    listen 443 ssl;
    ssl_certificate /etc/nginx/ssl/cert.pem;
    ssl_certificate_key /etc/nginx/ssl/key.pem;
    
    # ... 其他配置
}
```

### 使用域名
```yaml
frontend:
  environment:
    - VIRTUAL_HOST=yourdomain.com
    - LETSENCRYPT_HOST=yourdomain.com
    - LETSENCRYPT_EMAIL=admin@yourdomain.com
```

---

## 📊 监控

### 查看资源使用
```bash
docker stats
```

### 查看容器详情
```bash
docker inspect immortal-realm-backend
```

---

## 🎯 最佳实践

1. ✅ 使用环境变量管理配置
2. ✅ 定期备份数据
3. ✅ 监控容器健康状态
4. ✅ 限制容器资源使用
5. ✅ 使用 Docker secrets 管理敏感信息
6. ✅ 定期更新镜像
7. ✅ 使用日志聚合工具

---

## 📝 完整示例

```bash
# 1. 克隆项目
git clone <repo>
cd immortal-realm

# 2. 生成资源
npm run generate:assets

# 3. 启动 Docker
docker-compose up -d

# 4. 查看日志
docker-compose logs -f

# 5. 访问应用
open http://localhost

# 6. 停止服务
docker-compose down
```

---

**部署状态**: ✅ 生产就绪  
**Docker 版本**: 20.10+  
**Compose 版本**: 2.0+
