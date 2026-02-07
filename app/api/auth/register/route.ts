import { NextResponse } from 'next/server';
import { hashPassword, generateToken } from '@/lib/auth';
import { getUser, setUser, getInviteCode, setInviteCode, setTrialStatus, getTrialStatus } from '@/lib/supabase';
import { supabase } from '@/lib/supabase';

interface InviteCodeData {
  code: string;
  maxUses: number;
  usedCount: number;
  durationDays: number;
  isActive: boolean;
}

interface TrialData {
  startAt: number;
  duration: number;
}

export async function POST(request: Request) {
  try {
    const { email, password, verifyCode, inviteCode } = await request.json();
    
    if (!email || !password || !verifyCode || !inviteCode) {
      return NextResponse.json(
        { error: '请填写完整信息' },
        { status: 400 }
      );
    }
    
    // 验证邮箱验证码
    const { data: verifyData, error: verifyError } = await supabase
      .from('verification_codes')
      .select('*')
      .eq('email', email)
      .single();
    
    if (verifyError || !verifyData || verifyData.code !== verifyCode.toUpperCase()) {
      return NextResponse.json(
        { error: '邮箱验证码错误或已过期' },
        { status: 400 }
      );
    }
    
    // 检查用户是否已存在
    const existingUser = await getUser(email);
    if (existingUser) {
      return NextResponse.json(
        { error: '该邮箱已注册' },
        { status: 400 }
      );
    }
    
    // 验证邀请码
    const inviteData = await getInviteCode(inviteCode) as InviteCodeData | null;
    if (!inviteData || !inviteData.isActive) {
      return NextResponse.json(
        { error: '邀请码无效' },
        { status: 400 }
      );
    }
    if (inviteData.usedCount >= inviteData.maxUses) {
      return NextResponse.json(
        { error: '邀请码已达使用上限' },
        { status: 400 }
      );
    }
    
    // 创建用户
    const hashedPassword = hashPassword(password);
    const userData = {
      email,
      password: hashedPassword,
      role: 'USER',
      createdAt: Date.now(),
      inviteCode,
    };
    
    await setUser(email, userData);
    
    // 计算试用时长（毫秒）
    const additionalDuration = (inviteData.durationDays || 7) * 24 * 60 * 60 * 1000;
    
    // 检查是否已有试用记录（叠加逻辑）
    const existingTrial = await getTrialStatus(email) as TrialData | null;
    let startAt: number;
    let duration: number;
    
    if (existingTrial) {
      // 已有试用记录，叠加时长
      const now = Date.now();
      const endTime = existingTrial.startAt + existingTrial.duration;
      
      if (now > endTime) {
        // 已过期，重新计算
        startAt = now;
        duration = additionalDuration;
      } else {
        // 未过期，叠加时长
        startAt = existingTrial.startAt;
        duration = existingTrial.duration + additionalDuration;
      }
    } else {
      // 新用户
      startAt = Date.now();
      duration = additionalDuration;
    }
    
    await setTrialStatus(email, {
      startAt,
      duration,
    });
    
    // 更新邀请码使用次数
    await setInviteCode(inviteCode, {
      ...inviteData,
      usedCount: inviteData.usedCount + 1,
    });
    
    // 生成Token
    const token = generateToken({
      email,
      role: 'USER',
    });
    
    return NextResponse.json({
      message: '注册成功',
      token,
      user: {
        email,
        role: 'USER',
      },
    });
  } catch (error) {
    console.error('注册错误:', error);
    return NextResponse.json(
      { error: '服务器错误' },
      { status: 500 }
    );
  }
}
