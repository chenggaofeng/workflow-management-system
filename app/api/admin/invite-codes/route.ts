import { NextResponse } from 'next/server';
import { generateInviteCode } from '@/lib/auth';
import { getAllInviteCodes, setInviteCode } from '@/lib/supabase';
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

// 获取所有邀请码
export async function GET(request: Request) {
  const admin = await verifyAdmin(request);
  if (!admin) {
    return NextResponse.json(
      { error: '无权限访问' },
      { status: 403 }
    );
  }
  
  try {
    const codes = await getAllInviteCodes();
    return NextResponse.json({ codes });
  } catch (error) {
    return NextResponse.json(
      { error: '服务器错误' },
      { status: 500 }
    );
  }
}

// 创建邀请码
export async function POST(request: Request) {
  const admin = await verifyAdmin(request);
  if (!admin) {
    return NextResponse.json(
      { error: '无权限访问' },
      { status: 403 }
    );
  }
  
  try {
    const { maxUses = 1, durationDays = 7 } = await request.json();
    const code = generateInviteCode();
    
    await setInviteCode(code, {
      code,
      maxUses,
      usedCount: 0,
      durationDays,
      isActive: true,
      createdBy: admin.email,
      createdAt: Date.now(),
    });
    
    return NextResponse.json({
      message: '邀请码创建成功',
      code,
    });
  } catch (error) {
    return NextResponse.json(
      { error: '服务器错误' },
      { status: 500 }
    );
  }
}
