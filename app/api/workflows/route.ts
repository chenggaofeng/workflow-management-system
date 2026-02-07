import { NextResponse } from 'next/server';
import { getAllWorkflows, getTrialStatus } from '@/lib/supabase';
import { verifyToken } from '@/lib/auth';

interface TrialData {
  startAt: number;
  duration: number;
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
  // 管理员无限制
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
  
  return { valid: true, endTime };
}

// 获取启用的工作流列表
export async function GET(request: Request) {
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
    
    const workflows = await getAllWorkflows();
    const activeWorkflows = workflows.filter((w: any) => w.isActive);
    
    return NextResponse.json({ 
      workflows: activeWorkflows,
      trialEndTime: trialCheck.endTime,
    });
  } catch (error) {
    return NextResponse.json(
      { error: '服务器错误' },
      { status: 500 }
    );
  }
}
