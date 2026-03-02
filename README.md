# openim-admin-web

基于 `chat/internal/api/admin/start.go` 的管理端路由，使用 Vue3 + Element Plus 的可视化后台管理项目。

## 开发

1. 确保 `chat-api-admin` 已启动（默认端口 `10009`）。
2. 启动前端：

```bash
cd openim-admin-web
npm i
npm run dev
```

默认通过 Vite 代理把 `/admin/*` 转发到 `http://127.0.0.1:10009`（可在 `openim-admin-web/vite.config.ts` 修改）。

用户列表功能使用 `chat-api-chat` 的 `/user/search/full`（默认端口 `10008`），本地开发通过 `/chat/*` 代理转发。

## 登录

调用接口：`POST /account/login`，请求头需要 `operationID`，并使用 `token` 头做鉴权（登录后自动携带）。
