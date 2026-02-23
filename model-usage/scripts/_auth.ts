import { chromium } from 'playwright';
import path from 'path';
import { fileURLToPath } from 'url';
import { mkdirSync, writeFileSync } from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const AUTH_DIR = path.join(__dirname, '.auth');

interface ServiceConfig {
  url: string;
  name: string;
  waitFor: string;
  extractToken: string; // JS expression to run in page context to get token
}

const SERVICES: Record<string, ServiceConfig> = {
  minimax: {
    url: 'https://platform.minimax.io/user-center/payment/coding-plan?cycle_type=1',
    name: 'MiniMax',
    waitFor: 'Current Usage',
    extractToken: `JSON.stringify({
      cookie: document.cookie.split(';').map(c => c.trim()).find(c => c.startsWith('HERTZ-SESSION='))?.split('=').slice(1).join('='),
      groupId: JSON.parse(localStorage.getItem('user_detail') || '{}').groups?.[0]
    })`,
  },
  zai: {
    url: 'https://z.ai/manage-apikey/subscription',
    name: 'Z.ai',
    waitFor: 'GLM Coding',
    extractToken: `JSON.stringify({
      token: localStorage.getItem('z-ai-open-platform-token-production')
    })`,
  },
  kimi: {
    url: 'https://www.kimi.com/code/console',
    name: 'Kimi Code',
    waitFor: '.stats-card-progress',
    extractToken: `JSON.stringify({
      token: localStorage.getItem('access_token')
    })`,
  },
};

const arg = process.argv[2]?.toLowerCase();

if (!arg || !SERVICES[arg]) {
  console.log('Usage: npx tsx _auth.ts <service>\n');
  console.log('Services:');
  for (const [key, svc] of Object.entries(SERVICES)) {
    console.log(`  ${key.padEnd(10)} ${svc.name}`);
  }
  process.exit(1);
}

const service = SERVICES[arg];

async function authenticate() {
  console.log(`\nOpening ${service.name} login page...`);
  console.log('Log in manually in the browser window that opens.');
  console.log('The window will close automatically once authenticated.\n');

  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage();

  await page.goto(service.url, { waitUntil: 'domcontentloaded' });

  const isSelector = service.waitFor.startsWith('.') || service.waitFor.startsWith('#');
  const locator = isSelector ? service.waitFor : `text=${service.waitFor}`;

  console.log(`Waiting for "${service.waitFor}" to appear...`);
  try {
    await page.waitForSelector(locator, { timeout: 300_000 }); // 5 min

    // Extract auth token from localStorage
    const raw = await page.evaluate(service.extractToken);
    const tokenData = JSON.parse(raw as string);

    if (!tokenData.token && !tokenData.cookie) {
      console.log('\n⚠️  Could not extract auth token from page.');
      await browser.close();
      process.exit(1);
    }

    mkdirSync(AUTH_DIR, { recursive: true });
    const tokenPath = path.join(AUTH_DIR, `${arg}.json`);
    writeFileSync(tokenPath, JSON.stringify(tokenData, null, 2));

    console.log(`\n✅ Authenticated to ${service.name} successfully.`);
    console.log(`   Token saved to ${tokenPath}`);
  } catch {
    console.log(`\n⚠️  Timed out waiting for authentication (5 min).`);
  }

  await browser.close();
}

authenticate();
