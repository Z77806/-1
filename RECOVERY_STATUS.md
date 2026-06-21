# 恢复状态

## 已恢复

- 原线上 `index.html` 与内联样式/预加载界面
- 压缩后的应用与 vendor JavaScript/CSS
- 字体、图标、分享图、PNG/JPG/WebP 图片
- 两段 M4A 音频
- 全部四个 GLB 模型
- 两套 KTX2 sprite 纹理及 JSON 图集
- Draco 和 Basis WebAssembly 解码器
- 动态 loader chunk 和帽子二进制资源
- 四段彩蛋 MP4 视频
- 501 条帖子索引 `spellverse-data/list.json`
- 全部 501 条帖子详情 JSON
- 原资源 manifest 和 Web App manifest
- 资源清单声明的 PNG、JPG、WebP、AVIF 变体

## 运行验证

- 首页和 `ENTER` 后场景均成功渲染；
- 501 个帖子 JSON 均通过 JSON 解析；
- GLB、MP4、WASM、KTX2 文件类型均通过校验；
- 浏览器网络失败 0，控制台错误 0。

## 源码边界

线上没有可用的 source map。当前能恢复的是可部署的生产构建产物，不能可靠反推原 Vue 组件文件、变量命名、注释、工程配置或 Git 历史。

## 线上故障线索

站点位于 Vercel 后方并经过 Cloudflare。2026-06-21 检查时，Cloudflare 对首页、JSON 和二进制资源均返回 403，但 Vercel 源站资源完整可用。建议检查 Cloudflare WAF/自定义规则、Bot Fight Mode 和安全级别；当前线上站点可能仍无法被普通访客正常打开。
