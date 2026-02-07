import { kv } from '@vercel/kv';

// 用户相关操作
export async function getUser(email: string) {
  return await kv.get(`user:${email}`);
}

export async function setUser(email: string, userData: any) {
  return await kv.set(`user:${email}`, userData);
}

// 邀请码相关操作
export async function getInviteCode(code: string) {
  return await kv.get(`invite:${code}`);
}

export async function setInviteCode(code: string, data: any) {
  return await kv.set(`invite:${code}`, data);
}

export async function getAllInviteCodes() {
  const keys = await kv.keys('invite:*');
  const codes = [];
  for (const key of keys) {
    const code = await kv.get(key);
    if (code) codes.push(code);
  }
  return codes;
}

// 工作流相关操作
export async function getWorkflow(id: string) {
  return await kv.get(`workflow:${id}`);
}

export async function setWorkflow(id: string, data: any) {
  return await kv.set(`workflow:${id}`, data);
}

export async function getAllWorkflows() {
  const keys = await kv.keys('workflow:*');
  const workflows = [];
  for (const key of keys) {
    const workflow = await kv.get(key);
    if (workflow) workflows.push(workflow);
  }
  return workflows;
}

export async function deleteWorkflow(id: string) {
  return await kv.del(`workflow:${id}`);
}

// 验证码相关操作
export async function setVerificationCode(email: string, code: string) {
  // 5分钟过期
  return await kv.set(`verify:${email}`, code, { ex: 300 });
}

export async function getVerificationCode(email: string) {
  return await kv.get(`verify:${email}`);
}

// 登录限流相关操作
export async function getLoginAttempts(key: string) {
  return await kv.get(`login_attempts:${key}`);
}

export async function setLoginAttempts(key: string, data: any) {
  // 15分钟过期
  return await kv.set(`login_attempts:${key}`, data, { ex: 900 });
}

// 试用时间相关操作
export async function getTrialStatus(email: string) {
  return await kv.get(`trial:${email}`);
}

export async function setTrialStatus(email: string, data: any) {
  return await kv.set(`trial:${email}`, data);
}
