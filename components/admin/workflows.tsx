'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Plus, Trash2, Edit, Code, Sparkles } from 'lucide-react';

interface Workflow {
  id: string;
  name: string;
  description: string;
  workflowId: string;
  parameters: Array<{ name: string; label: string; type: string }>;
  isActive: boolean;
  createdAt: number;
}

// 获取参数中文标签
const getParamLabel = (name: string) => {
  const labels: Record<string, string> = {
    input: '输入内容',
    input1: '输入内容1',
    input2: '输入内容2',
    url: '链接地址',
    content: '内容',
    text: '文本',
    query: '查询',
  };
  return labels[name] || name;
};

export function WorkflowsManager({ token }: { token: string }) {
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'manual' | 'import'>('manual');
  const [importCode, setImportCode] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    workflowId: '',
    parameters: [] as Array<{ name: string; label: string; type: string }>,
    isActive: false,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    const loadWorkflows = async () => {
      setInitialLoading(true);
      await fetchWorkflows();
      setInitialLoading(false);
    };
    loadWorkflows();
  }, []);

  const fetchWorkflows = async () => {
    try {
      const res = await fetch('/api/admin/workflows', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      
      if (!res.ok) {
        console.error('API 请求失败:', res.status, res.statusText);
        setError('获取工作流失败: ' + res.statusText);
        setWorkflows([]);
        return;
      }
      
      const data = await res.json();
      console.log('API 返回数据:', data);
      
      // 确保 workflows 是数组
      if (Array.isArray(data.workflows)) {
        setWorkflows(data.workflows);
      } else if (data.workflows === null || data.workflows === undefined) {
        setWorkflows([]);
      } else {
        console.error('workflows 不是数组:', data.workflows);
        setWorkflows([]);
      }
    } catch (error) {
      console.error('获取工作流失败:', error);
      setError('获取工作流失败: ' + (error instanceof Error ? error.message : '未知错误'));
      setWorkflows([]);
    }
  };

  // 从代码中解析工作流信息
  const parseWorkflowCode = (code: string) => {
    try {
      // 提取 workflow_id
      const workflowIdMatch = code.match(/workflow_id['"]\s*:\s*['"]([^'"]+)['"]/);
      const workflowId = workflowIdMatch ? workflowIdMatch[1] : '';

      // 提取 parameters - 使用 [\s\S] 替代 s 标志
      const parametersMatch = code.match(/parameters\s*:\s*\{([\s\S]+?)\}/);
      let parameters: Array<{ name: string; label: string; type: string }> = [];

      if (parametersMatch) {
        const paramsContent = parametersMatch[1];
        // 匹配所有 "key": "value" 或 "key": value 格式
        const paramRegex = /['"](\w+)['"]\s*:/g;
        let match;
        while ((match = paramRegex.exec(paramsContent)) !== null) {
          const paramName = match[1];
          // 排除常见的非输入参数
          if (!['workflow_id', 'bot_id', 'user_id'].includes(paramName)) {
            parameters.push({
              name: paramName,
              label: getParamLabel(paramName),
              type: 'textarea',
            });
          }
        }
      }

      return { workflowId, parameters };
    } catch (error) {
      console.error('解析代码失败:', error);
      return null;
    }
  };

  // 处理代码导入
  const handleImport = () => {
    if (!importCode.trim()) {
      setError('请输入代码');
      return;
    }

    const parsed = parseWorkflowCode(importCode);
    if (!parsed || !parsed.workflowId) {
      setError('无法识别工作流代码，请检查格式');
      return;
    }

    setFormData({
      ...formData,
      workflowId: parsed.workflowId,
      parameters: parsed.parameters,
    });

    setActiveTab('manual');
    setError('');
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/admin/workflows', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          id: editingId,
          ...formData,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || '保存失败');
      } else {
        fetchWorkflows();
        setShowForm(false);
        setEditingId(null);
        setFormData({
          name: '',
          description: '',
          workflowId: '',
          parameters: [],
          isActive: false,
        });
        setImportCode('');
      }
    } catch (error) {
      setError('网络错误');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除这个工作流吗？')) return;

    try {
      const res = await fetch(`/api/admin/workflows?id=${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (res.ok) {
        fetchWorkflows();
      }
    } catch (error) {
      console.error('删除失败:', error);
    }
  };

  const handleEdit = (workflow: Workflow) => {
    setEditingId(workflow.id);
    setFormData({
      name: workflow.name,
      description: workflow.description,
      workflowId: workflow.workflowId,
      parameters: workflow.parameters || [],
      isActive: workflow.isActive,
    });
    setShowForm(true);
    setActiveTab('manual');
  };

  const addParameter = () => {
    setFormData({
      ...formData,
      parameters: [...formData.parameters, { name: '', label: '', type: 'textarea' }],
    });
  };

  const updateParameter = (index: number, field: string, value: string) => {
    const newParams = [...formData.parameters];
    newParams[index] = { ...newParams[index], [field]: value };
    setFormData({ ...formData, parameters: newParams });
  };

  const removeParameter = (index: number) => {
    const newParams = formData.parameters.filter((_, i) => i !== index);
    setFormData({ ...formData, parameters: newParams });
  };

  return (
    <div className="space-y-6">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {!showForm ? (
        <Button onClick={() => setShowForm(true)}>
          <Plus className="mr-2 h-4 w-4" />
          添加工作流
        </Button>
      ) : (
        <div className="space-y-4 border p-4 rounded-lg">
          <div className="flex gap-2 mb-4">
            <Button
              variant={activeTab === 'manual' ? 'default' : 'outline'}
              onClick={() => setActiveTab('manual')}
            >
              手动填写
            </Button>
            <Button
              variant={activeTab === 'import' ? 'default' : 'outline'}
              onClick={() => setActiveTab('import')}
            >
              <Code className="mr-2 h-4 w-4" />
              代码导入
            </Button>
          </div>

          {activeTab === 'import' ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>粘贴工作流调用代码</Label>
                <Textarea
                  value={importCode}
                  onChange={(e) => setImportCode(e.target.value)}
                  placeholder={`示例：
const res = await apiClient.workflows.runs.stream({
  workflow_id: '7532436429864402987',
  parameters: {
    "input": "内容",
    "input1": "内容1"
  },
})`}
                  rows={10}
                />
              </div>
              <Button onClick={handleImport}>
                <Sparkles className="mr-2 h-4 w-4" />
                自动识别
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <h3 className="font-semibold">
                {editingId ? '编辑工作流' : '添加工作流'}
              </h3>

              <div className="space-y-2">
                <Label>工作流名称</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="如：一键爆款改写"
                />
              </div>

              <div className="space-y-2">
                <Label>描述</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="工作流描述..."
                />
              </div>

              <div className="space-y-2">
                <Label>Coze工作流ID</Label>
                <Input
                  value={formData.workflowId}
                  onChange={(e) => setFormData({ ...formData, workflowId: e.target.value })}
                  placeholder="如：7532436429864402987"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label>输入参数</Label>
                  <Button type="button" variant="outline" size="sm" onClick={addParameter}>
                    <Plus className="mr-2 h-4 w-4" />
                    添加参数
                  </Button>
                </div>
                {formData.parameters.map((param, index) => (
                  <div key={index} className="flex gap-2 items-start border p-3 rounded">
                    <div className="flex-1 space-y-2">
                      <Input
                        placeholder="参数名（如：input）"
                        value={param.name}
                        onChange={(e) => updateParameter(index, 'name', e.target.value)}
                      />
                      <Input
                        placeholder="显示名称（如：输入内容）"
                        value={param.label}
                        onChange={(e) => updateParameter(index, 'label', e.target.value)}
                      />
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeParameter(index)}
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <Switch
                  checked={formData.isActive}
                  onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                />
                <Label>启用工作流</Label>
              </div>

              <div className="flex gap-2">
                <Button onClick={handleSubmit} disabled={loading}>
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  保存
                </Button>
                <Button variant="outline" onClick={() => setShowForm(false)}>
                  取消
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {initialLoading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
          <span className="ml-2 text-slate-600">加载中...</span>
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>名称</TableHead>
              <TableHead>Coze ID</TableHead>
              <TableHead>参数</TableHead>
              <TableHead>状态</TableHead>
              <TableHead>操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {workflows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-slate-500 py-8">
                  暂无工作流，点击上方"添加工作流"按钮创建
                </TableCell>
              </TableRow>
            ) : (
              workflows.map((workflow) => (
                <TableRow key={workflow.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{workflow.name}</div>
                      <div className="text-sm text-slate-500">{workflow.description}</div>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-sm">
                    {workflow.workflowId}
                  </TableCell>
                  <TableCell>
                    {workflow.parameters?.map(p => p.label || p.name).join(', ') || '-'}
                  </TableCell>
                  <TableCell>
                    <span className={workflow.isActive ? 'text-green-600' : 'text-slate-400'}>
                      {workflow.isActive ? '启用' : '禁用'}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(workflow)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(workflow.id)}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
