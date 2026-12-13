/**
 * Flare Smart Accounts — MasterAccountController の ABI
 *
 * 公式ドキュメント: https://dev.flare.network/smart-accounts/
 */

/** MasterAccountController ABI */
export const MASTER_ACCOUNT_CONTROLLER_ABI = [
  {
    name: "getPersonalAccount",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "xrplAddress", type: "string" }],
    outputs: [{ name: "", type: "address" }],
  },
  {
    name: "getXrplProviderWallets",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "string[]" }],
  },
  {
    // ReaderFacet.vaults()。getVaults() は 3 つの配列を返すため、タプル配列で受け取れる vaults() を使う
    name: "vaults",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [
      {
        name: "",
        type: "tuple[]",
        components: [
          { name: "vaultId", type: "uint256" },
          { name: "vaultAddress", type: "address" },
          { name: "vaultType", type: "uint8" },
        ],
      },
    ],
  },
  {
    name: "getAgentVaults",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [
      {
        name: "",
        type: "tuple[]",
        components: [
          { name: "id", type: "uint256" },
          { name: "addr", type: "address" },
        ],
      },
    ],
  },
  {
    name: "registerCustomInstruction",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      {
        name: "calls",
        type: "tuple[]",
        components: [
          { name: "targetContract", type: "address" },
          { name: "value", type: "uint256" },
          { name: "data", type: "bytes" },
        ],
      },
    ],
    outputs: [],
  },
  {
    name: "encodeCustomInstruction",
    type: "function",
    stateMutability: "pure",
    inputs: [
      {
        name: "calls",
        type: "tuple[]",
        components: [
          { name: "targetContract", type: "address" },
          { name: "value", type: "uint256" },
          { name: "data", type: "bytes" },
        ],
      },
    ],
    outputs: [{ name: "", type: "bytes32" }],
  },
] as const;
