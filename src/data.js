export const BRANCHES = [
  {
    name: 'main',
    isRemote: false,
    isCurrent: false,
    ahead: 0,
    behind: 0,
    commits: ['a1b2c3', 'd4e5f6', 'g7h8i9', 'j0k1l2', 'm3n4o5'],
    children: ['develop', 'hotfix/kyc-timeout'],
  },
  {
    name: 'develop',
    isRemote: false,
    isCurrent: false,
    ahead: 3,
    behind: 0,
    commits: ['p6q7r8', 's9t0u1', 'v2w3x4'],
    children: ['feat/pix-integration', 'feat/usdt-ramp', 'fix/exchange-rate', 'release/v2.1'],
  },
  {
    name: 'feat/pix-integration',
    isRemote: false,
    isCurrent: true,
    ahead: 4,
    behind: 1,
    commits: ['y5z6a7', 'b8c9d0', 'e1f2g3', 'h4i5j6'],
    children: [],
  },
  {
    name: 'feat/usdt-ramp',
    isRemote: false,
    isCurrent: false,
    ahead: 2,
    behind: 1,
    commits: ['k7l8m9', 'n0o1p2'],
    children: [],
  },
  {
    name: 'fix/exchange-rate',
    isRemote: false,
    isCurrent: false,
    ahead: 1,
    behind: 0,
    commits: ['q3r4s5'],
    children: [],
  },
  {
    name: 'release/v2.1',
    isRemote: false,
    isCurrent: false,
    ahead: 5,
    behind: 0,
    commits: ['t6u7v8', 'w9x0y1', 'z2a3b4', 'c5d6e7', 'f8g9h0'],
    children: [],
  },
  {
    name: 'hotfix/kyc-timeout',
    isRemote: false,
    isCurrent: false,
    ahead: 1,
    behind: 0,
    commits: ['i1j2k3'],
    children: [],
  },
  {
    name: 'origin/main',
    isRemote: true,
    isCurrent: false,
    ahead: 0,
    behind: 0,
    commits: ['a1b2c3', 'd4e5f6', 'g7h8i9'],
    children: [],
  },
  {
    name: 'origin/develop',
    isRemote: true,
    isCurrent: false,
    ahead: 0,
    behind: 0,
    commits: ['p6q7r8', 's9t0u1'],
    children: [],
  },
  {
    name: 'origin/feat/pix-integration',
    isRemote: true,
    isCurrent: false,
    ahead: 0,
    behind: 0,
    commits: ['y5z6a7', 'b8c9d0'],
    children: [],
  },
];

