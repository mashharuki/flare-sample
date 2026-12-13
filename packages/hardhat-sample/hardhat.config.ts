import hardhatToolboxViem from "@nomicfoundation/hardhat-toolbox-viem";
import "dotenv/config";
import { defineConfig } from "hardhat/config";
import {
  counterDecrementTask,
  counterGetTask,
  counterIncrementByTask,
  counterIncrementTask,
  counterInfoTask,
  counterResetTask,
} from "./tasks/index.js";

const { PRIVATE_KEY } = process.env;

/** Flare 系 HTTP ネットワークの共通設定 */
const httpNetwork = (url: string) => ({
  type: "http" as const,
  chainType: "generic" as const,
  url,
  accounts: [`${PRIVATE_KEY}`],
});

if (!PRIVATE_KEY) {
  throw new Error("PRIVATE_KEY is not set in the environment variables.");
}

/**
 * hardhatの設定ファイル
 */
export default defineConfig({
  plugins: [hardhatToolboxViem],

  tasks: [
    counterGetTask,
    counterIncrementTask,
    counterIncrementByTask,
    counterDecrementTask,
    counterResetTask,
    counterInfoTask,
  ],

  solidity: {
    version: "0.8.28",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },

  networks: {
    // ローカルシミュレーション（開発・テスト用）
    hardhat: {
      type: "edr-simulated",
      chainType: "generic",
    },

    // Flare Coston2 テストネット（Chain ID: 114）
    coston2: httpNetwork("https://coston2-api.flare.network/ext/C/rpc"),

    // Flare Coston テストネット（Chain ID: 16）
    coston: httpNetwork("https://coston-api.flare.network/ext/C/rpc"),

    // Songbird Canary ネットワーク（Chain ID: 19）
    songbird: httpNetwork("https://songbird-api.flare.network/ext/C/rpc"),

    // Flare Mainnet（Chain ID: 14）
    flare: httpNetwork("https://flare-api.flare.network/ext/C/rpc"),
  },

  test: {
    solidity: {
      timeout: 40000,
    },
  },
});
