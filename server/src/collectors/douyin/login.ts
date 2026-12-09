import type { Page } from 'puppeteer-core';
import { eventBus } from '../../events';
import { logger } from '../../logger';
import { ensureChrome, sleep } from '../chrome';

export interface DouyinLoginState {
  loggedIn: boolean;
  blocked: boolean;
  url: string;
}

const BLOCK_TEXT_PATTERN = /请完成下列验证|安全验证|访问过于频繁|滑动验证|人机验证/;

// In-page scripts are passed as strings so the TypeScript runner cannot inject helpers into the browser context.
const BLOCK_SCRIPT = `(() => {
  const nodes = Array.from(document.querySelectorAll('[id*="captcha"], [class*="captcha"], [data-e2e*="verify"]'))
    .filter((element) => !/nocaptcha/i.test(element.id + ' ' + String(element.className)))
    .filter((element) => {
      const rect = element.getBoundingClientRect();
      return rect.width > 40 && rect.height > 40;
    });
  return {
    text: document.body ? document.body.innerText : '',
    url: location.href,
    hasCaptchaNode: nodes.length > 0,
  };
})()`;

const LOGIN_PANEL_SCRIPT = `Boolean(document.querySelector('[data-e2e="login-panel"], [class*="login-panel"], [id*="login"]'))`;

export async function detectBlock(page: Page): Promise<boolean> {
  const info = (await page.evaluate(BLOCK_SCRIPT)) as { text: string; url: string; hasCaptchaNode: boolean };
  return info.hasCaptchaNode || BLOCK_TEXT_PATTERN.test(info.text) || /verify|captcha|sec_verify/i.test(info.url);
}

export async function probeLogin(page: Page): Promise<DouyinLoginState> {
  await page.goto('https://www.douyin.com/', { waitUntil: 'domcontentloaded', timeout: 30_000 });
  await sleep(1500);

  const cookies = await page.cookies('https://www.douyin.com');
  const hasSession = cookies.some((cookie) => ['sessionid', 'sid_tt', 'sessionid_ss'].includes(cookie.name));
  const hasLoginPanel = (await page.evaluate(LOGIN_PANEL_SCRIPT)) as boolean;
  const blocked = await detectBlock(page);

  return {
    loggedIn: hasSession && !hasLoginPanel,
    blocked,
    url: page.url(),
  };
}

export async function openLoginWindow(): Promise<void> {
  const browser = await ensureChrome('douyin');
  const page = await browser.newPage();
  await page.goto('https://www.douyin.com/', { waitUntil: 'domcontentloaded', timeout: 30_000 });
  await page.bringToFront();
  logger.info('opened host login window');
  eventBus.publish({
    type: 'host.guidance',
    ts: new Date().toISOString(),
    action: 'douyin-login',
    message: '已在宿主机打开专用 Chrome 窗口，请在窗口内完成扫码登录。',
    status: 'waiting',
  });
}

export function publishGuidanceDone(): void {
  eventBus.publish({
    type: 'host.guidance',
    ts: new Date().toISOString(),
    action: 'douyin-login',
    message: '登录已完成',
    status: 'done',
  });
}
