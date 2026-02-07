import { NextResponse } from 'next/server';
import { kv } from '@vercel/kv';
import { generateVerificationCode } from '@/lib/auth';
import { sendVerificationCode } from '@/lib/email';

export async function POST(request: Request) {
  try {
    const { email, captchaId, captchaCode } = await request.json();
    
    if (!email || !captchaId || !captchaCode) {
      return NextResponse.json(
        { error: '请填写完整信息' },
        { status: 400 }
      );
    }
    
    // 验证图形验证码
    const storedCaptcha = await kv.get(`captcha:${captchaId}`);
    if (!storedCaptcha || storedCaptcha !== captchaCode.toLowerCase()) {
      return NextResponse.json(
        { error: '图形验证码错误或已过期' },
        { status: 400 }
      );
    }
    
    // 生成邮箱验证码
    const code = generateVerificationCode();
    await kv.set(`verify:${email}`, code, { ex: 300 });
    
    // 发送邮件
    const result = await sendVerificationCode(email, code);
    if (!result.success) {
      return NextResponse.json(
        { error: '发送邮件失败，请稍后重试' },
        { status: 500 }
      );
    }
    
    return NextResponse.json({
      message: '验证码已发送',
    });
  } catch (error) {
    console.error('发送验证码错误:', error);
    return NextResponse.json(
      { error: '服务器错误' },
      { status: 500 }
    );
  }
}
