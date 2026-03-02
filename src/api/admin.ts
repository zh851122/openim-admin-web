import { postForm, postJson } from '@/api/http'
import type { Pagination } from '@/api/types'

export type AdminLoginReq = { account: string; password: string; version: string }
export type AdminLoginResp = {
  adminAccount: string
  adminToken: string
  nickname: string
  faceURL: string
  level: number
  adminUserID: string
  imUserID: string
  imToken: string
}

export type GetAdminInfoResp = {
  account: string
  faceURL: string
  nickname: string
  userID: string
  level: number
  createTime: number
}

export function adminLogin(req: AdminLoginReq) {
  return postJson<AdminLoginResp, AdminLoginReq>('/account/login', req, { headers: { token: '' } })
}

export function getAdminInfo(_: Record<string, never>) {
  return postJson<GetAdminInfoResp, Record<string, never>>('/account/info', {})
}

export function updateAdminInfo(req: {
  account?: { value: string }
  password?: { value: string }
  faceURL?: { value: string }
  nickname?: { value: string }
  level?: { value: number }
}) {
  return postJson<null, typeof req>('/account/update', req)
}

export function changeAdminPassword(req: { userID: string; currentPassword: string; newPassword: string }) {
  return postJson<null, typeof req>('/account/change_password', req)
}

export function addAdminAccount(req: { account: string; password: string; faceURL: string; nickname: string }) {
  return postJson<null, typeof req>('/account/add_admin', req)
}

export function delAdminAccount(req: { userIDs: string[] }) {
  return postJson<null, typeof req>('/account/del_admin', req)
}

export type SearchAdminAccountResp = { total: number; adminAccounts: GetAdminInfoResp[] }
export function searchAdminAccount(req: { pagination: Pagination }) {
  return postJson<SearchAdminAccountResp, typeof req>('/account/search', req)
}

export function addUserAccount(req: { user: Record<string, unknown> }) {
  return postJson<null, typeof req>('/account/add_user', req)
}

export function setAllowRegister(req: { allowRegister: boolean }) {
  return postJson<null, typeof req>('/user/allow_register/set', req)
}

export function getAllowRegister(_: Record<string, never>) {
  return postJson<{ allowRegister: boolean }, Record<string, never>>('/user/allow_register/get', {})
}

export function importUserByJson(req: { users: Record<string, unknown>[] }) {
  return postJson<null, typeof req>('/user/import/json', req)
}

export function importUserByXlsx(file: File) {
  const form = new FormData()
  form.append('data', file)
  return postForm<null>('/user/import/xlsx', form)
}

export function downloadImportTemplate() {
  // handled by direct <a> download using baseURL '/admin'
  return '/admin/user/import/xlsx'
}

export type SearchDefaultFriendResp = { total: number; users: { userID: string; createTime: number; user?: any }[] }
export function searchDefaultFriend(req: { keyword: string; pagination: Pagination }) {
  return postJson<SearchDefaultFriendResp, typeof req>('/default/user/search', req)
}
export function findDefaultFriend(_: Record<string, never>) {
  return postJson<{ userIDs: string[] }, Record<string, never>>('/default/user/find', {})
}
export function addDefaultFriend(req: { userIDs: string[] }) {
  return postJson<null, typeof req>('/default/user/add', req)
}
export function delDefaultFriend(req: { userIDs: string[] }) {
  return postJson<null, typeof req>('/default/user/del', req)
}

export type SearchDefaultGroupResp = { total: number; groups: { groupID: string; groupName?: string }[] }
export function searchDefaultGroup(req: { keyword: string; pagination: Pagination }) {
  return postJson<SearchDefaultGroupResp, typeof req>('/default/group/search', req)
}
export function findDefaultGroup(_: Record<string, never>) {
  return postJson<{ groupIDs: string[] }, Record<string, never>>('/default/group/find', {})
}
export function addDefaultGroup(req: { groupIDs: string[] }) {
  return postJson<null, typeof req>('/default/group/add', req)
}
export function delDefaultGroup(req: { groupIDs: string[] }) {
  return postJson<null, typeof req>('/default/group/del', req)
}

export type InvitationRegister = { invitationCode: string; createTime: number; usedUserID?: string }
export type SearchInvitationCodeResp = { total: number; list: InvitationRegister[] }
export function genInvitationCode(req: { len: number; num: number; chars?: string }) {
  return postJson<null, typeof req>('/invitation_code/gen', req)
}
export function addInvitationCode(req: { codes: string[] }) {
  return postJson<null, typeof req>('/invitation_code/add', req)
}
export function delInvitationCode(req: { codes: string[] }) {
  return postJson<null, typeof req>('/invitation_code/del', req)
}
export function searchInvitationCode(req: {
  status: number
  userIDs: string[]
  codes: string[]
  keyword: string
  pagination: Pagination
}) {
  return postJson<SearchInvitationCodeResp, typeof req>('/invitation_code/search', req)
}

