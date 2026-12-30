import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Agent rules live only in the AGENTS.md at the repository root. Without these
  // two options, "next dev" writes a second one into this folder. agentUpgrade
  // also controls the upgrade reminders in the terminal, which are now off.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
  },
};

export default nextConfig;
