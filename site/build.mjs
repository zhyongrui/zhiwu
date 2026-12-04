import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const dist = path.join(here, "dist");

await rm(dist, { recursive: true, force: true });
await mkdir(path.join(dist, "assets"), { recursive: true });
await mkdir(path.join(dist, "skill", "agents"), { recursive: true });
await mkdir(path.join(dist, "skill", "scripts"), { recursive: true });
await cp(path.join(here, "index.html"), path.join(dist, "index.html"));
await cp(path.join(here, "styles.css"), path.join(dist, "styles.css"));
await cp(path.join(here, "assets", "learning-map.png"), path.join(dist, "assets", "learning-map.png"));
await cp(path.join(root, "skills", "bao-fo-jiao", "SKILL.md"), path.join(dist, "skill", "SKILL.md"));
await cp(path.join(root, "skills", "bao-fo-jiao", "VERSION"), path.join(dist, "skill", "VERSION"));
await cp(path.join(root, "skills", "bao-fo-jiao", "RELEASE_NOTES.md"), path.join(dist, "skill", "RELEASE_NOTES.md"));
await cp(path.join(root, "skills", "bao-fo-jiao", "agents", "openai.yaml"), path.join(dist, "skill", "agents", "openai.yaml"));
await cp(path.join(root, "skills", "bao-fo-jiao", "scripts", "check_update.py"), path.join(dist, "skill", "scripts", "check_update.py"));
const version = (await readFile(path.join(root, "skills", "bao-fo-jiao", "VERSION"), "utf8")).trim();
await writeFile(path.join(dist, "skill", "version.json"), JSON.stringify({ name: "bao-fo-jiao", version }) + "\n");

const prompt = "请安装抱佛脚 skill 到当前 Agent 的个人 skills 目录下 bao-fo-jiao/：下载 https://zhiwu.net.cn/skill/SKILL.md、https://zhiwu.net.cn/skill/VERSION、https://zhiwu.net.cn/skill/RELEASE_NOTES.md、https://zhiwu.net.cn/skill/scripts/check_update.py；若平台支持界面元数据，再下载 https://zhiwu.net.cn/skill/agents/openai.yaml。不要访问 GitHub，也不要运行其他命令。完成后告诉我如何调用。";
const manifest = {
  name: "抱佛脚",
  description: "知悟提供的抱佛脚学习 skill，陪学生学习、复习和备考。",
  prompt,
  skill: "https://zhiwu.net.cn/skill/SKILL.md",
};
await writeFile(path.join(dist, "install.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log(`Built static site at ${dist}`);
