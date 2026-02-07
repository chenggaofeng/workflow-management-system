'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/components/auth-provider';
import { Sparkles, ArrowLeft, LogOut, Ticket, Workflow } from 'lucide-react';
import { InviteCodesManager } from '@/components/admin/invite-codes';
import { WorkflowsManager } from '@/components/admin/workflows';

export default function AdminPage() {
  const { user, token, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!token) {
      router.push('/login');
      return;
    }

    if (user?.role !== 'ADMIN') {
      router.push('/dashboard');
      return;
    }
  }, [token, user, router]);

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  if (!token || user?.role !== 'ADMIN') {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                返回
              </Button>
            </Link>
            <div className="flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-blue-600" />
              <span className="text-xl font-bold">管理后台</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-sm text-slate-600">{user?.email}</div>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              退出
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="invite-codes" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 max-w-md">
            <TabsTrigger value="invite-codes" className="flex items-center gap-2">
              <Ticket className="h-4 w-4" />
              邀请码管理
            </TabsTrigger>
            <TabsTrigger value="workflows" className="flex items-center gap-2">
              <Workflow className="h-4 w-4" />
              工作流管理
            </TabsTrigger>
          </TabsList>

          <TabsContent value="invite-codes">
            <Card>
              <CardHeader>
                <CardTitle>邀请码管理</CardTitle>
              </CardHeader>
              <CardContent>
                <InviteCodesManager token={token} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="workflows">
            <Card>
              <CardHeader>
                <CardTitle>工作流管理</CardTitle>
              </CardHeader>
              <CardContent>
                <WorkflowsManager token={token} />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
