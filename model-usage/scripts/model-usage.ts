import { readFileSync, existsSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const AUTH_DIR = path.join(__dirname, '.auth');

function loadAuth(service: string): Record<string, string> {
  const tokenPath = path.join(AUTH_DIR, `${service}.json`);
  if (!existsSync(tokenPath)) {
    console.error(`\n❌ ${service}: Not authenticated`);
    console.error(`   Run: npx tsx _auth.ts ${service}`);
    process.exit(1);
  }
  return JSON.parse(readFileSync(tokenPath, 'utf-8'));
}

// ── MiniMax ──────────────────────────────────────────────────

async function minimax() {
  const { cookie, groupId } = loadAuth('minimax');
  const res = await fetch(
    `https://platform.minimax.io/v1/api/openplatform/coding_plan/remains?GroupId=${groupId}`,
    { headers: { Cookie: `HERTZ-SESSION=${cookie}` } },
  );
  if (!res.ok) {
    if (res.status === 401 || res.status === 403) {
      console.error('\n❌ MiniMax: Session expired');
      console.error('   Run: npx tsx _auth.ts minimax');
      process.exit(1);
    }
    throw new Error(`MiniMax API error: ${res.status}`);
  }
  const data = await res.json();
  const model = data.model_remains?.[0];
  if (!model) {
    console.log('📊 MiniMax: No usage data available');
    return;
  }

  const remaining = model.current_interval_usage_count;
  const total = model.current_interval_total_count;
  const used = total - remaining;
  const pct = total > 0 ? Math.round((used / total) * 100) : 0;
  const remainsMin = Math.round(model.remains_time / 60000);
  const start = new Date(model.start_time).toISOString().slice(11, 16);
  const end = new Date(model.end_time).toISOString().slice(11, 16);

  console.log('📊 MiniMax Coding Plan');
  console.log(`  Model     : ${model.model_name}`);
  console.log(`  Window    : ${start}-${end} UTC`);
  console.log(`  Usage     : ${used}/${total} (${pct}% used)`);
  console.log(`  Resets in : ${remainsMin} min`);
}

// ── Z.ai ─────────────────────────────────────────────────────

async function zai() {
  const { token } = loadAuth('zai');
  const headers = { Authorization: `Bearer ${token}` };

  const [quotaRes, subRes] = await Promise.all([
    fetch('https://api.z.ai/api/monitor/usage/quota/limit', { headers }),
    fetch('https://api.z.ai/api/biz/subscription/list', { headers }),
  ]);

  if (!quotaRes.ok) {
    if (quotaRes.status === 401) {
      console.error('\n❌ Z.ai: Token expired');
      console.error('   Run: npx tsx _auth.ts zai');
      process.exit(1);
    }
    throw new Error(`Z.ai API error: ${quotaRes.status}`);
  }

  const quota = await quotaRes.json();
  const sub = subRes.ok ? await subRes.json() : null;

  const unitLabels: Record<number, string> = { 3: '5 Hours', 6: 'Weekly', 5: 'Monthly' };
  const typeLabels: Record<string, string> = { TOKENS_LIMIT: 'Tokens', TIME_LIMIT: 'Web Search' };

  console.log('📊 Z.ai Usage');

  if (sub?.data?.[0]) {
    const plan = sub.data[0];
    console.log(`  Plan      : ${plan.productName} ($${plan.actualPrice}/mo)`);
  }

  for (const limit of quota.data?.limits ?? []) {
    const unit = unitLabels[limit.unit] ?? `Unit ${limit.unit}`;
    const type = typeLabels[limit.type] ?? limit.type;
    const reset = limit.nextResetTime
      ? new Date(limit.nextResetTime).toLocaleString()
      : 'N/A';
    console.log(`  ${unit} ${type}: ${limit.percentage}% used | Reset: ${reset}`);
  }
}

// ── Kimi ─────────────────────────────────────────────────────

async function kimi() {
  const { token } = loadAuth('kimi');
  const headers = {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  };

  const [usageRes, subRes] = await Promise.all([
    fetch('https://www.kimi.com/apiv2/kimi.gateway.billing.v1.BillingService/GetUsages', {
      method: 'POST',
      headers,
      body: JSON.stringify({ scope: ['FEATURE_CODING'] }),
    }),
    fetch('https://www.kimi.com/apiv2/kimi.gateway.order.v1.SubscriptionService/GetSubscription', {
      method: 'POST',
      headers,
      body: JSON.stringify({}),
    }),
  ]);

  if (!usageRes.ok) {
    if (usageRes.status === 401) {
      console.error('\n❌ Kimi: Token expired');
      console.error('   Run: npx tsx _auth.ts kimi');
      process.exit(1);
    }
    throw new Error(`Kimi API error: ${usageRes.status}`);
  }

  const usage = await usageRes.json();
  const sub = subRes.ok ? await subRes.json() : null;

  console.log('📊 Kimi Code Usage');

  if (sub?.subscription?.goods) {
    const goods = sub.subscription.goods;
    const price = goods.amounts?.[0]?.priceInCents;
    const priceStr = price ? ` ($${parseInt(price) / 100}/mo)` : '';
    console.log(`  Plan      : ${goods.title}${priceStr}`);
  }

  for (const u of usage.usages ?? []) {
    const detail = u.detail;
    const used = parseInt(detail.used);
    const limit = parseInt(detail.limit);
    const pct = limit > 0 ? Math.round((used / limit) * 100) : 0;
    const reset = detail.resetTime
      ? new Date(detail.resetTime).toLocaleString()
      : 'N/A';

    console.log(`  Quota     : ${used}/${limit} (${pct}% used)`);
    console.log(`  Resets    : ${reset}`);

    for (const rl of u.limits ?? []) {
      const window = rl.window;
      const remaining = parseInt(rl.detail.remaining);
      const rlLimit = parseInt(rl.detail.limit);
      const rlReset = rl.detail.resetTime
        ? new Date(rl.detail.resetTime).toLocaleString()
        : 'N/A';
      console.log(`  Rate limit: ${remaining}/${rlLimit} remaining (${window.duration} ${window.timeUnit.replace('TIME_UNIT_', '').toLowerCase()} window) | Reset: ${rlReset}`);
    }
  }
}

// ── Main ─────────────────────────────────────────────────────

const COMMANDS: Record<string, () => Promise<void>> = { minimax, zai, kimi };

const arg = process.argv[2]?.toLowerCase();

(async () => {
  if (arg === 'all') {
    for (const [name, fn] of Object.entries(COMMANDS)) {
      try {
        await fn();
      } catch (e) {
        console.error(`\n❌ ${name}: ${e instanceof Error ? e.message : e}`);
      }
      console.log();
    }
  } else if (arg && COMMANDS[arg]) {
    await COMMANDS[arg]();
  } else {
    console.log('Usage: npx tsx model-usage.ts <service|all>\n');
    console.log('Services:');
    console.log('  minimax    MiniMax Coding Plan');
    console.log('  zai        Z.ai (GLM Coding)');
    console.log('  kimi       Kimi Code');
    console.log('  all        Check all services');
    process.exit(1);
  }
})();
