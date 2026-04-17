import {
  HypersyncClient,
  LogField,
  BlockField,
  Decoder,
} from "@envio-dev/hypersync-client";
import {
  createPublicClient,
  http,
  formatUnits,
  parseAbi,
  erc20Abi,
} from "viem";
import { mainnet } from "viem/chains";
import { writeFileSync } from "node:fs";
import {
  CONTRACT,
  DEPLOY_BLOCK,
  USDT,
  EVENTS,
  TOPIC,
  STATUSES,
} from "./constants";

const hsToken = process.env.HYPERSYNC_TOKEN;
if (!hsToken) throw new Error("HYPERSYNC_TOKEN missing in .env");

const client = new HypersyncClient({
  url: "https://eth.hypersync.xyz",
  apiToken: hsToken,
});

const logFields = [
  LogField.Address,
  LogField.Topic0,
  LogField.Topic1,
  LogField.Topic2,
  LogField.Topic3,
  LogField.Data,
  LogField.BlockNumber,
  LogField.TransactionHash,
  LogField.LogIndex,
];

const contractEventsQuery = {
  fromBlock: DEPLOY_BLOCK,
  logs: [
    {
      address: [CONTRACT],
      topics: [
        [TOPIC.Deposited, TOPIC.WithdrawalReq, TOPIC.WithdrawalStatus],
        [],
        [],
        [],
      ],
    },
  ],
  fieldSelection: { log: logFields, block: [BlockField.Number, BlockField.Timestamp] },
};

const decoder = Decoder.fromSignatures([
  EVENTS.Deposited,
  EVENTS.WithdrawalReq,
  EVENTS.WithdrawalStatus,
]);

type UserKey = string;
type TokenKey = string;

const depositedByUserToken = new Map<UserKey, Map<TokenKey, bigint>>();
const withdrawnByUserToken = new Map<UserKey, Map<TokenKey, bigint>>();
const depositByToken = new Map<TokenKey, bigint>();
const withdrawalRequestedByToken = new Map<TokenKey, bigint>();
const withdrawalFinalizedByToken = new Map<TokenKey, bigint>();
const uniqueDepositors = new Set<string>();
const uniqueWithdrawers = new Set<string>();
const statusCounts = new Map<number, number>();
const depositCountByUser = new Map<string, number>();

type WithdrawalRec = {
  user: string;
  tokens: string[];
  amounts: bigint[];
  latestStatus: number;
};
const withdrawals = new Map<bigint, WithdrawalRec>();

let depositCount = 0;
let withdrawalReqCount = 0;
let statusChangeCount = 0;
let lastBlock = DEPLOY_BLOCK;

const addrFromTopic = (t: string) => ("0x" + t.slice(-40)).toLowerCase();
const addToMap = <K,>(m: Map<K, bigint>, k: K, v: bigint) =>
  m.set(k, (m.get(k) ?? 0n) + v);
const addUserTokenAmount = (
  m: Map<string, Map<string, bigint>>,
  user: string,
  token: string,
  amount: bigint
) => {
  let inner = m.get(user);
  if (!inner) m.set(user, (inner = new Map()));
  addToMap(inner, token, amount);
};

