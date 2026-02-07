# Workflow Management System

这是一个集成了 Coze 工作流管理和邀请码系统的 Next.js 应用程序。

## 功能特性

- Coze 工作流管理与执行
- 邀请码系统（支持7天、30天、90天、365天有效期）
- 邀请码时长叠加功能
- 用户注册与登录
- 验证码保护

## 技术栈

- Next.js 14 (App Router)
- TypeScript
- Supabase (PostgreSQL)
- Coze API
- Tailwind CSS

## 安装与运行

1. 克隆仓库
2. 安装依赖：`npm install`
3. 配置环境变量
4. 运行开发服务器：`npm run dev`

## 环境变量

### 必需的环境变量

| 变量名 | 说明 | 示例值 |
|---------|--------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase 项目 URL | https://xxx.supabase.co |
| `NEXT_PUBLIC_SUPABASE_KEY` | Supabase 公开密钥 | eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9... |
| `NEXT_PUBLIC_SITE_URL` | 站点 URL | https://your-site.vercel.app |
| `NEXT_PUBLIC_COZE_API_BASE_URL` | Coze API 基础 URL | https://api.coze.cn |
| `COZE_API_TOKEN` | Coze API 访问令牌 | 从 Coze 平台获取 |
| `RESEND_API_KEY` | Resend API 密钥（可选）| 从 Resend 获取 |
| `FROM_EMAIL` | 发件人邮箱 | noreply@example.com |
| `JWT_SECRET` | JWT 加密密钥 | 任意安全字符串 |

### 如何获取 Supabase 凭证

1. 访问 https://supabase.com
2. 登录或创建账户
3. 创建新项目
4. 在项目设置中找到 "API" 部分
5. 复制以下信息：
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - anon public key → `NEXT_PUBLIC_SUPABASE_KEY`

## 数据库表结构

应用会自动创建以下表：

- `users` - 用户信息
- `invite_codes` - 邀请码
- `workflows` - 工作流配置
- `verification_codes` - 邮箱验证码
- `captcha_codes` - 图形验证码
- `login_attempts` - 登录限流
- `trial_status` - 试用状态

## 部署

### Vercel 部署

1. 在 Vercel 项目设置中配置所有环境变量
2. 推送代码到 GitHub
3. 在 Vercel 中导入 GitHub 仓库
4. 点击部署

### 本地开发

```bash
npm run dev
```

### 生产构建

```bash
npm run build
npm start
```