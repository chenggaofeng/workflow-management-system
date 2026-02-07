import { NextResponse } from 'next/server';
import { getWorkflow, getTrialStatus } from '@/lib/supabase';
import { verifyToken } from '@/lib/auth';
import { runWorkflow } from '@/lib/coze';

interface TrialData {
  startAt: number;
  duration: number;
}

interface WorkflowData {
  id: string;
  name: string;
  workflowId: string;
  isActive: boolean;
}

// 验证用户Token
async function verifyUser(request: Request) {
  const authHeader = request.headers.get('authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    return null;
  }
  
  const token = authHeader.substring(7);
  const decoded = verifyToken(token);
  
  if (!decoded) {
    return null;
  }
  
  return decoded;
}

// 检查试用状态
async function checkTrialStatus(email: string, role: string) {
  if (role === 'ADMIN') {
    return { valid: true };
  }
  
  const trial = await getTrialStatus(email) as TrialData | null;
  if (!trial) {
    return { valid: false, message: '未找到试用信息' };
  }
  
  const now = Date.now();
  const endTime = trial.startAt + trial.duration;
  
  if (now > endTime) {
    return { valid: false, message: '试用已过期' };
  }
  
  return { valid: true };
}

// 运行工作流
export async function POST(request: Request) {
  const user = await verifyUser(request);
  if (!user) {
    return NextResponse.json(
      { error: '请先登录' },
      { status: 401 }
    );
  }
  
  try {
    // 检查试用状态
    const trialCheck = await checkTrialStatus(user.email, user.role);
    if (!trialCheck.valid) {
      return NextResponse.json(
        { error: trialCheck.message },
        { status: 403 }
      );
    }
    
    const { workflowId, parameters } = await request.json();
    
    if (!workflowId || !parameters) {
      return NextResponse.json(
        { error: '缺少必要参数' },
        { status: 400 }
      );
    }
    
    // 获取工作流配置
    const workflow = await getWorkflow(workflowId) as WorkflowData | null;
    if (!workflow || !workflow.isActive) {
      return NextResponse.json(
        { error: '工作流不存在或未启用' },
        { status: 404 }
      );
    }
    
    // 调用Coze工作流
    const result = await runWorkflow(workflow.workflowId, parameters);
    
    if (!result.success) {
      return NextResponse.json(
        { error: '工作流执行失败' },
        { status: 500 }
      );
    }
    
    return NextResponse.json({
      message: '执行成功',
      data: result.data,
    });
  } catch (error) {
    console.error('运行工作流错误:', error);
    return NextResponse.json(
      { error: '服务器错误' },
      { status: 500 }
    );
  }
}