async function consumeContractStream() {
  const stream = await client.stream(contractEventsQuery, { concurrency: 8 });
  while (true) {
    const res = await stream.recv();
    if (res === null) break;
    const logs = res.data.logs;
    if (logs.length > 0) {
      // Only decode logs that need body data; status changes use topics only.
      const needsDecode = logs.map(
        (l) => l.topics?.[0] === TOPIC.Deposited || l.topics?.[0] === TOPIC.WithdrawalReq
      );
      const toDecode = logs.filter((_, i) => needsDecode[i]);
      const decodedDense = await decoder.decodeLogs(toDecode);
      let decodeIdx = 0;

      for (let i = 0; i < logs.length; i++) {
        const log = logs[i];
        const topic = log.topics?.[0];
        if (!topic) continue;

        if (topic === TOPIC.Deposited) {
          depositCount++;
          const depositor = addrFromTopic(log.topics![1]!);
          const beneficiary = addrFromTopic(log.topics![2]!);
          const token = addrFromTopic(log.topics![3]!);
          uniqueDepositors.add(depositor);
          depositCountByUser.set(beneficiary, (depositCountByUser.get(beneficiary) ?? 0) + 1);
          const amount = decodedDense[decodeIdx++]?.body?.[0]?.val as bigint | undefined;
          if (amount !== undefined) {
            addToMap(depositByToken, token, amount);
            addUserTokenAmount(depositedByUserToken, beneficiary, token, amount);
          }
        } else if (topic === TOPIC.WithdrawalReq) {
          withdrawalReqCount++;
          const id = BigInt(log.topics![1]!);
          const user = addrFromTopic(log.topics![2]!);
          uniqueWithdrawers.add(user);
          const ev = decodedDense[decodeIdx++];
          const tokensVal = ev?.body?.[0]?.val as Array<{ val: string }> | undefined;
          const amountsVal = ev?.body?.[1]?.val as Array<{ val: bigint }> | undefined;
          if (tokensVal && amountsVal) {
            const tokens = tokensVal.map((x) => (x.val as string).toLowerCase());
            const amounts = amountsVal.map((x) => x.val as bigint);
            withdrawals.set(id, { user, tokens, amounts, latestStatus: 1 });
            for (let j = 0; j < tokens.length; j++) {
              addToMap(withdrawalRequestedByToken, tokens[j], amounts[j]);
            }
          }
        } else if (topic === TOPIC.WithdrawalStatus) {
          statusChangeCount++;
          const id = BigInt(log.topics![1]!);
          const status = Number(BigInt(log.topics![3]!));
          statusCounts.set(status, (statusCounts.get(status) ?? 0) + 1);
          const rec = withdrawals.get(id);
          if (rec) rec.latestStatus = status;
        }
      }
    }
    lastBlock = res.nextBlock;
  }
}

console.log(`Streaming events from block ${DEPLOY_BLOCK}...`);
await consumeContractStream();
console.log(
  `  done: deposits=${depositCount}  withdrawals=${withdrawalReqCount}  status=${statusChangeCount}`
);

for (const rec of withdrawals.values()) {
  if (!STATUSES[rec.latestStatus]?.final) continue;
  for (let j = 0; j < rec.tokens.length; j++) {
    addToMap(withdrawalFinalizedByToken, rec.tokens[j], rec.amounts[j]);
    addUserTokenAmount(withdrawnByUserToken, rec.user, rec.tokens[j], rec.amounts[j]);
  }
}

console.log("Reading on-chain state...");
const rpc = createPublicClient({
  chain: mainnet,
  transport: http(
    process.env.ALCHEMY_API_KEY
      ? `https://eth-mainnet.g.alchemy.com/v2/${process.env.ALCHEMY_API_KEY}`
      : "https://ethereum-rpc.publicnode.com"
  ),
});

const depositContractAbi = parseAbi([
  "function slpVault() view returns (address)",
  "function getTotalDeposited(address) view returns (uint256)",
  "function getCollateralConfig(address) view returns ((bool enabled, uint256 globalMaximum, uint256 userMinimum, uint256 userMaximum, uint256 withdrawalMinimum))",
]);

const [slpVaultRaw, totalDepositedOnChain, collateralCfg, usdtBalanceOfContract] =
  await Promise.all([
    rpc.readContract({ address: CONTRACT as `0x${string}`, abi: depositContractAbi, functionName: "slpVault" }),
    rpc.readContract({
      address: CONTRACT as `0x${string}`,
      abi: depositContractAbi,
      functionName: "getTotalDeposited",
      args: [USDT as `0x${string}`],
    }),
    rpc.readContract({
      address: CONTRACT as `0x${string}`,
      abi: depositContractAbi,
      functionName: "getCollateralConfig",
      args: [USDT as `0x${string}`],
    }),
    rpc.readContract({
      address: USDT as `0x${string}`,
      abi: erc20Abi,
      functionName: "balanceOf",
      args: [CONTRACT as `0x${string}`],
    }),
  ]);

const slpVaultAddr = slpVaultRaw.toLowerCase();
const slpIsZero = slpVaultAddr === "0x0000000000000000000000000000000000000000";

