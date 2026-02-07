'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useAuth } from '@/components/auth-provider';
import { 
  Sparkles, 
  RefreshCw, 
  ClipboardCopy, 
  Search, 
  Clock, 
  LogOut,
  Settings,
  AlertTriangle
} from 'lucide-react';

interface Workflow {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
}

export default function DashboardPage() {
  const { user, token, logout } = useAuth();
  const router = useRouter();
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [trialEndTime, setTrialEndTime] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState('');
  const [expired, setExpired] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      router.push('/login');
      return;
    }

    fetchWorkflows();
  }, [token, router]);

  // 获取工作流列表
  const fetchWorkflows = async () => {
    try {
      const res = await fetch('/api/workflows', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        const data = await res.json();
        if (data.error === '试用已过期') {
          setExpired(true);
        }
      } else {
        const data = await res.json();
        setWorkflows(data.workflows || []);
        if (data.trialEndTime) {
          setTrialEndTime(data.trialEndTime);
        }
      }
    } catch (error) {
      console.error('获取工作流失败:', error);
    } finally {
      setLoading(false);
    }
  };

  // 计算剩余时间
  useEffect(() => {
    if (!trialEndTime) return;

    const updateTimeLeft = () => {
      const now = Date.now();
      const diff = trialEndTime - now;

      if (diff <= 0) {
        setExpired(true);
        setTimeLeft('已过期');
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      setTimeLeft(`${hours}小时${minutes}分钟`);
    };

    updateTimeLeft();
    const timer = setInterval(updateTimeLeft, 60000); // 每分钟更新

    return () => clearInterval(timer);
  }, [trialEndTime]);

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  const tools = [
    {
      id: 'rewrite',
      icon: RefreshCw,
      title: '一键爆款改写',
      description: '输入爆款文案，AI智能改写生成全新爆款内容',
      color: 'bg-blue-500',
      href: '/tools/rewrite',
    },
    {
      id: 'extract',
      icon: ClipboardCopy,
      title: '一键提炼笔记文案',
      description: '粘贴抖音/小红书链接，自动提取文案内容',
      color: 'bg-green-500',
      href: '/tools/extract',
    },
    {
      id: 'analyze',
      icon: Search,
      title: '一键爆款拆解',
      description: '深度分析爆款内容的结构、钩子、转化点',
      color: 'bg-purple-500',
      href: '/tools/analyze',
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">加载中...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-blue-600" />
            <span className="text-xl font-bold">IP打造工具箱</span>
          </div>
          <div className="flex items-center gap-4">
            {user?.role === 'ADMIN' && (
              <Link href="/admin">
                <Button variant="ghost" size="sm">
                  <Settings className="h-4 w-4 mr-2" />
                  管理后台
                </Button>
              </Link>
            )}
            <div className="text-sm text-slate-600">
              {user?.email}
            </div>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              退出
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 试用状态提示 */}
        {user?.role !== 'ADMIN' && (
          <Alert className={expired ? 'border-red-500 bg-red-50' : 'border-blue-500 bg-blue-50'}>
            <Clock className="h-4 w-4" />
            <AlertDescription>
              {expired ? (
                <span className="text-red-700">您的试用已过期，请联系管理员续期</span>
              ) : (
                <span>剩余试用时间：<strong>{timeLeft}</strong></span>
              )}
            </AlertDescription>
          </Alert>
        )}

        {/* 过期提示 */}
        {expired && (
          <Alert variant="destructive" className="mt-4">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              试用已过期，您只能浏览页面，无法使用工具。请联系管理员获取新的邀请码。
            </AlertDescription>
          </Alert>
        )}

        {/* 工具列表 */}
        <div className="mt-8">
          <h2 className="text-2xl font-bold mb-6">IP工具箱</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {tools.map((tool) => (
              <Card 
                key={tool.id} 
                className={expired ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-lg transition-shadow'}
              >
                <CardHeader>
                  <div className={`w-12 h-12 ${tool.color} rounded-lg flex items-center justify-center mb-4`}>
                    <tool.icon className="h-6 w-6 text-white" />
                  </div>
                  <CardTitle>{tool.title}</CardTitle>
                  <CardDescription>{tool.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  {expired ? (
                    <Button disabled className="w-full">
                      试用已过期
                    </Button>
                  ) : (
                    <Link href={tool.href}>
                      <Button className="w-full">
                        立即使用
                      </Button>
                    </Link>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
