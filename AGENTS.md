# AGENTS.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Overview

This repository (`flare-sample`) is a Flare Network verification/tutorial workspace organized as a **Bun workspaces monorepo** (all workspaces live under `packages/`). Run `bun install` once at the repository root (it creates a single root `bun.lock`; per-project lockfiles no longer exist). Currently contains these workspaces:

- **`packages/flare-common/`** (`@flare-sample/common`) — Shared utilities: Coston2 chain/`publicClient`, `createFlareWalletClient()`, env helpers (`DRY_RUN`, `requireEnv`, `resolveAddressFromEnv`), FlareContractsRegistry lookup (`getContractAddress`), `MASTER_ACCOUNT_CONTROLLER_ABI`, `runScript()`, and `@flare-sample/common/deployments` (Hardhat Ignition address loader)
- **`packages/hardhat-sample/`** — Hardhat 3 + Viem + TypeScript + Bun smart contract project targeting Flare Network
- **`packages/fxrp-sample/`** — FAssets (FXRP) integration scripts using Viem + Biome
- **`packages/aa-wallet-sample/`** — Flare Smart Accounts (Account Abstraction) starter project using Viem + XRPL + Biome
- **`packages/firelight-sample/`** — Firelight (stXRP ERC-4626 vault) learning scripts using Viem + Biome
- **`packages/fdc-hello-world/`** — Flare Data Connector (FDC) Payment attestation end-to-end sample (Hardhat 3 + Viem + XRPL)

`fullstack-sample-dapp/` is a separate pnpm workspace and is **not** part of the Bun workspaces.

