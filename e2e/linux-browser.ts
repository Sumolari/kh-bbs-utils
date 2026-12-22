import { execFileSync } from "node:child_process";
import playwrightPackage from "@playwright/test/package.json";

// The reference screenshots come from Linux arm64 on all machines: the Mac makes them, CI on
// ubuntu-24.04-arm compares them. Pixels are the same only with the same browser, fonts and
// architecture, so Chromium always runs in the official Playwright image, at the version of
// @playwright/test. The container runtime does not change the pixels. The static server and the test
// runner stay on the host: the browser gets the localhost pages through the runner
// (connectOptions.exposeNetwork in playwright.config.ts).
export const LINUX_BROWSER_PORT = 3100;

const CONTAINER_NAME = "kh-bbs-utils-playwright";
const READY_TIMEOUT_MS = 120_000;
const { version } = playwrightPackage;
const image = `mcr.microsoft.com/playwright:v${version}-noble`;

// The first runtime that is installed. PLAYWRIGHT_CONTAINER_RUNTIME selects one. On macOS, Apple
// container comes first: it runs each container in its own virtual machine, so other containers do
// not slow the browser down. In a shared Podman machine, the suite took 84 to 345 s; with Apple
// container, 59 to 105 s, with the same pixels.
const RUNTIMES =
  process.platform === "darwin"
    ? (["container", "podman", "docker"] as const)
    : (["podman", "docker", "container"] as const);
type Runtime = (typeof RUNTIMES)[number];

function succeeds(command: string, args: string[]) {
  try {
    execFileSync(command, args, { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

function findRuntime(): Runtime {
  const requested = process.env.PLAYWRIGHT_CONTAINER_RUNTIME;
  const runtime = requested
    ? RUNTIMES.find((candidate) => candidate === requested)
    : RUNTIMES.find((candidate) => succeeds(candidate, ["--version"]));
  if (!runtime) {
    throw new Error(
      `The end-to-end tests need one of these commands: ${RUNTIMES.join(", ")} (PLAYWRIGHT_CONTAINER_RUNTIME=${requested ?? ""}). See "Tests" in README.md.`,
    );
  }
  return runtime;
}

function run(runtime: Runtime, args: string[], { quiet = false } = {}) {
  execFileSync(runtime, args, {
    stdio: ["ignore", "ignore", quiet ? "ignore" : "inherit"],
  });
}

// On macOS, Podman runs the containers in a virtual machine. 6 GiB: the browser container uses up
// to 4 GiB with the parallel workers.
function startPodmanMachine() {
  const machines: { Running: boolean }[] = JSON.parse(
    execFileSync("podman", ["machine", "list", "--format", "json"], {
      encoding: "utf8",
    }),
  );
  if (machines.length === 0) {
    run("podman", ["machine", "init", "--memory", "6144", "--now"]);
  } else if (!machines.some((machine) => machine.Running)) {
    run("podman", ["machine", "start"]);
  }
}

// Apple container (https://github.com/apple/container) needs its service and a Linux kernel.
function startAppleContainerService() {
  if (succeeds("container", ["system", "status"])) return;
  run("container", ["system", "start", "--enable-kernel-install"]);
}

async function waitForServer(runtime: Runtime) {
  const deadline = Date.now() + READY_TIMEOUT_MS;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`http://127.0.0.1:${LINUX_BROWSER_PORT}/`);
      if (response.ok) return;
    } catch {
      // The server does not listen yet.
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(
    `The Playwright server in the ${CONTAINER_NAME} container did not start in ${READY_TIMEOUT_MS / 1000} s. See \`${runtime} logs ${CONTAINER_NAME}\`.`,
  );
}

export default async function startLinuxBrowser() {
  const runtime = findRuntime();
  if (runtime === "podman" && process.platform === "darwin") {
    startPodmanMachine();
  }
  if (runtime === "container") startAppleContainerService();
  // The container of the last run stays after it stops (no --rm), so `<runtime> logs
  // kh-bbs-utils-playwright` shows why it stopped. It also keeps the port, so it goes now.
  try {
    run(runtime, ["rm", "-f", CONTAINER_NAME], { quiet: true });
  } catch {
    // There is no container to remove.
  }
  run(runtime, [
    "run",
    "--detach",
    "--init",
    "--name",
    CONTAINER_NAME,
    "--user",
    "pwuser",
    "--workdir",
    "/home/pwuser",
    // Apple container gives 1 GiB by default: too little for the parallel workers, and it swaps.
    ...(runtime === "container" ? ["--memory", "4G"] : []),
    "--publish",
    `127.0.0.1:${LINUX_BROWSER_PORT}:${LINUX_BROWSER_PORT}`,
    image,
    "/bin/sh",
    "-c",
    `npx -y playwright@${version} run-server --port ${LINUX_BROWSER_PORT} --host 0.0.0.0`,
  ]);
  await waitForServer(runtime);

  return () => run(runtime, ["stop", CONTAINER_NAME]);
}
