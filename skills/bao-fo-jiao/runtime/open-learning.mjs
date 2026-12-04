#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SERVE = path.join(HERE, 'serve.mjs');
const ROOT = process.env.BAO_FO_JIAO_HOME || path.join(os.homedir(), '.zhiwu-learning');
const PORT = Number(process.env.BAO_FO_JIAO_PORT) || 4178;
const BASE = `http://127.0.0.1:${PORT}`;
const APP = 'bao-fo-jiao-learning';
const CODE = String(Math.max(...['serve.mjs', 'render.mjs'].map((name) => fs.statSync(path.join(HERE, name)).mtimeMs)));

function fail(message) {
  console.error(message);
  process.exit(1);
}

if (process.platform !== 'darwin') fail('抱佛脚交互学习页目前只支持 macOS。');
if (Number(process.versions.node.split('.')[0]) < 18) fail('抱佛脚交互学习页需要 Node.js 18 或更新版本。');

const handoffPath = process.argv[2];
if (!handoffPath) fail('缺少学习计划交接文件。');
let handoff;
try {
  handoff = JSON.parse(fs.readFileSync(path.resolve(handoffPath), 'utf8'));
} catch {
  fail('读取学习计划交接文件失败。');
} finally {
  try { fs.rmSync(path.resolve(handoffPath), { force: true }); } catch { /* 清理失败不影响打开学习页 */ }
}

if (typeof handoff?.question !== 'string' || !handoff.question.trim() || !handoff?.topic || typeof handoff.topic !== 'object') {
  fail('学习计划信息不完整，无法创建交互学习项目。');
}

const cli = spawnSync('claude', ['--version'], { stdio: 'ignore' });
if (cli.error?.code === 'ENOENT') fail('交互学习页需要已安装并登录的 Claude Code。');
if (cli.status !== 0) fail('Claude Code 命令不可用，请确认已安装后再进入交互学习。');
const auth = spawnSync('claude', ['auth', 'status'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 20000 });
if (auth.status === 0) {
  try { if (JSON.parse(auth.stdout).loggedIn === false) fail('Claude Code 尚未登录。请先登录，再进入抱佛脚交互学习。'); } catch (error) {
    if (error?.code === undefined && error?.message?.startsWith('Claude Code')) throw error;
  }
}

async function status() {
  try {
    const response = await fetch(`${BASE}/__bofj`, { signal: AbortSignal.timeout(800) });
    if (!response.ok) return 'other';
    const result = await response.json();
    return result?.app === APP ? result : 'other';
  } catch {
    return null;
  }
}

let running = await status();
if (running === 'other') fail(`本机端口 ${PORT} 已被其他程序占用，抱佛脚交互学习页没有启动。`);
if (running && running.code !== CODE) {
  spawnSync(process.execPath, [SERVE, 'stop'], { stdio: 'ignore', env: process.env });
  running = null;
}
if (!running) {
  fs.mkdirSync(ROOT, { recursive: true });
  const log = fs.openSync(path.join(ROOT, 'server.log'), 'a');
  const child = spawn(process.execPath, [SERVE, 'run'], { detached: true, stdio: ['ignore', log, log], env: process.env });
  child.unref();
  fs.closeSync(log);
  for (let attempt = 0; attempt < 80 && !running; attempt++) {
    await new Promise((resolve) => setTimeout(resolve, 100));
    running = await status();
    if (running === 'other') fail(`本机端口 ${PORT} 已被其他程序占用，抱佛脚交互学习页没有启动。`);
  }
}
if (!running) fail(`交互学习服务启动失败。可以检查日志：${path.join(ROOT, 'server.log')}`);

const response = await fetch(`${BASE}/api/new`, {
  method: 'POST',
  headers: { 'content-type': 'application/json', origin: BASE },
  body: JSON.stringify({ q: handoff.question.trim(), topic: handoff.topic }),
});
if (!response.ok) fail(`创建交互学习项目失败（HTTP ${response.status}）。`);
const { slug } = await response.json();
if (typeof slug !== 'string') fail('交互学习服务没有返回项目地址。');

const url = `${BASE}/${slug}/?ask=${encodeURIComponent(handoff.question.trim())}`;
try {
  execFileSync('/usr/bin/open', [url], { stdio: 'ignore' });
} catch {
  fail(`学习项目已创建，但浏览器没有打开。请在浏览器打开：${url}`);
}
console.log('抱佛脚交互学习页已打开。起点诊断和后续练习会在学习页中进行。');
