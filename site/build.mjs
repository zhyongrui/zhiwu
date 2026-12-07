import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const dist = path.join(here, "dist");

await rm(dist, { recursive: true, force: true });
await mkdir(path.join(dist, "assets"), { recursive: true });
await mkdir(path.join(dist, "skill"), { recursive: true });
await cp(path.join(here, "index.html"), path.join(dist, "index.html"));
await cp(path.join(here, "skills-directory.html"), path.join(dist, "skills-directory.html"));
await cp(path.join(here, "styles.css"), path.join(dist, "styles.css"));
await cp(path.join(here, "assets", "developer-wechat.png"), path.join(dist, "assets", "developer-wechat.png"));
await cp(path.join(here, "assets", "learning-map.png"), path.join(dist, "assets", "learning-map.png"));
await cp(path.join(here, "assets", "bao-fo-jiao-study.jpg"), path.join(dist, "assets", "bao-fo-jiao-study.jpg"));
await cp(path.join(here, "assets", "bao-fo-jiao-study-night.jpg"), path.join(dist, "assets", "bao-fo-jiao-study-night.jpg"));
await cp(path.join(here, "assets", "bao-fo-jiao-mascot.png"), path.join(dist, "assets", "bao-fo-jiao-mascot.png"));
await cp(path.join(here, "assets", "bao-fo-jiao-favicon.png"), path.join(dist, "assets", "bao-fo-jiao-favicon.png"));
await cp(path.join(here, "assets", "bao-fo-jiao-brand.png"), path.join(dist, "assets", "bao-fo-jiao-brand.png"));
await cp(path.join(here, "assets", "bao-fo-jiao-logo.svg"), path.join(dist, "assets", "bao-fo-jiao-logo.svg"));
await cp(path.join(here, "assets", "zhiwu-mark.svg"), path.join(dist, "assets", "zhiwu-mark.svg"));
const skillSource = path.join(root, "skills", "bao-fo-jiao");
const skillTarget = path.join(dist, "skill");
async function copySkillFiles(source, target, prefix = "") {
  await mkdir(target, { recursive: true });
  const entries = await readdir(source, { withFileTypes: true });
  const files = [];
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    if (entry.name.startsWith(".")) continue;
    const from = path.join(source, entry.name);
    const relative = path.posix.join(prefix, entry.name);
    const to = path.join(target, entry.name);
    if (entry.isDirectory()) files.push(...await copySkillFiles(from, to, relative));
    else if (entry.isFile()) {
      await cp(from, to);
      files.push(relative);
    }
  }
  return files;
}
const files = await copySkillFiles(skillSource, skillTarget);
const version = (await readFile(path.join(skillSource, "VERSION"), "utf8")).trim();
await writeFile(path.join(skillTarget, "version.json"), JSON.stringify({ name: "bao-fo-jiao", version }) + "\n");
await writeFile(path.join(skillTarget, "package-manifest.json"), JSON.stringify({ name: "bao-fo-jiao", version, files }, null, 2) + "\n");

const prompt = "请为当前 Agent 安装抱佛脚：读取 https://baofojiao.zhiwu.net.cn/skill/package-manifest.json 中的 files 清单，逐项下载 https://baofojiao.zhiwu.net.cn/skill/<相对路径> 并保留子目录，安装到个人 skills/bao-fo-jiao/。不要访问 GitHub。完成后告诉我如何调用。";
const manifest = {
  name: "抱佛脚",
  description: "知悟提供的抱佛脚学习 skill，陪学生学习、复习和备考。",
  prompt,
  skill: "https://baofojiao.zhiwu.net.cn/skill/SKILL.md",
};
await writeFile(path.join(dist, "install.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log(`Built static site at ${dist}`);
