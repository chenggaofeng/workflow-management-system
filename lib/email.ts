import { Resend } from 'resend';

const RESEND_API_KEY = process.env.RESEND_API_KEY;
const FROM_EMAIL = process.env.FROM_EMAIL || 'noreply@example.com';

// 只在有 API Key 时初始化 Resend
const resend = RESEND_API_KEY ? new Resend(RESEND_API_KEY) : null;

export async function sendVerificationCode(email: string, code: string) {
  // 如果没有配置 Resend，直接返回成功（开发环境）
  if (!resend) {
    console.log(`[开发模式] 验证码 ${code} 已发送到 ${email}`);
    return { success: true };
  }

  try {
    await resend.emails.send({
      from: FROM_EMAIL,
      to: email,
      subject: '验证码 - IP打造工具箱',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">IP打造工具箱</h2>
          <p>您的验证码是：</p>
          <div style="background: #f5f5f5; padding: 20px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 5px; margin: 20px 0;">
            ${code}
          </div>
          <p style="color: #666;">验证码5分钟内有效，请勿泄露给他人。</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
          <p style="color: #999; font-size: 12px;">如非本人操作，请忽略此邮件。</p>
        </div>
      `,
    });
    return { success: true };
  } catch (error) {
    console.error('发送邮件失败:', error);
    return { success: false, error };
  }
}