const COMMIT_DATA = {
  'feat/pix-integration': [
    { hash: 'h4i5j6', author: 'Cassel', date: '12min ago', message: 'feat: add PIX QR code generation endpoint', tag: null },
    { hash: 'e1f2g3', author: 'Cassel', date: '2h ago', message: 'feat: implement PIX payment confirmation webhook', tag: null },
    { hash: 'b8c9d0', author: 'dev-bot', date: '5h ago', message: 'chore: add PIX SDK dependency and types', tag: null },
    { hash: 'y5z6a7', author: 'Cassel', date: '1d ago', message: 'feat: scaffold PIX integration module structure', tag: null },
  ],
  'main': [
    { hash: 'a1b2c3', author: 'ci-runner', date: '2d ago', message: 'chore(release): merge release/v2.0 into main', tag: 'v2.0' },
    { hash: 'd4e5f6', author: 'Cassel', date: '3d ago', message: 'fix: resolve null pointer in auth token refresh', tag: null },
    { hash: 'g7h8i9', author: 'Cassel', date: '4d ago', message: 'feat: add multi-currency support for BRL/USD/EUR', tag: null },
    { hash: 'j0k1l2', author: 'dev-bot', date: '5d ago', message: 'refactor: extract exchange rate service layer', tag: null },
    { hash: 'm3n4o5', author: 'Cassel', date: '6d ago', message: 'feat: implement KYC document upload flow', tag: 'v1.9' },
  ],
  'develop': [
    { hash: 'p6q7r8', author: 'Cassel', date: '8h ago', message: 'feat: add USDT on-ramp config for staging', tag: null },
    { hash: 's9t0u1', author: 'dev-bot', date: '1d ago', message: 'chore: update crypto SDK to v3.2.1', tag: null },
    { hash: 'v2w3x4', author: 'Cassel', date: '2d ago', message: 'refactor: consolidate payment gateway adapters', tag: null },
  ],
  'feat/usdt-ramp': [
    { hash: 'k7l8m9', author: 'Cassel', date: '3h ago', message: 'feat: USDT buy/sell order form with rate preview', tag: null },
    { hash: 'n0o1p2', author: 'Cassel', date: '1d ago', message: 'feat: integrate Tether API for real-time USDT rates', tag: null },
  ],
  'fix/exchange-rate': [
    { hash: 'q3r4s5', author: 'Cassel', date: '6h ago', message: 'fix: stale exchange rate cache causing wrong conversions', tag: null },
  ],
  'release/v2.1': [
    { hash: 't6u7v8', author: 'ci-runner', date: '1h ago', message: 'chore: bump version to 2.1.0-rc.1', tag: 'v2.1-rc1' },
    { hash: 'w9x0y1', author: 'Cassel', date: '4h ago', message: 'fix: rate limiter bypass on crypto endpoints', tag: null },
    { hash: 'z2a3b4', author: 'dev-bot', date: '8h ago', message: 'test: add e2e tests for payment flow', tag: null },
    { hash: 'c5d6e7', author: 'Cassel', date: '1d ago', message: 'feat: compliance report PDF generation', tag: null },
    { hash: 'f8g9h0', author: 'Cassel', date: '2d ago', message: 'feat: admin dashboard for transaction monitoring', tag: null },
  ],
  'hotfix/kyc-timeout': [
    { hash: 'i1j2k3', author: 'Cassel', date: '30min ago', message: 'fix: increase KYC verification timeout to 60s', tag: null },
  ],
  'origin/main': [
    { hash: 'a1b2c3', author: 'ci-runner', date: '2d ago', message: 'chore(release): merge release/v2.0 into main', tag: 'v2.0' },
    { hash: 'd4e5f6', author: 'Cassel', date: '3d ago', message: 'fix: resolve null pointer in auth token refresh', tag: null },
    { hash: 'g7h8i9', author: 'Cassel', date: '4d ago', message: 'feat: add multi-currency support for BRL/USD/EUR', tag: null },
  ],
  'origin/develop': [
    { hash: 'p6q7r8', author: 'Cassel', date: '8h ago', message: 'feat: add USDT on-ramp config for staging', tag: null },
    { hash: 's9t0u1', author: 'dev-bot', date: '1d ago', message: 'chore: update crypto SDK to v3.2.1', tag: null },
  ],
  'origin/feat/pix-integration': [
    { hash: 'y5z6a7', author: 'Cassel', date: '1d ago', message: 'feat: scaffold PIX integration module structure', tag: null },
    { hash: 'b8c9d0', author: 'dev-bot', date: '5h ago', message: 'chore: add PIX SDK dependency and types', tag: null },
  ],
};

export function getCommitsForBranch(branchName) {
  return COMMIT_DATA[branchName] || [];
}

const STATUS_DATA = {
  'feat/pix-integration': [
    { file: 'src/payments/pix/qr-generator.ts', status: 'M' },
    { file: 'src/payments/pix/webhook-handler.ts', status: 'M' },
    { file: 'src/payments/pix/types.ts', status: 'A' },
    { file: 'src/payments/pix/index.ts', status: 'A' },
    { file: 'src/config/pix-credentials.example.ts', status: '?' },
  ],
  'main': [
    { file: 'src/auth/token-refresh.ts', status: 'M' },
  ],
  'develop': [
    { file: 'src/crypto/usdt-config.ts', status: 'A' },
    { file: 'src/payments/gateway-adapter.ts', status: 'M' },
    { file: 'src/payments/old-gateway.ts', status: 'D' },
  ],
  'feat/usdt-ramp': [
    { file: 'src/crypto/usdt/order-form.tsx', status: 'M' },
    { file: 'src/crypto/usdt/rate-service.ts', status: 'M' },
    { file: 'src/crypto/usdt/api-client.ts', status: 'A' },
    { file: 'src/crypto/usdt/types.ts', status: 'A' },
  ],
  'fix/exchange-rate': [
    { file: 'src/exchange/rate-cache.ts', status: 'M' },
    { file: 'src/exchange/rate-cache.test.ts', status: 'M' },
  ],
  'release/v2.1': [
    { file: 'src/compliance/pdf-report.ts', status: 'A' },
    { file: 'src/admin/dashboard.tsx', status: 'A' },
    { file: 'src/crypto/rate-limiter.ts', status: 'M' },
    { file: 'package.json', status: 'M' },
    { file: 'tests/e2e/payment-flow.spec.ts', status: 'A' },
  ],
  'hotfix/kyc-timeout': [
    { file: 'src/kyc/verification-service.ts', status: 'M' },
    { file: 'src/config/timeouts.ts', status: 'M' },
  ],
};

