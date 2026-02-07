-- 创建管理员账号
-- 邮箱: 347800708@qq.com
-- 密码: WH,djdl99 (已哈希)
-- 角色: ADMIN

INSERT INTO users (email, password, role, created_at, invite_code) 
VALUES (
  '347800708@qq.com',
  '$2b$10$9FMO.5GamIAJ9WWsnPDMre38nmoYLpNA/ZzB5t38wcdw1bRE/HDJ2',
  'ADMIN',
  EXTRACT(EPOCH FROM NOW()) * 1000,
  'system'
)
ON CONFLICT (email) DO UPDATE SET
  password = EXCLUDED.password,
  role = 'ADMIN';

-- 验证插入结果
SELECT * FROM users WHERE email = '347800708@qq.com';