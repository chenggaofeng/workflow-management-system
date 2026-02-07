import { supabase } from './supabase';

interface AttemptData {
  count: number;
  reset_at: number;
}

// IP级限流：5分钟内最多5次登录尝试
export async function checkIPRateLimit(ip: string): Promise<{ allowed: boolean; message?: string }> {
  const key = `ip:${ip}`;
  const { data: attempts, error } = await supabase
    .from('login_attempts')
    .select('*')
    .eq('key', key)
    .single();
  
  if (error || !attempts) {
    return { allowed: true };
  }
  
  if (attempts.count >= 5) {
    const timeLeft = Math.ceil((attempts.reset_at - Date.now()) / 1000 / 60);
    return {
      allowed: false,
      message: `登录次数过多，请${timeLeft}分钟后再试`,
    };
  }
  
  return { allowed: true };
}

export async function recordIPAttempt(ip: string) {
  const key = `ip:${ip}`;
  const { data: attempts, error } = await supabase
    .from('login_attempts')
    .select('*')
    .eq('key', key)
    .single();
  
  if (error || !attempts) {
    await supabase
      .from('login_attempts')
      .upsert({ key, count: 1, reset_at: new Date(Date.now() + 5 * 60 * 1000).toISOString() });
  } else {
    await supabase
      .from('login_attempts')
      .upsert({ key, count: attempts.count + 1, reset_at: attempts.reset_at });
  }
}

// 账号级限流：5分钟内最多3次失败尝试
export async function checkAccountRateLimit(email: string): Promise<{ allowed: boolean; message?: string }> {
  const key = `account:${email}`;
  const { data: attempts, error } = await supabase
    .from('login_attempts')
    .select('*')
    .eq('key', key)
    .single();
  
  if (error || !attempts) {
    return { allowed: true };
  }
  
  if (attempts.count >= 3) {
    const timeLeft = Math.ceil((attempts.reset_at - Date.now()) / 1000 / 60);
    return {
      allowed: false,
      message: `该账号登录失败次数过多，请${timeLeft}分钟后再试`,
    };
  }
  
  return { allowed: true };
}

export async function recordAccountAttempt(email: string) {
  const key = `account:${email}`;
  const { data: attempts, error } = await supabase
    .from('login_attempts')
    .select('*')
    .eq('key', key)
    .single();
  
  if (error || !attempts) {
    await supabase
      .from('login_attempts')
      .upsert({ key, count: 1, reset_at: new Date(Date.now() + 5 * 60 * 1000).toISOString() });
  } else {
    await supabase
      .from('login_attempts')
      .upsert({ key, count: attempts.count + 1, reset_at: attempts.reset_at });
  }
}

export async function clearAccountAttempts(email: string) {
  const key = `account:${email}`;
  await supabase
    .from('login_attempts')
    .delete()
    .eq('key', key);
}