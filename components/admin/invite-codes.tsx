'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Plus, Copy, Check } from 'lucide-react';

interface InviteCode {
  code: string;
  maxUses: number;
  usedCount: number;
  durationDays: number;
  isActive: boolean;
  createdAt: number;
}

const DURATION_OPTIONS = [
  { value: 7, label: '7天' },
  { value: 30, label: '30天' },
  { value: 90, label: '90天' },
  { value: 365, label: '365天' },
];

export function InviteCodesManager({ token }: { token: string }) {
  const [codes, setCodes] = useState<InviteCode[]>([]);
  const [maxUses, setMaxUses] = useState(1);
  const [durationDays, setDurationDays] = useState(7);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copiedCode, setCopiedCode] = useState('');

  useEffect(() => {
    fetchCodes();
  }, []);

  const fetchCodes = async () => {
    try {
      const res = await fetch('/api/admin/invite-codes', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      const data = await res.json();
      setCodes(data.codes || []);
    } catch (error) {
      console.error('获取邀请码失败:', error);
    }
  };

  const createCode = async () => {
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/admin/invite-codes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ maxUses, durationDays }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || '创建失败');
      } else {
        fetchCodes();
        setMaxUses(1);
        setDurationDays(7);
      }
    } catch (error) {
      setError('网络错误');
    } finally {
      setLoading(false);
    }
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(''), 2000);
  };

  return (
    <div className="space-y-6">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="flex gap-4 items-end">
        <div className="flex-1">
          <Label htmlFor="maxUses">最大使用次数</Label>
          <Input
            id="maxUses"
            type="number"
            min={1}
            value={maxUses}
            onChange={(e) => setMaxUses(parseInt(e.target.value) || 1)}
          />
        </div>
        <div className="flex-1">
          <Label htmlFor="duration">使用时长</Label>
          <Select value={durationDays.toString()} onValueChange={(v) => setDurationDays(parseInt(v))}>
            <SelectTrigger>
              <SelectValue placeholder="选择时长" />
            </SelectTrigger>
            <SelectContent>
              {DURATION_OPTIONS.map((option) => (
                <SelectItem key={option.value} value={option.value.toString()}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button onClick={createCode} disabled={loading}>
          {loading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Plus className="mr-2 h-4 w-4" />
          )}
          创建邀请码
        </Button>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>邀请码</TableHead>
            <TableHead>使用次数</TableHead>
            <TableHead>时长</TableHead>
            <TableHead>状态</TableHead>
            <TableHead>创建时间</TableHead>
            <TableHead>操作</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {codes.map((code) => (
            <TableRow key={code.code}>
              <TableCell className="font-mono">{code.code}</TableCell>
              <TableCell>
                {code.usedCount} / {code.maxUses}
              </TableCell>
              <TableCell>{code.durationDays}天</TableCell>
              <TableCell>
                <span className={code.isActive ? 'text-green-600' : 'text-red-600'}>
                  {code.isActive ? '有效' : '无效'}
                </span>
              </TableCell>
              <TableCell>
                {new Date(code.createdAt).toLocaleDateString()}
              </TableCell>
              <TableCell>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyCode(code.code)}
                >
                  {copiedCode === code.code ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