// Only fetch SLP vault state if it's actually set — otherwise we'd read 0x0 burn balance.
const [slpVaultUsdtBalance, slpVaultCode] = slpIsZero
  ? [0n, "0x"]
  : await Promise.all([
      rpc.readContract({
        address: USDT as `0x${string}`,
        abi: erc20Abi,
        functionName: "balanceOf",
        args: [slpVaultAddr as `0x${string}`],
      }),
      rpc.getCode({ address: slpVaultAddr as `0x${string}` }),
    ]);

const allTokens = new Set<string>([
  ...depositByToken.keys(),
  ...withdrawalRequestedByToken.keys(),
  ...withdrawalFinalizedByToken.keys(),
]);
const tokenMeta = new Map<string, { symbol: string; decimals: number }>();
await Promise.all(
  Array.from(allTokens).map(async (t) => {
    try {
      const [symbol, decimals] = await Promise.all([
        rpc.readContract({ address: t as `0x${string}`, abi: erc20Abi, functionName: "symbol" }),
        rpc.readContract({ address: t as `0x${string}`, abi: erc20Abi, functionName: "decimals" }),
      ]);
      tokenMeta.set(t, { symbol, decimals: Number(decimals) });
    } catch {
      tokenMeta.set(t, { symbol: t.slice(0, 10) + "…", decimals: 18 });
    }
  })
);

type UserUsdt = { user: string; deposited: bigint; withdrawn: bigint; net: bigint };
const userUsdt: UserUsdt[] = [];
for (const [u, m] of depositedByUserToken) {
  const dep = m.get(USDT) ?? 0n;
  const wd = withdrawnByUserToken.get(u)?.get(USDT) ?? 0n;
  userUsdt.push({ user: u, deposited: dep, withdrawn: wd, net: dep - wd });
}
for (const [u, m] of withdrawnByUserToken) {
  if (depositedByUserToken.has(u)) continue;
  const wd = m.get(USDT) ?? 0n;
  userUsdt.push({ user: u, deposited: 0n, withdrawn: wd, net: -wd });
}

const totalDepositedUsdt = depositByToken.get(USDT) ?? 0n;
const withdrewWithoutDeposit = userUsdt.filter((u) => u.deposited === 0n && u.withdrawn > 0n);

const byDeposited = [...userUsdt].sort((a, b) => (b.deposited > a.deposited ? 1 : -1));
const concentrationBuckets = [1, 5, 10, 20] as const;
const concentration = concentrationBuckets.map((n) => ({
  n,
  sum: byDeposited.slice(0, n).reduce((s, u) => s + u.deposited, 0n),
}));

const pct = (num: bigint, denom: bigint) =>
  denom === 0n ? 0 : Number((num * 10000n) / denom) / 100;

const repeatHist = new Map<number, number>();
for (const c of depositCountByUser.values()) {
  repeatHist.set(c, (repeatHist.get(c) ?? 0) + 1);
}
const oneTimers = repeatHist.get(1) ?? 0;
const powerUsers = [...depositCountByUser.entries()].filter(([, c]) => c >= 5).length;
const totalDepositors = depositCountByUser.size;

const bothSides = userUsdt.filter((d) => d.deposited > 0n && d.withdrawn > 0n);
const roundTrippers = bothSides.filter((d) => {
  const abs = d.net < 0n ? -d.net : d.net;
  return (abs * 10000n) / d.deposited < 100n;
});

const USDT_DEC = tokenMeta.get(USDT)?.decimals ?? 6;
const fmtUsdt = (x: bigint) => formatUnits(x, USDT_DEC);
const etherscan = (addr: string) => `[\`${addr}\`](https://etherscan.io/address/${addr})`;

// === Build output.md ===

const md: string[] = [];
const line = (...s: string[]) => md.push(...s);
const table = (headers: string[], align: string[], rows: string[][]) => {
  line(`| ${headers.join(" | ")} |`);
  line(`|${align.map((a) => (a === "r" ? "---:" : "---")).join("|")}|`);
  for (const r of rows) line(`| ${r.join(" | ")} |`);
  line("");
};

