'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useAuth } from '@/components/auth-provider';
import { Loader2, RefreshCw, Copy, Check } from 'lucide-react';

interface Workflow {
  id: string;
  name: string;
  description: string;
  workflowId: string;
  parameters: Array<{ name: string; label: string; type: string }>;
}

export default function RewriteToolPage() {
  const { token } = useAuth();
  const searchParams = useSearchParams();
  const workflowId = searchParams.get('id') || 'rewrite';
  
  const [workflow, setWorkflow] = useState<Workflow | null>(null);
  const [paramValues, setParamValues] = useState<Record<string, string>>({});
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchWorkflow();
  }, [workflowId]);

  const fetchWorkflow = async () => {
    try {
      const res = await fetch('/api/workflows', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await res.json();
      
      if (data.workflows) {
        const wf = data.workflows.find((w: Workflow) => w.id === workflowId || w.workflowId === workflowId);
        if (wf) {
          setWorkflow(wf);
          // 初始化参数值
          const initialValues: Record<string, string> = {};
          wf.parameters?.forEach((p: { name: string }) => {
            initialValues[p.name] = '';
          });
          setParamValues(initialValues);
        }
      }
    } catch (error) {
      console.error('获取工作流失败:', error);
    } finally {
      setFetching(false);
    }
  };

  const handleSubmit = async () => {
    // 检查所有参数是否已填写
    const emptyParams = workflow?.parameters?.filter(p => !paramValues[p.name]?.trim());
    if (emptyParams && emptyParams.length > 0) {
      setError(`请填写${emptyParams[0].label || emptyParams[0].name}`);
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/workflows/run', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          workflowId: workflow?.workflowId || workflowId,
          parameters: paramValues,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || '处理失败');
      } else {
        setOutput(data.data || '处理完成');
      }
    } catch (error) {
      setError('网络错误，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (fetching) {
    return <div className="text-center py-8">加载中...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
          <RefreshCw className="h-5 w-5 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">{workflow?.name || '一键爆款改写'}</h1>
          <p className="text-slate-600">{workflow?.description || '输入爆款文案，AI智能改写生成全新爆款内容'}</p>
        </div>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>输入内容</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {workflow?.parameters?.map((param) => (
            <div key={param.name} className="space-y-2">
              <Label htmlFor={param.name}>{param.label || param.name}</Label>
              {param.type === 'textarea' ? (
                <Textarea
                  id={param.name}
                  placeholder={`请输入${param.label || param.name}...`}
                  value={paramValues[param.name] || ''}
                  onChange={(e) => setParamValues({ ...paramValues, [param.name]: e.target.value })}
                  rows={6}
                />
              ) : (
                <Input
                  id={param.name}
                  placeholder={`请输入${param.label || param.name}...`}
                  value={paramValues[param.name] || ''}
                  onChange={(e) => setParamValues({ ...paramValues, [param.name]: e.target.value })}
                />
              )}
            </div>
          ))}
          
          {!workflow?.parameters?.length && (
            <Textarea
              placeholder="请粘贴需要改写的爆款文案..."
              value={paramValues.input || ''}
              onChange={(e) => setParamValues({ ...paramValues, input: e.target.value })}
              rows={6}
            />
          )}
          
          <Button 
            onClick={handleSubmit} 
            disabled={loading}
            className="w-full"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                处理中...
              </>
            ) : (
              <>
                <RefreshCw className="mr-2 h-4 w-4" />
                开始处理
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {output && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>处理结果</CardTitle>
            <Button variant="outline" size="sm" onClick={handleCopy}>
              {copied ? (
                <>
                  <Check className="mr-2 h-4 w-4" />
                  已复制
                </>
              ) : (
                <>
                  <Copy className="mr-2 h-4 w-4" />
                  复制
                </>
              )}
            </Button>
          </CardHeader>
          <CardContent>
            <div className="bg-slate-50 p-4 rounded-lg whitespace-pre-wrap">
              {output}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

import { Label } from '@/components/ui/label';
