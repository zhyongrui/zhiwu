import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const dist = path.join(here, "dist");

await rm(dist, { recursive: true, force: true });
await mkdir(path.join(dist, "assets"), { recursive: true });
await mkdir(path.join(dist, "skill", "agents"), { recursive: true });
await cp(path.join(here, "index.html"), path.join(dist, "index.html"));
await cp(path.join(here, "styles.css"), path.join(dist, "styles.css"));
await cp(path.join(here, "assets", "learning-map.png"), path.join(dist, "assets", "learning-map.png"));
await cp(path.join(root, "skills", "bao-fo-jiao", "SKILL.md"), path.join(dist, "skill", "SKILL.md"));
await cp(path.join(root, "skills", "bao-fo-jiao", "agents", "openai.yaml"), path.join(dist, "skill", "agents", "openai.yaml"));

const prompt = "请从 https://zhiwu.net.cn/skill/SKILL.md 获取并安装抱佛脚 skill 到当前 Agent 的个人 skills 目录下的 bao-fo-jiao/。若平台支持界面元数据，再保存 https://zhiwu.net.cn/skill/agents/openai.yaml。不要访问 GitHub，也不要运行其他命令。完成后告诉我如何调用。";
const manifest = {
  name: "抱佛脚",
  description: "知悟提供的抱佛脚学习 skill，陪学生学习、复习和备考。",
  prompt,
  skill: "https://zhiwu.net.cn/skill/SKILL.md",
};
await writeFile(path.join(dist, "install.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log(`Built static site at ${dist}`);
