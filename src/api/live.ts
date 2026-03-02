import { postJson } from '@/api/http'
import type { Pagination } from '@/api/types'

export type LiveConfig = {
  pushDomain: string
  playDomain: string
  appName: string
  expireSeconds: number
}

export type LiveRoom = {
  id: string
  name: string
  streamName: string
  groupID?: string
  remark: string
  createTime: number
  updateTime: number
}

export type ListLiveRoomResp = {
  total: number
  list: LiveRoom[]
}

export type LiveRoomUrls = {
  expiresAtUnix: number
  pushUrl: string
  obsServer: string
  obsStreamKey: string
  playRtmpUrl: string
  playFlvUrl: string
  playHlsUrl: string
}

export function getLiveConfig() {
  return postJson<LiveConfig, Record<string, never>>('/live/config', {})
}

export function listLiveRooms(req: { keyword: string; pagination: Pagination }) {
  return postJson<ListLiveRoomResp, typeof req>('/live/room/list', req)
}

export function createLiveRoom(req: { name: string; streamName: string; groupID?: string; remark: string }) {
  return postJson<LiveRoom, typeof req>('/live/room/create', req)
}

export function deleteLiveRooms(req: { ids: string[] }) {
  return postJson<null, typeof req>('/live/room/delete', req)
}

export function getLiveRoomUrls(req: { id: string; expireSeconds: number }) {
  return postJson<LiveRoomUrls, typeof req>('/live/room/urls', req)
}

export function mockLiveRoomBarrage(req: {
  id: string
  content: string
  repeat: number
  intervalMs: number
  senderUserID?: string
}) {
  return postJson<{ groupID: string; sent: number }, typeof req>('/live/room/mock_barrage', req)
}
