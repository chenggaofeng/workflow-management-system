import { NextResponse } from 'next/server';
import { getAllWorkflows, setWorkflow, deleteWorkflow } from '@/lib/supabase';
import { verifyToken } from '@/lib/auth';

// 验证管理员权限
async function verifyAdmin(request: Request) {
  const authHeader = request.headers.get('authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    return null;
  }
  
  const token = authHeader.substring(7);
  const decoded = verifyToken(token);
  
  if (!decoded || decoded.role !== 'ADMIN') {
    return null;
  }
  
  return decoded;
}

// 获取所有工作流
export async function GET(request: Request) {
  const admin = await verifyAdmin(request);
  if (!admin) {
    return NextResponse.json(
      { error: '无权限访问' },
      { status: 403 }
    );
  }
  
  try {
    const workflows = await getAllWorkflows();
    return NextResponse.json({ workflows });
  } catch (error) {
    return NextResponse.json(
      { error: '服务器错误' },
      { status: 500 }
    );
  }
}

// 创建或更新工作流
export async function POST(request: Request) {
  const admin = await verifyAdmin(request);
  if (!admin) {
    return NextResponse.json(
      { error: '无权限访问' },
      { status: 403 }
    );
  }
  
  try {
    const { id, name, description, workflowId, parameters, isActive } = await request.json();
    
    const workflowData = {
      id: id || Date.now().toString(),
      name,
      description,
      workflowId,
      parameters,
      isActive: isActive ?? false,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    
    await setWorkflow(workflowData.id, workflowData);
    
    return NextResponse.json({
      message: id ? '工作流更新成功' : '工作流创建成功',
      workflow: workflowData,
    });
  } catch (error) {
    return NextResponse.json(
      { error: '服务器错误' },
      { status: 500 }
    );
  }
}

// 删除工作流
export async function DELETE(request: Request) {
  const admin = await verifyAdmin(request);
  if (!admin) {
    return NextResponse.json(
      { error: '无权限访问' },
      { status: 403 }
    );
  }
  
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) {
      return NextResponse.json(
        { error: '缺少工作流ID' },
        { status: 400 }
      );
    }
    
    await deleteWorkflow(id);
    
    return NextResponse.json({
      message: '工作流删除成功',
    });
  } catch (error) {
    return NextResponse.json(
      { error: '服务器错误' },
      { status: 500 }
    );
  }
}
