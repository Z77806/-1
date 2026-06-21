# SPELLVERSE 恢复包

这是从线上部署、公开静态资源和本机浏览器缓存中恢复出的 **2024-11-19 生产构建版本**。

它不是原始 GitHub 开发仓库：组件源码、未压缩模块、构建配置、提交历史和源映射无法从当前部署中还原。现有的 HTML、CSS、JavaScript 构建包、字体、图片、音频、部分 WebGL 模型/纹理及数据均保持原部署文件名。

## 本地运行

需要 Node.js 18 或更高版本：

```bash
npm run dev
```

然后打开 <http://localhost:4173>。

## 恢复结果

部署所需的公开生产资源已经补齐，包括 WebGL 模型、Draco/Basis 解码器、KTX2 纹理、四段彩蛋视频、图片格式变体和全部 501 条帖子详情。

本地验证结果：

- 首页 WebGL 场景成功渲染；
- `ENTER` 交互成功进入星海；
- 网络加载失败：0；
- 浏览器控制台错误：0。

截图见 `recovery/local-final.png` 和 `recovery/local-entered.png`。完整情况见 [RECOVERY_STATUS.md](./RECOVERY_STATUS.md)。

## 恢复与验证命令

如果线上资源仍保留在 Vercel，可再次执行：

```bash
npm run recover
```

启动本地服务器后，可在另一个终端执行：

```bash
npm run qa
```

验证脚本需要 macOS 上安装 Google Chrome。
