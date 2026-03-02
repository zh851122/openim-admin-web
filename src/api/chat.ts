import { postJson } from '@/api/http'

export function resetUserPassword(req: { userID: string; currentPassword: string; newPassword: string }) {
  // chat.ChangePasswordReq: { userID, currentPassword, newPassword }
  // In server chat/internal/rpc/chat/password.go admin can set password without currentPassword.
  return postJson<null, typeof req>('/user/password/reset', req)
}

export type UserLoginCountResp = { loginCount: number; unloginCount: number; count: Record<string, number> }
export function loginUserCount(req: { start: number; end: number }) {
  return postJson<UserLoginCountResp, typeof req>('/statistic/login_user_count', req)
}

export type NewUserCountResp = { total: number; date_count: Record<string, number> }
export function newUserCount(req: { start: number; end: number }) {
  return postJson<NewUserCountResp, typeof req>('/statistic/new_user_count', req)
}
