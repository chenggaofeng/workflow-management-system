import { getLoginAttempts, setLoginAttempts } from './kv';

interface AttemptData {
  count: number;
  resetAt: number;
}

// IP级限流：5分钟内最多5次登录尝试
export async function checkIPRateLimit(ip: string): Promise<{ allowed: boolean; message?: string }> {
  const key = `ip:${ip}`;
  const attempts = await getLoginAttempts(key) as AttemptData | null;
  
  if (attempts && attempts.count >= 5) {
    const timeLeft = Math.ceil((attempts.resetAt - Date.now()) / 1000 / 60);
    return {
      allowed: false,
      message: `登录次数过多，请${timeLeft}分钟后再试`,
    };
  }
  
  return { allowed: true };
}

export async function recordIPAttempt(ip: string) {
  const key = `ip:${ip}`;
  const attempts = await getLoginAttempts(key) as AttemptData | null;
  
  if (!attempts) {
    await setLoginAttempts(key, {
      count: 1,
      resetAt: Date.now() + 5 * 60 * 1000, // 5分钟后重置
    });
  } else {
    await setLoginAttempts(key, {
      count: attempts.count + 1,
      resetAt: attempts.resetAt,
    });
  }
}

// 账号级限流：5分钟内最多3次失败尝试
export async function checkAccountRateLimit(email: string): Promise<{ allowed: boolean; message?: string }> {
  const key = `account:${email}`;
  const attempts = await getLoginAttempts(key) as AttemptData | null;
  
  if (attempts && attempts.count >= 3) {
    const timeLeft = Math.ceil((attempts.resetAt - Date.now()) / 1000 / 60);
    return {
      allowed: false,
      message: `该账号登录失败次数过多，请${timeLeft}分钟后再试`,
    };
  }
  
  return { allowed: true };
}

export async function recordAccountAttempt(email: string) {
  const key = `account:${email}`;
  const attempts = await getLoginAttempts(key) as AttemptData | null;
  
  if (!attempts) {
    await setLoginAttempts(key, {
      count: 1,
      resetAt: Date.now() + 5 * 60 * 1000, // 5分钟后重置
    });
  } else {
    await setLoginAttempts(key, {
      count: attempts.count + 1,
      resetAt: attempts.resetAt,
    });
  }
}

export async function clearAccountAttempts(email: string) {
  const key = `account:${email}`;
  // 登录成功后清除失败记录
  await setLoginAttempts(key, null);
}
