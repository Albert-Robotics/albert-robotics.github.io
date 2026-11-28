# Albert Robotics Membership Portal

基于 React、TypeScript、Vite 和 Tailwind CSS 的 GitHub Pages 前端，发布地址：<https://albert-robotics.github.io>。

## 本地运行

需要 Node.js 20+ 和 npm。

```sh
npm ci
cp .env.example .env.local
# 编辑 .env.local，设置 VITE_API_BASE_URL 为后端 API 的 HTTPS 基础地址
npm run dev
```

PowerShell 下可复制 `.env.example` 为 `.env.local`。如果后端尚未部署，页面仍可预览；提交、查询、登录、列表及审核操作会提示 API 未配置/无法连接。申请表要求姓名、GitHub 用户名、公司邮箱、部门及至少 20 个字符的申请原因。

## 页面

- `#/` 员工申请
- `#/success?id=...` 提交成功与申请编号、Pending 状态
- `#/status` 申请状态查询
- `#/owner/login` Owner 登录
- `#/owner` Owner 审核台（申请列表、详情、批准、拒绝）

使用 Hash 路由，无需 GitHub Pages 配置 SPA 重写即可直接访问和刷新子页面。所有静态资源以站点根路径 `/` 构建，适配 `albert-robotics.github.io` 自定义组织站点仓库。

## 后端接口约定（需后端实现）

目前前端调用以下接口；它们是本项目所需的契约，并不表示私有 API 仓库已经实现。所有请求/响应均为 JSON，跨域时需允许 `https://albert-robotics.github.io`。错误响应可返回 `{ "message": "..." }`。

| 方法 | 路径 | 请求 | 成功响应 |
| --- | --- | --- | --- |
| POST | `/applications` | `{ name, githubUsername, email, department, reason }` | 申请对象 |
| GET | `/applications/{id}` | 无 | 申请对象 |
| POST | `/owner/login` | `{ email, password }` | `{ token }` |
| GET | `/owner/applications` | `Authorization: Bearer {token}` | 申请对象数组 |
| PATCH | `/owner/applications/{id}/review` | Bearer；`{ status: "Approved" | "Rejected", reviewerNote? }` | 更新后的申请对象 |

申请对象：`{ id, name, githubUsername, email, department, reason, status, createdAt, reviewedAt?, reviewerNote? }`。`status` 为 `Pending`、`Approved` 或 `Rejected`；`department` 为 `Vision Team`、`AI Team`、`Automation Team` 或 `Mechanical Team`。后端应自行验证输入、执行授权与审核状态转换，并安全保管任何 GitHub App 私钥或服务端凭据。

Owner 登录返回的短期会话 token 只保留在当前页面的 JavaScript 内存中，刷新页面后需重新登录。前端不内置 GitHub App Private Key、GitHub Token 或 OAuth Secret。Vite 的 `VITE_*` 变量会进入公开构建产物，只能填非敏感的 API 基础 URL。

## GitHub Pages 部署

仓库 `Albert-Robotics/albert-robotics.github.io` 是组织根站点仓库，workflow 使用 `base: '/'`。在 GitHub 仓库 Settings → Pages 将 Build and deployment 来源设为 **GitHub Actions**。将代码推送到 `main` 后，`.github/workflows/deploy-pages.yml` 会安装依赖、构建并部署 `dist`。也可以在 Actions 中手动运行 workflow。

在仓库 Settings → Secrets and variables → Actions → Variables 添加 `VITE_API_BASE_URL`，值为后端 HTTPS 基础地址（不要附加末尾 `/`）；重新运行部署 workflow 后，前端构建会带入该地址。若 API 未准备好，可暂不设置，部署的页面仍可浏览，但 API 功能会显示未配置提示。

## 可用命令

- `npm run dev`：本地开发服务器
- `npm run build`：TypeScript 检查并构建生产文件至 `dist/`
- `npm run preview`：本地预览生产构建
