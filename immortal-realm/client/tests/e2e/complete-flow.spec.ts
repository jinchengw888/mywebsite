import { test, expect } from '@playwright/test';

test.describe('完整游戏流程测试', () => {
  const testEmail = `test${Date.now()}@game.com`;
  const testPassword = 'Test123456';
  const characterName = `测试角色${Date.now()}`;

  test('1. 用户注册', async ({ page }) => {
    await page.goto('/login');
    
    // 点击注册
    await page.click('text=没有账号？立即注册');
    
    // 填写注册信息
    await page.fill('input[type="email"]', testEmail);
    await page.fill('input[type="password"]', testPassword);
    
    // 提交注册
    await page.click('button[type="submit"]');
    
    // 等待跳转
    await page.waitForURL('/city', { timeout: 5000 });
    
    // 截图
    await page.screenshot({ path: 'test-results/01-register.png' });
  });

  test('2. 创建角色', async ({ page }) => {
    // 先登录
    await page.goto('/login');
    await page.fill('input[type="email"]', testEmail);
    await page.fill('input[type="password"]', testPassword);
    await page.click('button[type="submit"]');
    
    // 进入角色创建
    await page.goto('/create-character');
    
    // 步骤1: 选择种族
    await page.click('.race-card:has-text("凡民")');
    await page.click('.next-btn');
    await page.screenshot({ path: 'test-results/02-select-race.png' });
    
    // 步骤2: 选择性别
    await page.click('.gender-card:has-text("男性")');
    await page.click('.next-btn');
    await page.screenshot({ path: 'test-results/03-select-gender.png' });
    
    // 步骤3: 选择门派
    await page.click('.sect-card:has-text("剑心派")');
    await page.click('.next-btn');
    await page.screenshot({ path: 'test-results/04-select-sect.png' });
    
    // 步骤4: 外观
    await page.click('.next-btn');
    await page.screenshot({ path: 'test-results/05-appearance.png' });
    
    // 步骤5: 输入名字
    await page.fill('.name-input', characterName);
    await page.screenshot({ path: 'test-results/06-enter-name.png' });
    await page.click('.create-btn');
    
    // 验证跳转到城市
    await page.waitForURL('/city', { timeout: 5000 });
    await page.screenshot({ path: 'test-results/07-city.png' });
    
    expect(page.url()).toContain('/city');
  });

  test('3. 降魔任务流程', async ({ page }) => {
    // 登录
    await page.goto('/login');
    await page.fill('input[type="email"]', testEmail);
    await page.fill('input[type="password"]', testPassword);
    await page.click('button[type="submit"]');
    
    // 进入降魔任务
    await page.goto('/exorcism');
    await page.screenshot({ path: 'test-results/08-exorcism.png' });
    
    // 检查进度显示
    await expect(page.locator('.progress-card')).toBeVisible();
    
    // 检查轮次卡片
    const roundCards = page.locator('.round-card');
    await expect(roundCards).toHaveCount(3);
    
    await page.screenshot({ path: 'test-results/09-exorcism-progress.png' });
  });

  test('4. 每日任务流程', async ({ page }) => {
    // 登录
    await page.goto('/login');
    await page.fill('input[type="email"]', testEmail);
    await page.fill('input[type="password"]', testPassword);
    await page.click('button[type="submit"]');
    
    // 进入每日任务
    await page.goto('/daily');
    await page.screenshot({ path: 'test-results/10-daily.png' });
    
    // 检查进度显示
    await expect(page.locator('.kill-counter')).toBeVisible();
    
    // 检查奖励卡片
    const rewardCards = page.locator('.reward-card');
    await expect(rewardCards).toHaveCount(5);
    
    await page.screenshot({ path: 'test-results/11-daily-rewards.png' });
  });

  test('5. 怒气条组件测试', async ({ page }) => {
    // 登录
    await page.goto('/login');
    await page.fill('input[type="email"]', testEmail);
    await page.fill('input[type="password"]', testPassword);
    await page.click('button[type="submit"]');
    
    // 进入战斗页面（如果有）
    await page.goto('/battle');
    
    // 检查怒气条是否存在
    const rageBar = page.locator('.rage-bar-container');
    if (await rageBar.isVisible()) {
      await page.screenshot({ path: 'test-results/12-rage-bar.png' });
    }
  });
});

test.describe('API 端点测试', () => {
  test('测试降魔任务 API', async ({ request }) => {
    // 注册
    const registerResponse = await request.post('http://localhost:3000/api/auth/register', {
      data: {
        email: `api-test-${Date.now()}@game.com`,
        password: 'Test123456',
      },
    });
    
    expect(registerResponse.ok()).toBeTruthy();
    const registerData = await registerResponse.json();
    const token = registerData.access_token;
    
    // 测试降魔进度
    const progressResponse = await request.get('http://localhost:3000/api/exorcism/progress', {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    
    expect(progressResponse.ok()).toBeTruthy();
    const progressData = await progressResponse.json();
    expect(progressData).toHaveProperty('completedRounds');
  });

  test('测试每日任务 API', async ({ request }) => {
    // 注册
    const registerResponse = await request.post('http://localhost:3000/api/auth/register', {
      data: {
        email: `api-test-daily-${Date.now()}@game.com`,
        password: 'Test123456',
      },
    });
    
    const registerData = await registerResponse.json();
    const token = registerData.access_token;
    
    // 测试每日进度
    const progressResponse = await request.get('http://localhost:3000/api/daily/progress', {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    
    expect(progressResponse.ok()).toBeTruthy();
    const progressData = await progressResponse.json();
    expect(progressData).toHaveProperty('wildKills');
  });
});