export type IPForbidden = { ip: string; limitRegister: boolean; limitLogin: boolean; createTime: number }
export type SearchIPForbiddenResp = { total: number; forbiddens: IPForbidden[] }
export function searchIPForbidden(req: { keyword: string; status: number; pagination: Pagination }) {
  return postJson<SearchIPForbiddenResp, typeof req>('/forbidden/ip/search', req)
}
export function addIPForbidden(req: { forbiddens: { ip: string; limitRegister: boolean; limitLogin: boolean }[] }) {
  return postJson<null, typeof req>('/forbidden/ip/add', req)
}
export function delIPForbidden(req: { ips: string[] }) {
  return postJson<null, typeof req>('/forbidden/ip/del', req)
}

export type LimitUserLoginIP = { userID: string; ip: string; createTime: number; user?: any }
export type SearchUserIPLimitLoginResp = { total: number; limits: LimitUserLoginIP[] }
export function searchUserIPLimitLogin(req: { keyword: string; pagination: Pagination }) {
  return postJson<SearchUserIPLimitLoginResp, typeof req>('/forbidden/user/search', req)
}
export function addUserIPLimitLogin(req: { limits: { userID: string; ip: string }[] }) {
  return postJson<null, typeof req>('/forbidden/user/add', req)
}
export function delUserIPLimitLogin(req: { limits: { userID: string; ip: string }[] }) {
  return postJson<null, typeof req>('/forbidden/user/del', req)
}

export type BlockUserInfo = { userID: string; nickname?: string; reason?: string; createTime?: number }
export type SearchBlockUserResp = { total: number; users: BlockUserInfo[] }
export function blockUser(req: { userID: string; reason: string }) {
  return postJson<null, typeof req>('/block/add', req)
}
export function unblockUser(req: { userIDs: string[] }) {
  return postJson<null, typeof req>('/block/del', req)
}
export function searchBlockUser(req: { keyword: string; pagination: Pagination }) {
  return postJson<SearchBlockUserResp, typeof req>('/block/search', req)
}

export type AppletInfo = {
  id: string
  name: string
  appID: string
  icon: string
  url: string
  md5: string
  size: number
  version: string
  priority: number
  status: number
  createTime: number
}
export type SearchAppletResp = { total: number; applets: AppletInfo[] }
export function searchApplet(req: { keyword: string; pagination: Pagination }) {
  return postJson<SearchAppletResp, typeof req>('/applet/search', req)
}
export function addApplet(req: AppletInfo) {
  return postJson<null, AppletInfo>('/applet/add', req)
}
export function delApplet(req: { appletIds: string[] }) {
  return postJson<null, typeof req>('/applet/del', req)
}
export function updateApplet(req: {
  id: string
  name?: { value: string }
  appID?: { value: string }
  icon?: { value: string }
  url?: { value: string }
  md5?: { value: string }
  size?: { value: number }
  version?: { value: string }
  priority?: { value: number }
  status?: { value: number }
  createTime?: { value: number }
}) {
  return postJson<null, typeof req>('/applet/update', req)
}

export type ClientConfigResp = { config: Record<string, string> }
export function getClientConfig(_: Record<string, never>) {
  return postJson<ClientConfigResp, Record<string, never>>('/client_config/get', {})
}
export function setClientConfig(req: { config: Record<string, string> }) {
  return postJson<null, typeof req>('/client_config/set', req)
}
export function delClientConfig(req: { keys: string[] }) {
  return postJson<null, typeof req>('/client_config/del', req)
}

export type LatestApplicationVersionResp = { version: ApplicationVersion }
export type ApplicationVersion = {
  id: string
  platform: string
  version: string
  url: string
  text: string
  force: boolean
  latest: boolean
  hot: boolean
  createTime: number
}
export type PageApplicationVersionResp = { total: number; versions: ApplicationVersion[] }
export function latestApplicationVersion(req: { platform: string; version: string }) {
  return postJson<LatestApplicationVersionResp, typeof req>('/application/latest_version', req)
}
export function pageApplicationVersion(req: { platform: string[]; pagination: Pagination }) {
  return postJson<PageApplicationVersionResp, typeof req>('/application/page_versions', req)
}
export function addApplicationVersion(req: Omit<ApplicationVersion, 'id' | 'createTime'>) {
  return postJson<null, typeof req>('/application/add_version', req)
}
export function updateApplicationVersion(req: {
  id: string
  platform?: { value: string }
  version?: { value: string }
  url?: { value: string }
  text?: { value: string }
  force?: { value: boolean }
  latest?: { value: boolean }
  hot?: { value: boolean }
}) {
  return postJson<null, typeof req>('/application/update_version', req)
}
export function deleteApplicationVersion(req: { id: string[] }) {
  return postJson<null, typeof req>('/application/delete_version', req)
}
