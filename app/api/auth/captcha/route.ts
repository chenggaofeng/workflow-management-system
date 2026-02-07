import { NextResponse } from 'next/server';
import { generateCaptcha } from '@/lib/captcha';
import { supabase } from '@/lib/supabase';

export async function GET() {
  const { code, image } = generateCaptcha();
  const captchaId = Math.random().toString(36).substring(2, 15);
  
  // 存储验证码，5分钟过期
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();
  await supabase
    .from('captcha_codes')
    .upsert({ id: captchaId, code, expires_at: expiresAt });
  
  return NextResponse.json({
    captchaId,
    image,
  });
}
