# IP打造工具箱

一站式自媒体内容创作辅助平台，基于 Next.js + Vercel KV + Coze 工作流。

## 功能特性

- **一键爆款改写** - AI智能改写爆款文案
- **一键提炼笔记文案** - 自动提取抖音/小红书文案
- **一键爆款拆解** - 深度分析爆款内容结构
- **邀请码注册系统** - 需要邀请码才能注册
- **6小时试用限制** - 新用户试用机制
- **管理员后台** - 管理工作流和邀请码

## 技术栈

- Next.js 14
- React 19
- TypeScript
- Tailwind CSS
- shadcn/ui
- Vercel KV (Redis)
- JWT 认证
- Resend 邮件服务

## 部署步骤

### 1. 部署到 Vercel

1. 在 [Vercel](https://vercel.com) 创建新项目
2. 连接 GitHub 仓库或手动上传代码
3. 部署项目

### 2. 配置 Vercel KV

1. 在 Vercel Dashboard 进入项目设置
2. 点击 "Storage" 标签
3. 创建新的 KV 数据库
4. 连接到你的项目

### 3. 配置环境变量

在 Vercel 项目设置中添加以下环境变量：

```
# Vercel KV (自动填充)
KV_URL=
KV_REST_API_URL=
KV_REST_API_TOKEN=
KV_REST_API_READ_ONLY_TOKEN=

# JWT Secret (自行设置一个随机字符串)
JWT_SECRET=your-jwt-secret-key

# Resend API Key (从 https://resend.com 获取)
RESEND_API_KEY=your-resend-api-key
FROM_EMAIL=noreply@yourdomain.com

# Coze API
COZE_API_TOKEN=your-coze-token
COZE_BASE_URL=https://api.coze.cn

# 管理员账号
ADMIN_EMAIL=347800708@qq.com
ADMIN_PASSWORD=WH,djdl99
```

### 4. 初始化管理员账号

部署完成后，访问以下地址初始化管理员账号：

```
POST https://your-domain.vercel.app/api/init
```

或使用 curl：

```bash
curl -X POST https://your-domain.vercel.app/api/init
```

### 5. 配置 Coze 工作流

1. 登录管理员账号 (347800708@qq.com / WH,djdl99)
2. 进入管理后台
3. 在工作流管理页面添加工作流：
   - **一键爆款改写**: workflow_id = `rewrite`
   - **一键提炼笔记文案**: workflow_id = `extract`
   - **一键爆款拆解**: workflow_id = `analyze`

## 使用说明

### 管理员操作

1. 使用管理员账号登录
2. 在邀请码管理页面创建邀请码
3. 在工作流管理页面配置 Coze 工作流

### 普通用户

1. 获取邀请码
2. 注册账号（需要邮箱验证码）
3. 登录后使用工具
4. 6小时试用期过后需要联系管理员续期

## 安全特性

- 图形验证码防止机器人攻击
- 邮箱验证码验证
- IP级限流（5分钟5次）
- 账号级限流（5分钟3次失败）
- bcrypt 密码加密
- JWT Token 认证

## 成本说明

- **Vercel Hobby**: 免费
- **Vercel KV**: 免费档（256MB，足够200用户使用）
- **Resend**: 免费档（3000封/月）
- **Coze API**: 按调用量计费

总成本：**¥0/月**（在免费额度内）

## 项目结构

```
app/
├── api/              # API 路由
│   ├── auth/         # 认证相关
│   ├── admin/        # 管理员接口
│   └── workflows/    # 工作流接口
├── (pages)/          # 页面
├── components/       # 组件
└── lib/              # 工具库
```

## 开发命令

```bash
# 安装依赖
npm install

# 开发模式
npm run dev

# 构建
npm run build

# 代码检查
npm run lint
```

## 注意事项

1. 首次部署后必须执行初始化 API 创建管理员账号
2. Resend 需要验证域名才能发送邮件
3. Coze API Token 需要在工作流管理页面配置
4. 试用时间可以在代码中修改（默认6小时）

## License

MIT