`fcc-janken/` is a Go + Foundry project (a fork of Flare's `fce-go-scaffold`) and is **not** part of the Bun workspaces. Edit only `fcc-janken/janken/` and its README; leave the shared parts copied from upstream untouched. See `fcc-janken/README.md` for commands.

## Monorepo Tooling (run from the repository root)

```bash
bun install            # install all workspaces
bun run check          # Biome lint + format check (TypeScript / JSON)
bun run check:fix      # apply safe Biome fixes
bun run format         # Biome format (TS/JSON) + Prettier (Solidity only)
bun run typecheck      # tsc --noEmit in workspaces that define `typecheck`
bun run knip           # unused files / exports / dependencies
bun run jscpd          # duplicate code detection (threshold in .jscpd.json)
bun run verify         # check + typecheck + knip + jscpd
```

- Formatting: 2-space indent, line width 100, double quotes (`biome.json`). Prettier handles `*.sol` only (`.prettierrc.json`).
- Per-script `import "dotenv/config"` is no longer needed in projects that import `@flare-sample/common` (it loads `.env` from the current working directory).
- Put code that two or more workspaces need into `packages/flare-common/` instead of copying it.
- `typecheck` is not defined for `hardhat-sample` / `fdc-hello-world` because they have pre-existing type errors.

## hardhat-sample

### Setup

```bash
cd packages/hardhat-sample
bun install
cp .env.example .env  # then set PRIVATE_KEY=0x...
```

Requires Node.js v22+ and Bun v1.0+. `PRIVATE_KEY` must be set or the config throws on startup.

### Common Commands

```bash
# Build / compile contracts
bun run build

# Run all tests (Solidity + TypeScript)
bun test

# Run only Solidity tests (forge-std)
bun run test:solidity

# Run only TypeScript/Node tests
bun run test:node

# Format / format check: run `bun run format` / `bun run format:check` from the repository root
```

### Deploy

```bash
bun run deploy:local      # local Hardhat node
bun run deploy:coston2    # Flare Coston2 testnet (Chain ID 114)
bun run deploy:songbird   # Songbird (Chain ID 19)
```

Deployed addresses are saved to `ignition/deployments/chain-{chainId}/deployed_addresses.json` and auto-loaded by tasks via `@flare-sample/common/deployments` (`packages/flare-common/src/deployments.ts`).

### Contract Interaction Tasks (Coston2)

```bash
bun run counter:get
bun run counter:increment
bun run counter:increment-by -- --amount 5
bun run counter:decrement
bun run counter:reset       # owner only
bun run counter:info

# Other networks: pass --network directly
bun hardhat counter:get --network songbird
```

## Architecture

### Contracts (`contracts/`)

- `Counter.sol` — Owner-controlled counter with increment/decrement/reset and custom errors
- `SimpleStorage.sol` — Text + number storage
- `Counter.t.sol` — Solidity-level tests using forge-std

### Hardhat Tasks (`tasks/`)

Tasks are registered in `hardhat.config.ts` via the `tasks` array (Hardhat 3 style). Each task reads the deployed contract address from the ignition deployments JSON — no manual address passing needed.

### Ignition Modules (`ignition/modules/`)

Deployment modules for Hardhat Ignition. Chain-specific deployment artifacts live in `ignition/deployments/`.

### Test Files (`test/`)

TypeScript tests using Viem + Node's built-in `node:test` runner. Run via `bun run test:node`.

## Hardhat 3 vs Hardhat 2 Key Differences

| Item | Hardhat 3 |
|---|---|
| Config format | `defineConfig()` + ESM (`"type": "module"`) |
| Plugin registration | `plugins` array in config (not side-effect imports) |
| Build command | `hardhat build` (not `compile`) |
| Task params | `.addOption()` (not `.addParam()`) |
| Network connection | `await network.connect()` |

## Networks

| Network | Chain ID | Purpose |
|---|---|---|
| Coston2 | 114 | Flare testnet (recommended) |
| Coston | 16 | Songbird testnet |
| Songbird | 19 | Canary network |
| Flare | 14 | Mainnet |

Testnet faucet: https://faucet.flare.network/coston2  
Block explorer: https://coston2-explorer.flare.network

## aa-wallet-sample

Flare Smart Accounts starter project. XRPL users can interact with the Flare chain without holding any FLR.

### Setup

```bash
cd packages/aa-wallet-sample
bun install
cp .env.example .env  # set XRPL_SEED and optionally PRIVATE_KEY
```

Requires Bun v1.0+. `XRPL_SEED` must be set for scripts 01/02/04. `PRIVATE_KEY` is needed for script 05.

### Common Commands

```bash
# Step 1: Get your Flare smart account address from XRPL address
bun run 01:get-smart-account

# Step 2: Check FLR/FXRP balances of the smart account
bun run 02:check-balances

# Step 3: See payment reference encoding examples (no network needed)
bun run 03:encode-instructions

# Step 4: Send FXRP transfer instruction via XRPL Payment
bun run 04:send-fxrp-transfer

# Step 5: Register and encode a custom instruction
bun run 05:custom-instruction

# Format: run `bun run format` from the repository root
```

### Architecture

- `src/utils/constants.ts` — ABIs, contract addresses, `getMasterAccountControllerAddress()` (Coston2 client and registry lookup come from `@flare-sample/common`)
- `src/helpers/paymentRef.ts` — 32-byte payment reference encode/decode
- `src/scripts/` — Step-by-step learning scripts

### Key Contracts

| Contract | Address | Network |
|---|---|---|
| FlareContractsRegistry | `0xaD67FE66660Fb8dFE9d6b1b4240d8650e30F6019` | All Flare networks |
| MasterAccountController | `0x434936d47503353f06750Db1A444DBDC5F0AD37c` | All Flare networks |

XRPL Testnet faucet: https://xrpl.org/resources/dev-tools/xrp-faucets  
Flare Smart Accounts docs: https://dev.flare.network/smart-accounts/

## firelight-sample

Learning scripts for the Firelight vault (deposit FXRP, receive stXRP) on Coston2. Write scripts default to `DRY_RUN=true`.

### Setup

```bash
cd packages/firelight-sample
bun install
cp .env.example .env  # set ACCOUNT_ADDRESS (read-only) or PRIVATE_KEY (testnet only)
```

### Common Commands

```bash
# Read-only
bun run 01:vault-info          # vault address, total assets, stXRP rate, periods
bun run 02:check-position      # stXRP balance, maxDeposit/maxRedeem, pending withdrawals

# Writes (DRY RUN unless DRY_RUN=false)
bun run 03:deposit             # approve + deposit
bun run 04:request-redeem      # redeem -> withdrawal request for the current period
bun run 05:claim-withdraw      # claimWithdraw(period) for finished periods

# No network writes
bun run 06:encode-instructions # Smart Accounts Firelight instructions 0x11/0x12/0x13

bun run typecheck
# Format: run `bun run format` from the repository root
```

### Architecture

- `src/constants.ts` — Firelight vault ABI (ERC-4626 + period/withdrawal functions), `resolveFirelightVault()` (env override, else `MasterAccountController.vaults()` with `vaultType = 1`)
- `src/scripts/` — Step-by-step learning scripts

Firelight `redeem`/`withdraw` create a withdrawal request for the current period and burn shares; assets are claimed with `claimWithdraw(period)` after that period ends.

Firelight docs: https://dev.flare.network/fxrp/firelight
