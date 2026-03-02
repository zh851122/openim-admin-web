import { postChatJson } from '@/api/chat_http'
import type { Pagination } from '@/api/types'

export type UserFullInfo = {
  userID: string
  password?: string
  account?: string
  phoneNumber?: string
  areaCode?: string
  email?: string
  nickname?: string
  faceURL?: string
  gender?: number
  level?: number
  birth?: number
  allowAddFriend?: number
  allowBeep?: number
  allowVibration?: number
  globalRecvMsgOpt?: number
  registerType?: number
}

export type SearchUserFullInfoResp = {
  total: number
  users: UserFullInfo[]
}

export function searchUserFullInfo(req: {
  keyword: string
  pagination: Pagination
  genders: number
  normal: number
}) {
  return postChatJson<SearchUserFullInfoResp, typeof req>('/user/search/full', req)
}

