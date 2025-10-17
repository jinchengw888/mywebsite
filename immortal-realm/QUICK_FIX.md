# 快速修复指南

## 问题：编译错误

后端启动失败，有 32 个编译错误，主要原因：

### 1. 缺少依赖包

**解决方案**：双击运行 `fix-dependencies.bat`

或手动运行：
```cmd
cd backend
npm install @nestjs/swagger swagger-ui-express helmet @nestjs/throttler --save
```

### 2. 代码错误（已修复）

我已经修复了以下错误：
- ✅ character.schema.ts 中重复的 `lastDailyReset`
- ✅ auth.controller.ts 中 logout 方法缺少 token 参数
- ✅ pet.service.ts 中 `activePetId` 改为 `activePet`

### 3. 剩余错误需要修复

还有一些类型错误需要修复，主要是：
- Item schema 缺少 `quantity` 字段
- Character 缺少 `createdAt` 字段
- BattleUnit 类型不匹配

## 立即操作

### 步骤 1: 安装依赖

**双击运行** `fix-dependencies.bat`

等待安装完成（约 1-2 分钟）

### 步骤 2: 重新启动后端

关闭当前的后端终端，然后**双击运行** `start-backend.bat`

### 步骤 3: 检查结果

如果还有错误，请复制错误信息告诉我，我会继续修复。

---

## 预期结果

安装依赖后，应该只剩下少量类型错误，我会快速修复它们。
