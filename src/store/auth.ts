import { defineStore } from 'pinia'
import { adminLogin, getAdminInfo } from '@/api/admin'

type AuthState = {
  adminToken: string
  adminAccount: string
  adminUserID: string
  nickname: string
  faceURL: string
  level: number
  imUserID: string
  imToken: string
}

const LS_KEY = 'openim_admin_auth_v1'

function loadState(): Partial<AuthState> {
  try {
    const raw = localStorage.getItem(LS_KEY)
    if (!raw) return {}
    return JSON.parse(raw) as Partial<AuthState>
  } catch {
    return {}
  }
}

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    adminToken: '',
    adminAccount: '',
    adminUserID: '',
    nickname: '',
    faceURL: '',
    level: 0,
    imUserID: '',
    imToken: '',
    ...loadState(),
  }),
  actions: {
    persist() {
      const data: AuthState = {
        adminToken: this.adminToken,
        adminAccount: this.adminAccount,
        adminUserID: this.adminUserID,
        nickname: this.nickname,
        faceURL: this.faceURL,
        level: this.level,
        imUserID: this.imUserID,
        imToken: this.imToken,
      }
      localStorage.setItem(LS_KEY, JSON.stringify(data))
    },
    async login(account: string, password: string) {
      const resp = await adminLogin({ account, password, version: __APP_VERSION__ })
      this.adminToken = resp.adminToken
      this.adminAccount = resp.adminAccount
      this.adminUserID = resp.adminUserID
      this.nickname = resp.nickname
      this.faceURL = resp.faceURL
      this.level = resp.level
      this.imUserID = resp.imUserID
      this.imToken = resp.imToken
      this.persist()
      return resp
    },
    async refreshProfile() {
      const info = await getAdminInfo({})
      this.adminAccount = info.account
      this.adminUserID = info.userID
      this.nickname = info.nickname
      this.faceURL = info.faceURL
      this.level = info.level
      this.persist()
    },
    logout() {
      this.adminToken = ''
      this.adminAccount = ''
      this.adminUserID = ''
      this.nickname = ''
      this.faceURL = ''
      this.level = 0
      this.imUserID = ''
      this.imToken = ''
      localStorage.removeItem(LS_KEY)
    },
  },
})