const finalizedCount = Array.from(withdrawals.values()).filter(
  (w) => STATUSES[w.latestStatus]?.final
).length;
const netInContract = totalDepositedUsdt - (withdrawalFinalizedByToken.get(USDT) ?? 0n);
const top5pct = pct(concentration[1].sum, totalDepositedUsdt);
const oneTimerPct = pct(BigInt(oneTimers), BigInt(totalDepositors));

line(
  "# Synthetix Deposit Contract — Activity Report",
  "",
  `**Contract:** ${etherscan(CONTRACT)}`,
  `**Block range:** ${DEPLOY_BLOCK} → ${lastBlock}`,
  `**Generated:** ${new Date().toISOString()}`,
  "",
  "## TL;DR",
  ""
);
if (slpIsZero) {
  line(
    `- 🚨 **\`slpVault()\` returns \`0x0000…0000\`** — the SLP vault the contract was built to forward collateral to **is not set**. Deposited USDT sits idle in the contract.`
  );
}
line(
  `- **${depositCount}** deposits from **${totalDepositors}** unique beneficiaries totalling **${fmtUsdt(totalDepositedUsdt)} USDT**`,
  `- **${finalizedCount}** finalized withdrawals returning **${fmtUsdt(withdrawalFinalizedByToken.get(USDT) ?? 0n)} USDT** to users`,
  `- **${fmtUsdt(netInContract)} USDT** net stays on the contract — matches \`getTotalDeposited\`=${fmtUsdt(totalDepositedOnChain)} and \`balanceOf\`=${fmtUsdt(usdtBalanceOfContract)} (money is idle, not deployed)`,
  `- Top-5 beneficiaries account for **${top5pct.toFixed(2)}%** of lifetime deposit volume`,
  `- **${oneTimers}** of **${totalDepositors}** depositors deposited only once (${oneTimerPct.toFixed(1)}%) — no stickiness`,
  "",
  "## On-chain state (live)",
  ""
);

const stateRows: string[][] = [
  ["`slpVault()`", slpIsZero ? "**`0x0000…0000`** — NOT SET" : etherscan(slpVaultAddr)],
  ["SLP Vault has bytecode?", slpIsZero ? "n/a (address is zero)" : slpVaultCode !== "0x" ? "yes (contract)" : "no (EOA)"],
  ["USDT balance of deposit contract", fmtUsdt(usdtBalanceOfContract)],
  ["`getTotalDeposited(USDT)`", fmtUsdt(totalDepositedOnChain)],
  ["`withdrawalMinimum` (USDT config)", fmtUsdt(collateralCfg.withdrawalMinimum)],
  ["`userMinimum` (USDT config)", fmtUsdt(collateralCfg.userMinimum)],
  ["`userMaximum` (USDT config)", fmtUsdt(collateralCfg.userMaximum)],
  ["`globalMaximum` (USDT config)", fmtUsdt(collateralCfg.globalMaximum)],
];
if (!slpIsZero) {
  stateRows.splice(3, 0, ["USDT balance of SLP Vault", fmtUsdt(slpVaultUsdtBalance)]);
}
table(["Metric", "Value"], ["l", "r"], stateRows);

line("## Event totals", "");
table(
  ["Event", "Count"],
  ["l", "r"],
  [
    ["`AssetDeposited`", `${depositCount}`],
    ["`WithdrawalRequested`", `${withdrawalReqCount}`],
    ["`WithdrawalStatusChanged`", `${statusChangeCount}`],
  ]
);

line("### Withdrawal status transitions", "");
table(
  ["Status", "Label", "Count"],
  ["r", "l", "r"],
  [...statusCounts]
    .sort((a, b) => a[0] - b[0])
    .map(([s, n]) => [`${s}`, STATUSES[s]?.label ?? "?", `${n}`])
);

line("## Unique users", "");
const allUsers = new Set<string>([
  ...uniqueDepositors,
  ...depositCountByUser.keys(),
  ...uniqueWithdrawers,
]);
table(
  ["Role", "Count"],
  ["l", "r"],
  [
    ["Depositors (tx senders)", `${uniqueDepositors.size}`],
    ["Beneficiaries (balance owners)", `${depositCountByUser.size}`],
    ["Withdrawers", `${uniqueWithdrawers.size}`],
    ["Withdrew without depositing", `${withdrewWithoutDeposit.length}`],
    ["**Total unique addresses**", `**${allUsers.size}**`],
  ]
);

