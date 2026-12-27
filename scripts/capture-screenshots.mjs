#!/usr/bin/env node
/**
 * Capture live Chapter 4 production screenshots (1280x800, light mode)
 * from the running Campus Notice Board Next.js server into chapters/figures/.
 *
 * Usage:
 *   BASE_URL=http://127.0.0.1:3456 node scripts/capture-screenshots.mjs
 */

import { createRequire } from "module";
import { spawn } from "child_process";
import fs from "fs";
import path from "path";
import os from "os";

const require = createRequire(import.meta.url);

function loadPlaywright() {
  const candidates = [
    "playwright",
    "playwright-core",
    path.join(
      os.homedir(),
      ".cache/yarn/v6/npm-playwright-core-1.58.1-d63be2c9b7dcbdb035beddd4b42437bd3ca89107-integrity/node_modules/playwright-core"
    ),
  ];
  for (const mod of candidates) {
    try {
      return require(mod);
    } catch {
      // try next candidate
    }
  }
  throw new Error(
    "Could not locate playwright or playwright-core. Install playwright-core or set NODE_PATH."
  );
}

function findChromeBinary() {
  const candidates = [
    process.env.CHROME_PATH,
    path.join(
      os.homedir(),
      ".cache/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-linux64/chrome-headless-shell"
    ),
    path.join(
      os.homedir(),
      ".cache/ms-playwright/chromium-1234/chrome-linux64/chrome"
    ),
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ].filter(Boolean);

  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return undefined;
}

const { chromium } = loadPlaywright();
const PORT = process.env.PORT || "3460";
const BASE_URL = process.env.BASE_URL || `http://127.0.0.1:${PORT}`;
const OUT_DIR = path.resolve(process.cwd(), "chapters/figures");
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync("/tmp/chrome-cfg", { recursive: true });
fs.mkdirSync("/tmp/chrome-cache", { recursive: true });
fs.mkdirSync("/tmp/chrome-home", { recursive: true });

function startProdServer(port) {
  return new Promise((resolve, reject) => {
    const child = spawn(
      process.execPath,
      [path.resolve(process.cwd(), "node_modules/next/dist/bin/next"), "start", "-H", "127.0.0.1", "-p", String(port)],
      { cwd: process.cwd(), stdio: ["ignore", "pipe", "pipe"] }
    );
    let logs = "";
    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      reject(new Error(`Timed out starting Next.js server on port ${port}:\n${logs}`));
    }, 30000);
    const onData = (chunk) => {
      const text = chunk.toString();
      logs += text;
      if (text.includes("Ready in")) {
        clearTimeout(timer);
        resolve(child);
      }
    };
    child.stdout.on("data", onData);
    child.stderr.on("data", onData);
    child.on("exit", (code) => {
      clearTimeout(timer);
      reject(new Error(`Next.js server exited early (code ${code}):\n${logs}`));
    });
  });
}

const VIEWPORT = { width: 1280, height: 800 };

async function forceLightMode(page) {
  await page.evaluate(() => {
    localStorage.setItem("campus-theme", "light");
    document.documentElement.classList.remove("dark");
    document.querySelectorAll("nextjs-portal").forEach((el) => {
      el.style.display = "none";
    });
  });
  await page.waitForTimeout(200);
}

async function loginAs(page, email, password = "password123") {
  await page.goto(`${BASE_URL}/login`, { waitUntil: "networkidle", timeout: 25000 });
  await forceLightMode(page);
  await page.fill("#email", email);
  await page.fill("#password", password);
  await page.getByRole("button", { name: /^Sign in$/i }).click();
  await page.waitForURL("**/dashboard", { timeout: 20000 });
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(500);
  await forceLightMode(page);
}

async function main() {
  let server = null;
  if (!process.env.BASE_URL) {
    console.log(`Starting local production server on ${BASE_URL}...`);
    server = await startProdServer(PORT);
  }

  const executablePath = findChromeBinary();
  const browser = await chromium.launch({
    executablePath,
    headless: true,
    env: {
      ...process.env,
      XDG_CONFIG_HOME: "/tmp/chrome-cfg",
      XDG_CACHE_HOME: "/tmp/chrome-cache",
      HOME: "/tmp/chrome-home",
    },
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
      "--disable-crash-reporter",
    ],
  });

  try {
    // 1. Figure 4.2 — Home Page (public landing, 1280x800 viewport)
    const publicCtx = await browser.newContext({ viewport: VIEWPORT });
    const homePage = await publicCtx.newPage();
    await homePage.goto(`${BASE_URL}/`, { waitUntil: "networkidle", timeout: 25000 });
    await homePage.waitForTimeout(500);
    await forceLightMode(homePage);
    await homePage.screenshot({
      path: path.join(OUT_DIR, "figure-4-2.png"),
      fullPage: false,
    });
    console.log("Captured chapters/figures/figure-4-2.png (Home page)");

    // 2. Figure 4.3 — Login Page (1280x800 viewport)
    await homePage.goto(`${BASE_URL}/login`, { waitUntil: "networkidle", timeout: 25000 });
    await homePage.waitForTimeout(400);
    await forceLightMode(homePage);
    await homePage.screenshot({
      path: path.join(OUT_DIR, "figure-4-3.png"),
      fullPage: false,
    });
    console.log("Captured chapters/figures/figure-4-3.png (Login page)");
    await publicCtx.close();

    // 3. Figure 4.4 — Notice Listing Page (authenticated as Department Publisher)
    const pubCtx = await browser.newContext({ viewport: VIEWPORT });
    const pubPage = await pubCtx.newPage();
    await loginAs(pubPage, "hod.csc@nwukano.edu.ng");
    await pubPage.screenshot({
      path: path.join(OUT_DIR, "figure-4-4.png"),
      fullPage: false,
    });
    console.log("Captured chapters/figures/figure-4-4.png (Notice listing page)");

    // 4. Figure 4.5 — Notice Creation Form (authenticated as Department Publisher, filled preview)
    await pubPage.goto(`${BASE_URL}/dashboard/notices/create`, {
      waitUntil: "networkidle",
      timeout: 25000,
    });
    await pubPage.waitForTimeout(450);
    await forceLightMode(pubPage);
    await pubPage.fill("#title", "CSC 301 Operating Systems Practical Lab Schedule");
    await pubPage.fill(
      "#body",
      "Practical sessions for Group A and Group B commence next Tuesday at 10:00 in Software Lab 2. Bring your lab manual and student ID card."
    );
    await pubPage.selectOption("#departmentId", "1");
    await pubPage.waitForTimeout(250);
    await pubPage.screenshot({
      path: path.join(OUT_DIR, "figure-4-5.png"),
      fullPage: false,
    });
    console.log("Captured chapters/figures/figure-4-5.png (Notice creation form)");
    await pubCtx.close();

    // 5. Figure 4.6 — Admin Dashboard (authenticated as System Administrator)
    const adminCtx = await browser.newContext({ viewport: VIEWPORT });
    const adminPage = await adminCtx.newPage();
    await loginAs(adminPage, "admin@nwukano.edu.ng");
    await adminPage.goto(`${BASE_URL}/admin`, {
      waitUntil: "networkidle",
      timeout: 25000,
    });
    await adminPage.waitForTimeout(500);
    await forceLightMode(adminPage);
    await adminPage.screenshot({
      path: path.join(OUT_DIR, "figure-4-6.png"),
      fullPage: false,
    });
    console.log("Captured chapters/figures/figure-4-6.png (Admin dashboard)");
    await adminCtx.close();
  } finally {
    await browser.close();
    if (server) {
      server.kill("SIGTERM");
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
