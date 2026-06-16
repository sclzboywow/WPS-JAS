# WPS-JAS 安装与使用说明

## 环境要求

- Windows 10/11
- WPS 文字（个人版或企业版，建议 12.1+）
- Node.js 18+（仅开发/构建时需要）

## 开发调试

```powershell
cd wps-jas
npm install
npm run dev
```

执行 `npm run dev`（即 `wpsjs debug`）后，工具会自动启动 WPS 并加载加载项。功能区出现 **「文档效率」** 标签页即表示成功。

调试网页可按 `Alt+F12` 打开开发者工具。

## 构建与发布

```powershell
npm run build
npm run publish
```

- `build`：生成 `wps-addon-build` 目录（加载项静态资源）
- `publish`：生成 `wps-addon-publish/publish.html`（用户自助安装页）

将两个目录部署到可访问的 HTTP(S) 服务器后，用户浏览器打开 `publish.html` 即可完成安装。

### 本地离线测试（开发机）

1. 运行 `npm run publish`，按提示输入本机调试服务地址（`wpsjs debug` 时显示的地址）
2. 将 `wps-addon-build` 放到服务器对应路径
3. 用浏览器打开 `wps-addon-publish/publish.html`
4. 确认安装后重启 WPS 文字

## 用户安装步骤

1. 用 Chrome / Edge 打开部署好的 `publish.html`
2. 在页面中勾选 **wps-jas** 并点击安装
3. 启动 WPS 文字，在功能区查看 **「文档效率」** 标签

安装成功后，Windows 会在 `%APPDATA%\kingsoft\wps\jsaddons` 生成 `publish.xml`。

## 卸载

再次打开 `publish.html`，选择卸载 **wps-jas**，然后重启 WPS。

## MVP 功能清单

| 功能区按钮 | 功能 |
|-----------|------|
| 文本清理 | 非打印字符、空格、Tab、手动换行清理 |
| 标点统一 | 正式文档 / 简历 / 合同标点预设 |
| 标题修正 | 扫描并统一标题样式 |
| 版式助手 | 正式文档、公文 22×28、恢复默认 |
| 生成目录 | 插入目录域 |
| 更新目录 | 更新全部目录域 |
| 页码向导 | 四步设置封面与起始页码 |
| 结构诊断 | 空白段、分页符、分节符提示 |
| 修订模式 | 开启/关闭修订 |
| 接受/拒绝全部 | 批量处理修订 |
| 文档对比 | 选择旧版与新版对比 |
| 合同/纪要生成 | 问卷填表生成初稿 |
| 标准依据 | 本地题录检索与插入 |
| 导出 PDF | 导出当前文档 |
| 设置 | 环境信息、日志、偏好 |

## 故障排查

| 问题 | 处理 |
|------|------|
| 功能区无「文档效率」 | 确认 `publish.xml` 已生成；完全退出 WPS 后重开 |
| `wpsjs debug` 失败 | 检查 WPS 是否安装；路径勿含特殊字符；升级 Node.js |
| 按钮无响应 | `Alt+F12` 查看控制台错误；确认文档已打开 |
| 发布页无法安装 | 发布地址需 HTTPS（部分环境）；检查服务器资源可访问 |
| 杀毒软件拦截 | 允许 WPS 与浏览器写入 `%APPDATA%\kingsoft\wps` |

## 合规说明

- `content/standards.json` 仅含标准号、名称、摘要与官方链接，**不含标准全文**
- 用户文档内容在本地处理，MVP 无云端上传
