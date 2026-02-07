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
- Vercel KV (Redis)
- Coze API
- Tailwind CSS

## 安装与运行

1. 克隆仓库
2. 安装依赖：`npm install`
3. 配置环境变量
4. 运行开发服务器：`npm run dev`

## 环境变量

- `NEXT_PUBLIC_SITE_URL` - 站点 URL
- `NEXT_PUBLIC_COZE_API_BASE_URL` - Coze API 基础 URL
- `COZE_API_TOKEN` - Coze API 访问令牌
- `RESEND_API_KEY` - Resend API 密钥（可选）
- `KV_URL` - Vercel KV URL
- `KV_REST_API_URL` - KV REST API URL
- `KV_REST_API_TOKEN` - KV REST API 令牌
- `KV_REST_API_READ_ONLY_TOKEN` - KV 只读 API 令牌