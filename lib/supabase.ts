import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_KEY;

// 检查环境变量是否设置
if (!supabaseUrl || !supabaseKey) {
  console.error('Supabase 环境变量未设置:', {
    url: supabaseUrl ? '已设置' : '未设置',
    key: supabaseKey ? '已设置' : '未设置',
  });
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseKey || 'placeholder-key'
);

// 用户相关操作
export async function getUser(email: string) {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('email', email)
    .single();
  
  if (error) {
    console.error('获取用户失败:', error);
    return null;
  }
  return data;
}

export async function setUser(email: string, userData: any) {
  const { data, error } = await supabase
    .from('users')
    .upsert({ email, ...userData })
    .select();
  
  if (error) {
    console.error('设置用户失败:', error);
    return null;
  }
  return data;
}

// 邀请码相关操作
export async function getInviteCode(code: string) {
  const { data, error } = await supabase
    .from('invite_codes')
    .select('*')
    .eq('code', code)
    .single();
  
  if (error) {
    console.error('获取邀请码失败:', error);
    return null;
  }
  return data;
}

export async function setInviteCode(code: string, data: any) {
  const { error } = await supabase
    .from('invite_codes')
    .upsert({ code, ...data });
  
  if (error) {
    console.error('设置邀请码失败:', error);
    return null;
  }
  return data;
}

export async function getAllInviteCodes() {
  const { data, error } = await supabase
    .from('invite_codes')
    .select('*');
  
  if (error) {
    console.error('获取邀请码列表失败:', error);
    return [];
  }
  return data || [];
}

// 工作流相关操作
export async function getWorkflow(id: string) {
  const { data, error } = await supabase
    .from('workflows')
    .select('*')
    .eq('id', id)
    .single();
  
  if (error) {
    console.error('获取工作流失败:', error);
    return null;
  }
  return data;
}

export async function setWorkflow(id: string, data: any) {
  const { error } = await supabase
    .from('workflows')
    .upsert({ id, ...data });
  
  if (error) {
    console.error('设置工作流失败:', error);
    return null;
  }
  return data;
}

export async function getAllWorkflows() {
  const { data, error } = await supabase
    .from('workflows')
    .select('*');
  
  if (error) {
    console.error('获取工作流列表失败:', error);
    return [];
  }
  return data || [];
}

export async function deleteWorkflow(id: string) {
  const { error } = await supabase
    .from('workflows')
    .delete()
    .eq('id', id);
  
  if (error) {
    console.error('删除工作流失败:', error);
    return false;
  }
  return true;
}

// 验证码相关操作
export async function setVerificationCode(email: string, code: string) {
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();
  const { error } = await supabase
    .from('verification_codes')
    .upsert({ email, code, expires_at: expiresAt });
  
  if (error) {
    console.error('设置验证码失败:', error);
    return false;
  }
  return true;
}

export async function getVerificationCode(email: string) {
  const { data, error } = await supabase
    .from('verification_codes')
    .select('*')
    .eq('email', email)
    .single();
  
  if (error) {
    console.error('获取验证码失败:', error);
    return null;
  }
  return data;
}

// 登录限流相关操作
export async function getLoginAttempts(key: string) {
  const { data, error } = await supabase
    .from('login_attempts')
    .select('*')
    .eq('key', key)
    .single();
  
  if (error) {
    console.error('获取登录尝试失败:', error);
    return null;
  }
  return data;
}

export async function setLoginAttempts(key: string, data: any) {
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();
  const { error } = await supabase
    .from('login_attempts')
    .upsert({ key, ...data, expires_at: expiresAt });
  
  if (error) {
    console.error('设置登录尝试失败:', error);
    return false;
  }
  return true;
}

// 试用时间相关操作
export async function getTrialStatus(email: string) {
  const { data, error } = await supabase
    .from('trial_status')
    .select('*')
    .eq('email', email)
    .single();
  
  if (error) {
    console.error('获取试用状态失败:', error);
    return null;
  }
  return data;
}

export async function setTrialStatus(email: string, data: any) {
  const { error } = await supabase
    .from('trial_status')
    .upsert({ email, ...data });
  
  if (error) {
    console.error('设置试用状态失败:', error);
    return false;
  }
  return true;
}