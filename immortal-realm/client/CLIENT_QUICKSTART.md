# 仙灵纪元 - 前端快速启动指南

## 📋 前置要求

- Node.js 18+ 
- npm 或 yarn
- 后端服务已启动（运行在 http://localhost:3000）

## 🚀 快速启动（3步）

### 1. 安装依赖

```bash
cd client
npm install
```

### 2. 配置环境变量

```bash
# 复制环境变量模板
copy .env.example .env

# .env 内容：
VITE_API_BASE_URL=http://localhost:3000/api
VITE_USE_MOCK=false
```

### 3. 启动开发服务器

```bash
npm run dev
```

访问：http://localhost:5173

---

## 📦 可用脚本

```bash
npm run dev      # 启动开发服务器
npm run build    # 构建生产版本
npm run preview  # 预览生产构建
npm run lint     # 代码检查
```

---

## 🎮 功能演示

### 登录流程
1. 访问 http://localhost:5173
2. 使用测试账号登录：
   - 邮箱：test@immortal.com
   - 密码：Test123456
3. 自动跳转到主城

### 战斗流程
1. 在主城点击"捉鬼副本"
2. 自动开始战斗模拟
3. 战斗结束后点击"领取奖励"
4. 查看保底状态和掉落物品
5. 返回主城

### 背包查看
1. 在主城点击"背包"
2. 查看物品和装备列表
3. 返回主城

### 宠物管理
1. 在主城点击"宠物"
2. 查看已捕获的宠物
3. 设置出战宠物
4. 返回主城

---

## 🔧 技术栈

- **框架**: React 18 + TypeScript
- **状态管理**: Redux Toolkit + RTK Query
- **路由**: React Router v6
- **构建工具**: Vite
- **渲染**: Canvas API（战斗场景）

---

## 📁 项目结构

```
client/
├── src/
│   ├── components/        # 可复用组件
│   │   └── BattleCanvas.tsx
│   ├── pages/            # 页面组件
│   │   ├── LoginPage.tsx
│   │   ├── CityPage.tsx
│   │   ├── BattlePage.tsx
│   │   ├── BagPage.tsx
│   │   └── PetPage.tsx
│   ├── store/            # Redux store
│   │   ├── index.ts
│   │   ├── api.ts        # RTK Query API
│   │   └── slices/       # Redux slices
│   ├── App.tsx           # 主应用组件
│   ├── main.tsx          # 入口文件
│   └── index.css         # 全局样式
├── index.html
├── vite.config.ts
├── package.json
└── .env.example
```

---

## 🎨 页面说明

### 1. 登录页 (`/login`)
- 邮箱密码登录
- 注册新账号
- 自动保存 Token

### 2. 主城页 (`/city`)
- 显示角色信息
- 快捷入口（战斗、背包、宠物）
- 游戏提示

### 3. 战斗页 (`/battle`)
- Canvas 战斗渲染
- 实时战斗日志
- 战斗结果展示
- 保底状态提示
- 奖励领取

### 4. 背包页 (`/bag`)
- 物品列表
- 装备列表
- 强化等级显示

### 5. 宠物页 (`/pet`)
- 宠物列表
- 属性展示
- 出战设置

---

## 🔌 API 集成

所有 API 调用通过 RTK Query 管理，位于 `src/store/api.ts`。

### 主要端点：

```typescript
// 认证
useLoginMutation()
useRegisterMutation()
useGetProfileQuery()

// 战斗
useStartInstanceMutation()
useSimulateBattleMutation()
useFinishBattleMutation()

// 背包
useGetInventoryQuery()
useUseItemMutation()
useEnhanceEquipmentMutation()

// 宠物
useGetPetsQuery()
useCatchPetMutation()
useActivatePetMutation()
```

---

## 🐛 常见问题

### 1. 登录失败
- 确认后端服务已启动
- 检查 `.env` 中的 API 地址
- 查看浏览器控制台错误

### 2. 战斗无法开始
- 确认已登录
- 检查后端日志
- 刷新页面重试

### 3. 样式显示异常
- 清除浏览器缓存
- 重新安装依赖：`rm -rf node_modules && npm install`

---

## 📝 开发注意事项

1. **Token 管理**: Token 存储在 localStorage，刷新页面自动恢复登录状态
2. **路由保护**: 未登录自动跳转到登录页
3. **错误处理**: API 错误会在控制台输出，部分会弹窗提示
4. **Mock 模式**: 设置 `VITE_USE_MOCK=true` 可使用 Mock 数据（需自行实现）

---

## 🎯 下一步开发

- [ ] 添加更多动画效果
- [ ] 实现技能释放动画
- [ ] 添加音效和背景音乐
- [ ] 优化移动端适配
- [ ] 添加任务系统页面
- [ ] 实现实时聊天功能

---

## 📞 技术支持

遇到问题请查看：
- 后端 README: `../backend/README.md`
- API 文档: http://localhost:3000/api-docs
- 项目状态: `../PROJECT_STATUS.md`
