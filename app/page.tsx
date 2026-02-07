import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RefreshCw, ClipboardCopy, Search, Sparkles, Zap, Shield } from 'lucide-react';

export default function Home() {
  const tools = [
    {
      icon: RefreshCw,
      title: '一键爆款改写',
      description: '输入爆款文案，AI智能改写生成全新爆款内容',
      color: 'bg-blue-500',
    },
    {
      icon: ClipboardCopy,
      title: '一键提炼笔记文案',
      description: '粘贴抖音/小红书链接，自动提取文案内容',
      color: 'bg-green-500',
    },
    {
      icon: Search,
      title: '一键爆款拆解',
      description: '深度分析爆款内容的结构、钩子、转化点',
      color: 'bg-purple-500',
    },
  ];

  const features = [
    {
      icon: Sparkles,
      title: 'AI智能驱动',
      description: '基于Coze工作流，提供高质量的AI内容处理能力',
    },
    {
      icon: Zap,
      title: '快速高效',
      description: '一键操作，秒级响应，大幅提升内容创作效率',
    },
    {
      icon: Shield,
      title: '安全可靠',
      description: '完善的账号体系和试用机制，保障服务稳定',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-blue-600" />
            <span className="text-xl font-bold">IP打造工具箱</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login">
              <Button variant="ghost">登录</Button>
            </Link>
            <Link href="/register">
              <Button>注册</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl font-bold text-slate-900 mb-6">
            让内容创作更简单
          </h1>
          <p className="text-xl text-slate-600 mb-8 max-w-2xl mx-auto">
            IP打造工具箱，一站式自媒体内容创作辅助平台。
            爆款改写、文案提取、内容拆解，助你轻松打造个人IP。
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/register">
              <Button size="lg" className="px-8">
                立即体验
              </Button>
            </Link>
            <Link href="#tools">
              <Button size="lg" variant="outline" className="px-8">
                了解更多
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Tools Section */}
      <section id="tools" className="py-20 px-4 bg-white">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">核心工具</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {tools.map((tool, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className={`w-12 h-12 ${tool.color} rounded-lg flex items-center justify-center mb-4`}>
                    <tool.icon className="h-6 w-6 text-white" />
                  </div>
                  <CardTitle>{tool.title}</CardTitle>
                  <CardDescription>{tool.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Link href="/login">
                    <Button variant="outline" className="w-full">
                      立即体验
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">功能特点</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <feature.icon className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-slate-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-slate-900 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">开始你的IP打造之旅</h2>
          <p className="text-slate-400 mb-8">
            注册即可获得6小时免费试用，体验全部功能
          </p>
          <Link href="/register">
            <Button size="lg" className="px-8">
              免费注册
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t bg-white">
        <div className="max-w-6xl mx-auto text-center text-slate-600">
          <p>© 2024 IP打造工具箱. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
