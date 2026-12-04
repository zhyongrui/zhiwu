# 知悟

知悟帮助学生学习新内容、复习和备考。项目计划逐步支持网页、iOS、Android、Windows 和 macOS，并提供可复用的学习 skill。

目前仓库包含抱佛脚 skill 和随包提供的本机交互学习页。多端客户端软件尚未开始开发；交互学习页当前需要 macOS、Node.js 18+ 和已登录的 Claude Code。

知悟安装页位于 `site/`，现已部署到 [zhiwu.net.cn](https://zhiwu.net.cn)。构建会将完整 skill 包及交互学习页发布到 `site/dist/skill/`，并生成 `package-manifest.json` 供安装器和自动更新器使用。维护 skill 时只改 `skills/bao-fo-jiao/` 下的源文件，再重新构建并部署网站。

## 仓库方向

采用 monorepo，按产品边界放置不同端的客户端，并把可共享的学习流程、内容模型和设计规范沉淀为公共模块。客户端开始实现后，预期结构如下；现在不创建空目录：

```text
skills/bao-fo-jiao/ 可复用的抱佛脚 skill
site/               安装页和静态站点构建脚本
apps/web/           网页客户端
apps/ios/           iOS 客户端
apps/android/       Android 客户端
apps/desktop/       Windows 和 macOS 客户端
packages/           学习流程、API 客户端、设计系统等共享模块
docs/               产品与架构决策
```

具体框架和共享代码边界等产品原型验证后再定。优先验证学习流程与跨设备学习记录，再选择实现方式；不要为了“多端”过早引入多套客户端或过度抽象。

## 当前内容

- [抱佛脚 skill](skills/bao-fo-jiao/SKILL.md)：目标确认、资料盘点、学习诊断、分阶段计划、互动教学与进度复盘。
- [架构方向](docs/architecture.md)：多端仓库的初步边界和待决事项。

## 使用 Skill

将 `skills/bao-fo-jiao/` 复制到支持 Agent Skills 的工具的 skills 目录，并按该工具的方式调用 `bao-fo-jiao`。Codex 用户可将其安装到 `~/.codex/skills/bao-fo-jiao/`。

### 构建安装页

需要 Node.js 18 或更新版本：

```sh
node site/build.mjs
```

将 `site/dist/` 部署到静态网站服务器，并安装 `site/zhiwu-download-counter.service` 与 `site/download-counter.py`。网站会显示成功获取 skill 文件的累计请求次数；重复获取会重复计数，不代表独立用户数。计数服务不保存 IP 或学习内容。

## 许可

仓库当前没有附加开源许可证。GitHub 上的 public 可见性本身不会授予复制、修改或再发布的权限。项目确定发布许可后，再添加对应的 `LICENSE` 文件。

## 参与

功能建议和问题请使用 GitHub Discussions 与 Issues。提交代码前请阅读 [贡献指南](CONTRIBUTING.md)。

### 使用 Agent 协助贡献

把这句话发给 Agent，并补上你想解决的问题：

```text
我想为知悟贡献代码，请先阅读 https://github.com/zhyongrui/zhiwu 的 CONTRIBUTING.md 并按其中流程处理这个问题：[问题]
```
