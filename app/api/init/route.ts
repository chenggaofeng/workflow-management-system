import { NextResponse } from 'next/server';
import { hashPassword } from '@/lib/auth';
import { setUser } from '@/lib/kv';

export async function POST() {
  try {
    const adminEmail = process.env.ADMIN_EMAIL || '347800708@qq.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'WH,djdl99';
    
    // 创建管理员账号
    const hashedPassword = hashPassword(adminPassword);
    await setUser(adminEmail, {
      email: adminEmail,
      password: hashedPassword,
      role: 'ADMIN',
      createdAt: Date.now(),
    });
    
    return NextResponse.json({
      message: '初始化成功',
      adminEmail,
    });
  } catch (error) {
    console.error('初始化错误:', error);
    return NextResponse.json(
      { error: '初始化失败' },
      { status: 500 }
    );
  }
}