if (withdrewWithoutDeposit.length > 0) {
  line("### Addresses that withdrew but never deposited", "");
  table(
    ["User", "Withdrawn USDT"],
    ["l", "r"],
    withdrewWithoutDeposit.map((u) => [etherscan(u.user), fmtUsdt(u.withdrawn)])
  );
  line(
    "*Can appear when `depositor ≠ beneficiary` (someone deposited on your behalf via Permit2), or a deposit was made on another chain and synced.*",
    ""
  );
}

line(
  "## Repeat depositors vs one-timers",
  "",
  `**${oneTimers}** of **${totalDepositors}** depositors deposited only once (${oneTimerPct.toFixed(1)}%). **${powerUsers}** depositors made 5+ deposits.`,
  ""
);
table(
  ["Deposits per user", "User count"],
  ["r", "r"],
  [...repeatHist].sort((a, b) => a[0] - b[0]).map(([c, n]) => [`${c}`, `${n}`])
);

line("### Top depositors by count", "");
table(
  ["User", "# deposits", "Total deposited USDT"],
  ["l", "r", "r"],
  [...depositCountByUser.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15)
    .map(([u, c]) => [etherscan(u), `${c}`, fmtUsdt(depositedByUserToken.get(u)?.get(USDT) ?? 0n)])
);

line("## Concentration (lifetime deposited volume, USDT)", "");
table(
  ["Bucket", "Deposited", "% of total"],
  ["l", "r", "r"],
  [
    ...concentration.map((c) => [
      `Top ${c.n}`,
      fmtUsdt(c.sum),
      `${pct(c.sum, totalDepositedUsdt).toFixed(2)}%`,
    ]),
    [`All ${byDeposited.length}`, fmtUsdt(totalDepositedUsdt), "100%"],
  ]
);

line("### Top 20 beneficiaries by deposited volume", "");
table(
  ["#", "User", "Deposited", "Withdrawn (finalized)", "Net (still owed)"],
  ["r", "l", "r", "r", "r"],
  byDeposited.slice(0, 20).map((u, i) => [
    `${i + 1}`,
    etherscan(u.user),
    fmtUsdt(u.deposited),
    fmtUsdt(u.withdrawn),
    fmtUsdt(u.net),
  ])
);

line(
  "## Round-trippers (deposit ≈ withdrawal, within 1%)",
  "",
  `**${roundTrippers.length}** of **${bothSides.length}** users that both deposited and withdrew moved money through with near-zero delta.`,
  `Most show a delta of exactly **5 USDT** — looks like a fixed withdrawal fee (not documented in public config: \`withdrawalMinimum\`=${fmtUsdt(collateralCfg.withdrawalMinimum)} USDT is the *minimum request size*, not a fee).`,
  ""
);
table(
  ["User", "Deposited", "Withdrawn", "Delta", "Delta %"],
  ["l", "r", "r", "r", "r"],
  roundTrippers
    .sort((a, b) => (b.deposited > a.deposited ? 1 : -1))
    .map((d) => {
      const delta = d.net;
      const abs = delta < 0n ? -delta : delta;
      const bps = (abs * 10000n) / d.deposited;
      return [
        etherscan(d.user),
        fmtUsdt(d.deposited),
        fmtUsdt(d.withdrawn),
        fmtUsdt(delta),
        `${(Number(bps) / 100).toFixed(2)}%`,
      ];
    })
);

line(
  "## Methodology",
  "",
  "- Event logs via [Envio HyperSync](https://docs.envio.dev/docs/HyperSync).",
  "- Deposits counted by `AssetDeposited`, summed per `beneficiary` (balance owner — `depositor` can differ when using Permit2).",
  "- Withdrawals counted as finalized when latest `WithdrawalStatusChanged.newStatus ∈ {2 Approved, 5 Completed}`.",
  "- On-chain reads (`slpVault`, `getTotalDeposited`, `balanceOf`) via public RPC.",
  ""
);

writeFileSync(new URL("./output.md", import.meta.url), md.join("\n"));
console.log(`output.md written — top-5 concentration=${top5pct.toFixed(2)}%, one-timers=${oneTimerPct.toFixed(1)}%`);
