import { NextResponse } from 'next/server';
import { verifyPassword, generateToken } from '@/lib/auth';
import { getUser } from '@/lib/supabase';
import { checkIPRateLimit, checkAccountRateLimit, recordIPAttempt, recordAccountAttempt, clearAccountAttempts } from '@/lib/rate-limit-supabase';
import { supabase } from '@/lib/supabase';

interface UserData {
  email: string;
  password: string;
  role: string;
}

export async function POST(request: Request) {
  try {
    const { email, password, captchaId, captchaCode } = await request.json();
    
    if (!email || !password || !captchaId || !captchaCode) {
      return NextResponse.json(
        { error: '请填写完整信息' },
        { status: 400 }
      );
    }
    
    // 验证图形验证码
    const { data: captchaData, error: captchaError } = await supabase
      .from('captcha_codes')
      .select('*')
      .eq('id', captchaId)
      .single();
    
    if (captchaError || !captchaData || captchaData.code !== captchaCode.toLowerCase()) {
      return NextResponse.json(
        { error: '图形验证码错误或已过期' },
        { status: 400 }
      );
    }
    
    // 获取IP地址
    const ip = request.headers.get('x-forwarded-for') || 'unknown';
    
    // IP级限流检查
    const ipCheck = await checkIPRateLimit(ip);
    if (!ipCheck.allowed) {
      return NextResponse.json(
        { error: ipCheck.message },
        { status: 429 }
      );
    }
    
    // 账号级限流检查
    const accountCheck = await checkAccountRateLimit(email);
    if (!accountCheck.allowed) {
      return NextResponse.json(
        { error: accountCheck.message },
        { status: 429 }
      );
    }
    
    // 查找用户
    const user = await getUser(email) as UserData | null;
    if (!user) {
      await recordIPAttempt(ip);
      await recordAccountAttempt(email);
      return NextResponse.json(
        { error: '邮箱或密码错误' },
        { status: 400 }
      );
    }
    
    // 验证密码
    const isValid = verifyPassword(password, user.password);
    if (!isValid) {
      await recordIPAttempt(ip);
      await recordAccountAttempt(email);
      return NextResponse.json(
        { error: '邮箱或密码错误' },
        { status: 400 }
      );
    }
    
    // 登录成功，清除失败记录
    await clearAccountAttempts(email);
    
    // 生成Token
    const token = generateToken({
      email: user.email,
      role: user.role,
    });
    
    return NextResponse.json({
      message: '登录成功',
      token,
      user: {
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('登录错误:', error);
    return NextResponse.json(
      { error: '服务器错误' },
      { status: 500 }
    );
  }
}
