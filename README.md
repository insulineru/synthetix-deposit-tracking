# synthetix-deposit-tracking

On-chain analytics for the Synthetix perps deposit contract [`0xD625…d37B`](https://etherscan.io/address/0xD62595c3c23B690BAEE0935e107A209Cb1Dbd37B) on Ethereum mainnet.

Streams every `AssetDeposited`, `WithdrawalRequested`, `WithdrawalStatusChanged` event since contract deployment via [Envio HyperSync](https://docs.envio.dev/docs/HyperSync), and reads live on-chain state for a sanity check. Output lands in `output.md`.

> Full write-up of findings: **TODO: post link**

## What you get

- Event totals (deposits, withdrawal requests, finalized withdrawals)
- Unique user counts (depositors / beneficiaries / withdrawers, plus addresses that withdrew without depositing)
- Per-token flow: total deposited, total finalized-withdrawn, net still in contract — reconciled against `getTotalDeposited()` and `balanceOf()`
- Concentration (top-1/5/10/20 beneficiaries by lifetime deposit volume)
- Repeat depositors histogram (one-timers vs power users)
- Round-trippers — users whose deposit ≈ withdrawal (money passed through without meaningful PnL)

Hard-coded for USDT as the only supported collateral today; the code trivially generalizes if/when more are added.

## Usage

```bash
bun install
cp .env.example .env  # then fill in the tokens below
bun run index.ts
```

### Required env vars

| Var | Purpose | Where to get it |
|---|---|---|
| `HYPERSYNC_TOKEN` | Auth for Envio HyperSync (free tier is plenty) | <https://envio.dev/app/api-tokens> |
| `ALCHEMY_API_KEY` | *(optional)* Ethereum RPC for the on-chain-state reads. Falls back to `ethereum-rpc.publicnode.com` if unset | <https://dashboard.alchemy.com> |

### Output

Running the script produces:
- `output.md` — the full report (markdown, safe to paste into GitHub / Obsidian)
- A one-line console summary with top-5 concentration and one-timer percentage

## Files

- `index.ts` — pipeline: stream events → read chain state → build report
- `constants.ts` — contract address, deploy block, event signatures, status enum, known-address labels
- `output.md` — generated report (committed as a snapshot)

## Stack

- [Bun](https://bun.sh) runtime + TypeScript
- [viem](https://viem.sh) for on-chain reads and ABI parsing
- [@envio-dev/hypersync-client](https://www.npmjs.com/package/@envio-dev/hypersync-client) for bulk log streaming

## License

MIT
