import { toEventSelector } from "viem";

export const CONTRACT = "0xD62595c3c23B690BAEE0935e107A209Cb1Dbd37B".toLowerCase();
export const DEPLOY_BLOCK = 23_739_792;
export const USDT = "0xdac17f958d2ee523a2206206994597c13d831ec7";

export const EVENTS = {
  Deposited:
    "event AssetDeposited(address indexed depositor, address indexed beneficiary, address indexed token, uint256 amount, uint256 subAccountId)",
  WithdrawalReq:
    "event WithdrawalRequested(uint256 indexed withdrawalId, address indexed user, address[] tokens, uint256[] amounts, uint256 timestamp)",
  WithdrawalStatus:
    "event WithdrawalStatusChanged(uint256 indexed withdrawalId, address indexed user, uint8 indexed newStatus, uint256 reasonCode)",
} as const;

export const TOPIC = {
  Deposited: toEventSelector(EVENTS.Deposited),
  WithdrawalReq: toEventSelector(EVENTS.WithdrawalReq),
  WithdrawalStatus: toEventSelector(EVENTS.WithdrawalStatus),
};

// Withdrawal status enum: code → { label, final }.
// "final" means the withdrawal actually left the contract (not Pending/Disputed/Rejected).
export const STATUSES: Record<number, { label: string; final: boolean }> = {
  0: { label: "None", final: false },
  1: { label: "Pending", final: false },
  2: { label: "Approved", final: true },
  3: { label: "Disputed", final: false },
  4: { label: "Rejected", final: false },
  5: { label: "Completed", final: true },
  6: { label: "Cancelled", final: false },
};