export function getStatusForBranch(branchName) {
  return STATUS_DATA[branchName] || STATUS_DATA['feat/pix-integration'];
}

const DIFF_DATA = {
  'src/payments/pix/qr-generator.ts': [
    { type: 'header', content: '@@ -12,6 +12,24 @@ export class PixQRGenerator {' },
    { type: 'context', content: '  private readonly pixClient: PixClient;' },
    { type: 'context', content: '  private readonly config: PixConfig;' },
    { type: 'context', content: '' },
    { type: 'add', content: '  async generateStaticQR(amount: number, description: string): Promise<QRCode> {' },
    { type: 'add', content: '    const payload = this.buildPayload(amount, description);' },
    { type: 'add', content: '    const qr = await this.pixClient.createStaticQR(payload);' },
    { type: 'add', content: '    return { code: qr.code, expiresAt: qr.expiry, imageUrl: qr.url };' },
    { type: 'add', content: '  }' },
    { type: 'add', content: '' },
    { type: 'add', content: '  async generateDynamicQR(txId: string, amount: number): Promise<QRCode> {' },
    { type: 'add', content: '    const location = await this.pixClient.createDynamicLocation(txId);' },
    { type: 'add', content: '    return this.pixClient.generateQRFromLocation(location, amount);' },
    { type: 'add', content: '  }' },
    { type: 'context', content: '' },
    { type: 'remove', content: '  // TODO: implement QR generation' },
    { type: 'remove', content: '  placeholder() { return null; }' },
    { type: 'context', content: '' },
    { type: 'context', content: '  private buildPayload(amount: number, desc: string): PixPayload {' },
  ],
  'src/payments/pix/webhook-handler.ts': [
    { type: 'header', content: '@@ -5,8 +5,16 @@ export class PixWebhookHandler {' },
    { type: 'context', content: '  private readonly eventBus: EventBus;' },
    { type: 'context', content: '' },
    { type: 'add', content: '  async handleConfirmation(payload: WebhookPayload): Promise<void> {' },
    { type: 'add', content: '    const tx = await this.txRepo.findByPixId(payload.txId);' },
    { type: 'add', content: '    if (!tx) throw new PixTransactionNotFound(payload.txId);' },
    { type: 'add', content: '    tx.markAsConfirmed(payload.endToEndId);' },
    { type: 'add', content: '    await this.txRepo.save(tx);' },
    { type: 'add', content: '    this.eventBus.emit("pix.confirmed", { txId: tx.id });' },
    { type: 'add', content: '  }' },
    { type: 'context', content: '' },
    { type: 'remove', content: '  // TODO: handle webhook' },
    { type: 'context', content: '}' },
  ],
  'src/kyc/verification-service.ts': [
    { type: 'header', content: '@@ -22,7 +22,7 @@ export class KYCVerificationService {' },
    { type: 'context', content: '  private readonly config: KYCConfig;' },
    { type: 'context', content: '' },
    { type: 'remove', content: '  static readonly VERIFICATION_TIMEOUT_MS = 30_000;' },
    { type: 'add', content: '  static readonly VERIFICATION_TIMEOUT_MS = 60_000;' },
    { type: 'context', content: '' },
    { type: 'context', content: '  async verify(document: KYCDocument): Promise<VerificationResult> {' },
  ],
  'default': [
    { type: 'header', content: '@@ -1,5 +1,12 @@' },
    { type: 'context', content: '  // File contents...' },
    { type: 'add', content: '  // New code added' },
    { type: 'remove', content: '  // Old code removed' },
    { type: 'context', content: '  // More contents...' },
  ],
};

