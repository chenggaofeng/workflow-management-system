import { NextResponse } from 'next/server';
import { generateCaptcha } from '@/lib/captcha';
import { kv } from '@vercel/kv';

export async function GET() {
  const { code, image } = generateCaptcha();
  const captchaId = Math.random().toString(36).substring(2, 15);
  
  // 存储验证码，5分钟过期
  await kv.set(`captcha:${captchaId}`, code, { ex: 300 });
  
  return NextResponse.json({
    captchaId,
    image,
  });
}
