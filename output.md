# Synthetix Deposit Contract — Activity Report

**Contract:** [`0xd62595c3c23b690baee0935e107a209cb1dbd37b`](https://etherscan.io/address/0xd62595c3c23b690baee0935e107a209cb1dbd37b)
**Block range:** 23739792 → 24900341
**Generated:** 2026-04-17T15:02:33.295Z

## TL;DR

- 🚨 **`slpVault()` returns `0x0000…0000`** — the SLP vault the contract was built to forward collateral to **is not set**. Deposited USDT sits idle in the contract.
- **421** deposits from **238** unique beneficiaries totalling **2424596.94599 USDT**
- **118** finalized withdrawals returning **1381448.319121 USDT** to users
- **1043148.626869 USDT** net stays on the contract — matches `getTotalDeposited`=1043148.626869 and `balanceOf`=1043148.697141 (money is idle, not deployed)
- Top-5 beneficiaries account for **48.69%** of lifetime deposit volume
- **168** of **238** depositors deposited only once (70.6%) — no stickiness

## On-chain state (live)

| Metric | Value |
|---|---:|
| `slpVault()` | **`0x0000…0000`** — NOT SET |
| SLP Vault has bytecode? | n/a (address is zero) |
| USDT balance of deposit contract | 1043148.697141 |
| `getTotalDeposited(USDT)` | 1043148.626869 |
| `withdrawalMinimum` (USDT config) | 50 |
| `userMinimum` (USDT config) | 50 |
| `userMaximum` (USDT config) | 500000 |
| `globalMaximum` (USDT config) | 20000000 |

## Event totals

| Event | Count |
|---|---:|
| `AssetDeposited` | 421 |
| `WithdrawalRequested` | 119 |
| `WithdrawalStatusChanged` | 238 |

### Withdrawal status transitions

| Status | Label | Count |
|---:|---|---:|
| 1 | Pending | 118 |
| 2 | Approved | 118 |
| 3 | Disputed | 1 |
| 4 | Rejected | 1 |

## Unique users

| Role | Count |
|---|---:|
| Depositors (tx senders) | 238 |
| Beneficiaries (balance owners) | 238 |
| Withdrawers | 76 |
| Withdrew without depositing | 0 |
| **Total unique addresses** | **239** |

## Repeat depositors vs one-timers

**168** of **238** depositors deposited only once (70.6%). **13** depositors made 5+ deposits.

| Deposits per user | User count |
|---:|---:|
| 1 | 168 |
| 2 | 42 |
| 3 | 10 |
| 4 | 5 |
| 5 | 1 |
| 6 | 4 |
| 7 | 2 |
| 8 | 1 |
| 9 | 2 |
| 10 | 1 |
| 16 | 1 |
| 24 | 1 |

### Top depositors by count

| User | # deposits | Total deposited USDT |
|---|---:|---:|
| [`0x0e49b4719ff132d07203ebf0f75ea2d7399b34eb`](https://etherscan.io/address/0x0e49b4719ff132d07203ebf0f75ea2d7399b34eb) | 24 | 2048.59238 |
| [`0xc0e65f1429cf4204b1d81d41aa626bb0139fabfb`](https://etherscan.io/address/0xc0e65f1429cf4204b1d81d41aa626bb0139fabfb) | 16 | 849.060904 |
| [`0xc34aa742e9f6f52c0168dff64df7854ce94c0335`](https://etherscan.io/address/0xc34aa742e9f6f52c0168dff64df7854ce94c0335) | 10 | 92827.135449 |
| [`0x1675e60b87efcd688de3e00e79739be750330067`](https://etherscan.io/address/0x1675e60b87efcd688de3e00e79739be750330067) | 9 | 4500 |
| [`0xef910845df8724c123bb7fe4a8ac38c0c69bf302`](https://etherscan.io/address/0xef910845df8724c123bb7fe4a8ac38c0c69bf302) | 9 | 4003.122 |
| [`0x12f0228426f29652248b70a089fbbb2d18299fa0`](https://etherscan.io/address/0x12f0228426f29652248b70a089fbbb2d18299fa0) | 8 | 8042.944222 |
| [`0x9c4e680778961826d964400f7c29ab11ef095159`](https://etherscan.io/address/0x9c4e680778961826d964400f7c29ab11ef095159) | 7 | 7174.682199 |
| [`0xda807318571cd0d256654889f96e2867a79e680d`](https://etherscan.io/address/0xda807318571cd0d256654889f96e2867a79e680d) | 7 | 39513 |
| [`0x7107ed4e2c574763b7048ddddbe5a2e37e5a1865`](https://etherscan.io/address/0x7107ed4e2c574763b7048ddddbe5a2e37e5a1865) | 6 | 82 |
| [`0x5f27eae9c8555c0770ce8ce372e658cd929b33c9`](https://etherscan.io/address/0x5f27eae9c8555c0770ce8ce372e658cd929b33c9) | 6 | 63 |
| [`0x6df78a09d825bcba41e6fa170895f990bbdd3125`](https://etherscan.io/address/0x6df78a09d825bcba41e6fa170895f990bbdd3125) | 6 | 15300 |
| [`0xb2db0b4170cb8fc189739ad51baba80e2391e715`](https://etherscan.io/address/0xb2db0b4170cb8fc189739ad51baba80e2391e715) | 6 | 22178.302829 |
| [`0x69e35144d5fd8868a3f5fb8ec254012c69f5c020`](https://etherscan.io/address/0x69e35144d5fd8868a3f5fb8ec254012c69f5c020) | 5 | 284020 |
| [`0xc3cf311e04c1f8c74ecf6a795ae760dc6312f345`](https://etherscan.io/address/0xc3cf311e04c1f8c74ecf6a795ae760dc6312f345) | 4 | 130 |
| [`0x77779a804cc67097468c983489ec178cee82947e`](https://etherscan.io/address/0x77779a804cc67097468c983489ec178cee82947e) | 4 | 19900 |

## Concentration (lifetime deposited volume, USDT)

| Bucket | Deposited | % of total |
|---|---:|---:|
| Top 1 | 299996 | 12.37% |
| Top 5 | 1180740.181165 | 48.69% |
| Top 10 | 1615057.482567 | 66.61% |
| Top 20 | 2029483.398003 | 83.70% |
| All 238 | 2424596.94599 | 100% |

### Top 20 beneficiaries by deposited volume

| # | User | Deposited | Withdrawn (finalized) | Net (still owed) |
|---:|---|---:|---:|---:|
| 1 | [`0x34da3160230e7ebeb1ed09bd2b10f9343d3ac3c2`](https://etherscan.io/address/0x34da3160230e7ebeb1ed09bd2b10f9343d3ac3c2) | 299996 | 340080 | -40084 |
| 2 | [`0x69e35144d5fd8868a3f5fb8ec254012c69f5c020`](https://etherscan.io/address/0x69e35144d5fd8868a3f5fb8ec254012c69f5c020) | 284020 | 0 | 284020 |
| 3 | [`0xaf0deb80fc0e973ed194fe1b59e7d196caa18700`](https://etherscan.io/address/0xaf0deb80fc0e973ed194fe1b59e7d196caa18700) | 267014.55 | 266999 | 15.55 |
| 4 | [`0x4649600c339771cb0caf8473a311d2b73ee1e49f`](https://etherscan.io/address/0x4649600c339771cb0caf8473a311d2b73ee1e49f) | 165654.281165 | 0 | 165654.281165 |
| 5 | [`0x167eed49cbdf0a73bebb1e9fc65f729ac8803f7d`](https://etherscan.io/address/0x167eed49cbdf0a73bebb1e9fc65f729ac8803f7d) | 164055.35 | 0 | 164055.35 |
| 6 | [`0xcf169c888b5a80751c1c04c0673c912ccaeb8be6`](https://etherscan.io/address/0xcf169c888b5a80751c1c04c0673c912ccaeb8be6) | 124907.17 | 124902.17 | 5 |
| 7 | [`0xc34aa742e9f6f52c0168dff64df7854ce94c0335`](https://etherscan.io/address/0xc34aa742e9f6f52c0168dff64df7854ce94c0335) | 92827.135449 | 91970.488 | 856.647449 |
| 8 | [`0xa9739739b32c6f0e1c5699979e7c66b67e980d3f`](https://etherscan.io/address/0xa9739739b32c6f0e1c5699979e7c66b67e980d3f) | 84588.615654 | 0 | 84588.615654 |
| 9 | [`0xfc0283aaf71ce8967a1a6fd3f546b96e52e90a65`](https://etherscan.io/address/0xfc0283aaf71ce8967a1a6fd3f546b96e52e90a65) | 70000 | 69995 | 5 |
| 10 | [`0x565a65432ca44a999eb7217815d58594a559ccb2`](https://etherscan.io/address/0x565a65432ca44a999eb7217815d58594a559ccb2) | 61994.380299 | 71985 | -9990.619701 |
| 11 | [`0x29eddad761d48027a7ed6b0cd8469247d33a3c2f`](https://etherscan.io/address/0x29eddad761d48027a7ed6b0cd8469247d33a3c2f) | 51905.27 | 51900.27 | 5 |
| 12 | [`0xed785af2bbc57a69e9f457eaafdf990b8a424aca`](https://etherscan.io/address/0xed785af2bbc57a69e9f457eaafdf990b8a424aca) | 47893.79 | 47888.79 | 5 |
| 13 | [`0x1a8561f419735c773071e56879b91a3cf40bf046`](https://etherscan.io/address/0x1a8561f419735c773071e56879b91a3cf40bf046) | 45001.00015 | 0 | 45001.00015 |
| 14 | [`0x19abe57b245e53d1a4172d083ea59cc0478a2d8f`](https://etherscan.io/address/0x19abe57b245e53d1a4172d083ea59cc0478a2d8f) | 40000 | 0 | 40000 |
| 15 | [`0x44903d7f8cd16a60ebf7d6b19f4e4d49dc681991`](https://etherscan.io/address/0x44903d7f8cd16a60ebf7d6b19f4e4d49dc681991) | 40000 | 0 | 40000 |
| 16 | [`0xb3b93964618a317c57ae9ade67ea28f6e6042247`](https://etherscan.io/address/0xb3b93964618a317c57ae9ade67ea28f6e6042247) | 40000 | 0 | 40000 |
| 17 | [`0x99c9d8f1732fc4651f75aff979ab99db240c5cf8`](https://etherscan.io/address/0x99c9d8f1732fc4651f75aff979ab99db240c5cf8) | 40000 | 3990 | 36010 |
| 18 | [`0x797d183c50bbbae9da061488d2ecb61ec915756b`](https://etherscan.io/address/0x797d183c50bbbae9da061488d2ecb61ec915756b) | 39999.145286 | 0 | 39999.145286 |
| 19 | [`0xda807318571cd0d256654889f96e2867a79e680d`](https://etherscan.io/address/0xda807318571cd0d256654889f96e2867a79e680d) | 39513 | 0 | 39513 |
| 20 | [`0x60ea7545277337524a648a1b1140695505f0b202`](https://etherscan.io/address/0x60ea7545277337524a648a1b1140695505f0b202) | 30113.71 | 30108.71 | 5 |

## Round-trippers (deposit ≈ withdrawal, within 1%)

**28** of **75** users that both deposited and withdrew moved money through with near-zero delta.
Most show a delta of exactly **5 USDT** — looks like a fixed withdrawal fee (not documented in public config: `withdrawalMinimum`=50 USDT is the *minimum request size*, not a fee).

| User | Deposited | Withdrawn | Delta | Delta % |
|---|---:|---:|---:|---:|
| [`0xaf0deb80fc0e973ed194fe1b59e7d196caa18700`](https://etherscan.io/address/0xaf0deb80fc0e973ed194fe1b59e7d196caa18700) | 267014.55 | 266999 | 15.55 | 0.00% |
| [`0xcf169c888b5a80751c1c04c0673c912ccaeb8be6`](https://etherscan.io/address/0xcf169c888b5a80751c1c04c0673c912ccaeb8be6) | 124907.17 | 124902.17 | 5 | 0.00% |
| [`0xc34aa742e9f6f52c0168dff64df7854ce94c0335`](https://etherscan.io/address/0xc34aa742e9f6f52c0168dff64df7854ce94c0335) | 92827.135449 | 91970.488 | 856.647449 | 0.92% |
| [`0xfc0283aaf71ce8967a1a6fd3f546b96e52e90a65`](https://etherscan.io/address/0xfc0283aaf71ce8967a1a6fd3f546b96e52e90a65) | 70000 | 69995 | 5 | 0.00% |
| [`0x29eddad761d48027a7ed6b0cd8469247d33a3c2f`](https://etherscan.io/address/0x29eddad761d48027a7ed6b0cd8469247d33a3c2f) | 51905.27 | 51900.27 | 5 | 0.00% |
| [`0xed785af2bbc57a69e9f457eaafdf990b8a424aca`](https://etherscan.io/address/0xed785af2bbc57a69e9f457eaafdf990b8a424aca) | 47893.79 | 47888.79 | 5 | 0.01% |
| [`0x60ea7545277337524a648a1b1140695505f0b202`](https://etherscan.io/address/0x60ea7545277337524a648a1b1140695505f0b202) | 30113.71 | 30108.71 | 5 | 0.01% |
| [`0x15d3435f25eb464ea86853037da94137bd76ef70`](https://etherscan.io/address/0x15d3435f25eb464ea86853037da94137bd76ef70) | 22454.67 | 22449.67 | 5 | 0.02% |
| [`0xeb1973116b20bf7fa6fd1efd0faa70cefc98660e`](https://etherscan.io/address/0xeb1973116b20bf7fa6fd1efd0faa70cefc98660e) | 21004 | 20915.95 | 88.05 | 0.41% |
| [`0x0bd27fac898a59680b9dc92bb7378df610825e8d`](https://etherscan.io/address/0x0bd27fac898a59680b9dc92bb7378df610825e8d) | 20000 | 20003.08 | -3.08 | 0.01% |
| [`0x6df78a09d825bcba41e6fa170895f990bbdd3125`](https://etherscan.io/address/0x6df78a09d825bcba41e6fa170895f990bbdd3125) | 15300 | 15295 | 5 | 0.03% |
| [`0xb21df4c9cdea6907db61ac1a64b85df1545eba40`](https://etherscan.io/address/0xb21df4c9cdea6907db61ac1a64b85df1545eba40) | 10000 | 9907.35 | 92.65 | 0.92% |
| [`0x11d0b9058104247be40744b1e5a708fc0ae8f7cc`](https://etherscan.io/address/0x11d0b9058104247be40744b1e5a708fc0ae8f7cc) | 10000 | 9995 | 5 | 0.05% |
| [`0x7b451683339bbe92f5c8fdad22dc6df17c5f80b4`](https://etherscan.io/address/0x7b451683339bbe92f5c8fdad22dc6df17c5f80b4) | 9984.94 | 9979.94 | 5 | 0.05% |
| [`0xd726264a33b5279558f548743892b1f19266a0bd`](https://etherscan.io/address/0xd726264a33b5279558f548743892b1f19266a0bd) | 9010 | 9005 | 5 | 0.05% |
| [`0xcb60206786381a8b526dc492d2e21adc4065a12a`](https://etherscan.io/address/0xcb60206786381a8b526dc492d2e21adc4065a12a) | 5555 | 5550 | 5 | 0.09% |
| [`0xfad6f9eb4254852523f6f701924df2842e9ae6c6`](https://etherscan.io/address/0xfad6f9eb4254852523f6f701924df2842e9ae6c6) | 3542.7 | 3537.7 | 5 | 0.14% |
| [`0x56ff84836c6c2ae5eee0933f9574db62349fecbf`](https://etherscan.io/address/0x56ff84836c6c2ae5eee0933f9574db62349fecbf) | 2000 | 1995 | 5 | 0.25% |
| [`0x8f050101926c5282379908d5173c71135ec04a0d`](https://etherscan.io/address/0x8f050101926c5282379908d5173c71135ec04a0d) | 1992.2 | 1987.2 | 5 | 0.25% |
| [`0xdfa27d9981ed8f88a8f9310f6d575a3df0051005`](https://etherscan.io/address/0xdfa27d9981ed8f88a8f9310f6d575a3df0051005) | 1991.59 | 1986.59 | 5 | 0.25% |
| [`0x2c8f1105c372f9e8c414a19ce673114a090b58a3`](https://etherscan.io/address/0x2c8f1105c372f9e8c414a19ce673114a090b58a3) | 1889.464 | 1884.464 | 5 | 0.26% |
| [`0x3bd77b00f02c8bcff586c565e2c5e6b6c5878ec3`](https://etherscan.io/address/0x3bd77b00f02c8bcff586c565e2c5e6b6c5878ec3) | 1009.28 | 1004.28 | 5 | 0.49% |
| [`0x04b9889ff49f4be078aa54c1e4a6eb40ec476bb8`](https://etherscan.io/address/0x04b9889ff49f4be078aa54c1e4a6eb40ec476bb8) | 999.64 | 994.64 | 5 | 0.50% |
| [`0xe92bc099698687f7a32cd68577611b1beae5d401`](https://etherscan.io/address/0xe92bc099698687f7a32cd68577611b1beae5d401) | 629.81 | 624.81 | 5 | 0.79% |
| [`0x8d99f72b095c1aeaebaaca11de41bead946cc359`](https://etherscan.io/address/0x8d99f72b095c1aeaebaaca11de41bead946cc359) | 598.85 | 593.85 | 5 | 0.83% |
| [`0xb0959ca01228a69074a77eebc3cb7858f35b0a2b`](https://etherscan.io/address/0xb0959ca01228a69074a77eebc3cb7858f35b0a2b) | 598 | 593 | 5 | 0.83% |
| [`0x4af764f04db300a4bbf26d51188e942aad74a5d4`](https://etherscan.io/address/0x4af764f04db300a4bbf26d51188e942aad74a5d4) | 562.21 | 557.21 | 5 | 0.88% |
| [`0xdf9b68e9ce22048f1ae5fb10abb8c70874347f86`](https://etherscan.io/address/0xdf9b68e9ce22048f1ae5fb10abb8c70874347f86) | 211.569371 | 211.279371 | 0.29 | 0.13% |

## Methodology

- Event logs via [Envio HyperSync](https://docs.envio.dev/docs/HyperSync).
- Deposits counted by `AssetDeposited`, summed per `beneficiary` (balance owner — `depositor` can differ when using Permit2).
- Withdrawals counted as finalized when latest `WithdrawalStatusChanged.newStatus ∈ {2 Approved, 5 Completed}`.
- On-chain reads (`slpVault`, `getTotalDeposited`, `balanceOf`) via public RPC.