export function getDiffForFile(filePath) {
  return DIFF_DATA[filePath] || DIFF_DATA['default'];
}

export const ACTIONS = [
  { key: 'G', label: 'git pull', command: 'git pull origin' },
  { key: 'P', label: 'git push', command: 'git push origin' },
  { key: 'C', label: 'git commit', command: 'git commit' },
  { key: 'S', label: 'git stash', command: 'git stash' },
  { key: 'M', label: 'git merge', command: 'git merge' },
  { key: 'R', label: 'git rebase', command: 'git rebase' },
  { key: 'T', label: 'git tag', command: 'git tag' },
  { key: 'L', label: 'git log --graph', command: 'git log --graph --oneline' },
  { key: 'F', label: 'git fetch --all', command: 'git fetch --all' },
  { key: 'D', label: 'git branch -d', command: 'git branch -d' },
  { key: 'X', label: 'git reset --hard', command: 'git reset --hard HEAD' },
];

const COMMAND_OUTPUTS = {
  'git pull origin': (branch) => [
    `$ git pull origin ${branch}`,
    `From github.com:cambioreal/platform`,
    `* branch            ${branch} -> FETCH_HEAD`,
    `Already up to date.`,
  ],
  'git push origin': (branch) => [
    `$ git push origin ${branch}`,
    `Enumerating objects: 12, done.`,
    `Counting objects: 100% (12/12), done.`,
    `Delta compression using up to 10 threads`,
    `Compressing objects: 100% (8/8), done.`,
    `Writing objects: 100% (8/8), 2.14 KiB | 2.14 MiB/s, done.`,
    `To github.com:cambioreal/platform.git`,
    `   a1b2c3..h4i5j6  ${branch} -> ${branch}`,
  ],
  'git commit': () => [
    `$ git commit -m "wip: work in progress"`,
    `[feat/pix-integration h4i5j6] wip: work in progress`,
    ` 2 files changed, 24 insertions(+), 3 deletions(-)`,
  ],
  'git stash': () => [
    `$ git stash`,
    `Saved working directory and index state WIP on feat/pix-integration: h4i5j6 feat: add PIX QR code generation`,
  ],
  'git merge': (branch) => [
    `$ git merge develop`,
    `Auto-merging src/payments/gateway-adapter.ts`,
    `Merge made by the 'ort' strategy.`,
    ` src/payments/gateway-adapter.ts | 12 ++++++------`,
    ` 1 file changed, 6 insertions(+), 6 deletions(-)`,
  ],
  'git rebase': () => [
    `$ git rebase develop`,
    `Successfully rebased and updated refs/heads/feat/pix-integration.`,
  ],
  'git tag': () => [
    `$ git tag -a v2.1-dev -m "Development snapshot"`,
    `tag 'v2.1-dev' created`,
  ],
  'git log --graph --oneline': () => [
    `$ git log --graph --oneline -8`,
    `* h4i5j6 feat: add PIX QR code generation endpoint`,
    `* e1f2g3 feat: implement PIX payment confirmation webhook`,
    `* b8c9d0 chore: add PIX SDK dependency and types`,
    `* y5z6a7 feat: scaffold PIX integration module structure`,
    `|\\`,
    `| * p6q7r8 feat: add USDT on-ramp config for staging`,
    `|/`,
    `* a1b2c3 chore(release): merge release/v2.0 into main`,
  ],
  'git fetch --all': () => [
    `$ git fetch --all`,
    `Fetching origin`,
    `From github.com:cambioreal/platform`,
    `   a1b2c3..p6q7r8  develop    -> origin/develop`,
    `   a1b2c3..y5z6a7  feat/pix-integration -> origin/feat/pix-integration`,
  ],
  'git branch -d': () => [
    `$ git branch -d fix/exchange-rate`,
    `Deleted branch fix/exchange-rate (was q3r4s5).`,
  ],
  'git reset --hard HEAD': () => [
    `$ git reset --hard HEAD`,
    `HEAD is now at h4i5j6 feat: add PIX QR code generation endpoint`,
  ],
};

export function getCommandOutput(command, branch) {
  const fn = COMMAND_OUTPUTS[command];
  return fn ? fn(branch) : [`$ ${command}`, `Command executed successfully.`];
}
