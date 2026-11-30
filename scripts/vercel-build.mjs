import { spawnSync } from "node:child_process";

function run(command, args) {
  const executable = process.platform === "win32" ? `${command}.cmd` : command;
  const result = spawnSync(executable, args, {
    stdio: "inherit",
    shell: process.platform === "win32"
  });

  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

run("pnpm", ["exec", "prisma", "generate"]);

if (process.env.VERCEL_ENV === "production") {
  const required = ["DATABASE_URL", "DIRECT_URL", "ADMIN_EMAIL", "ADMIN_PASSWORD", "NEXTAUTH_SECRET"];
  const missing = required.filter((name) => !process.env[name]);

  if (missing.length > 0) {
    console.error(`Missing production environment variables: ${missing.join(", ")}`);
    process.exit(1);
  }

  run("pnpm", ["exec", "prisma", "migrate", "deploy"]);
  run("pnpm", ["exec", "prisma", "db", "seed"]);
}

run("pnpm", ["exec", "next", "build"]);
