import axios, { type AxiosInstance, type AxiosRequestConfig } from 'axios'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '@/store/auth'

export type ApiEnvelope<T> = {
  errCode: number
  errMsg?: string
  data: T
}

function operationId(): string {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const g = globalThis as any
  if (g?.crypto?.randomUUID) return g.crypto.randomUUID()
  return `${Date.now()}_${Math.random().toString(16).slice(2)}`
}

const baseURL = import.meta.env.VITE_CHAT_API_BASE || '/chat'

const http: AxiosInstance = axios.create({
  baseURL,
  timeout: 15_000,
})

http.interceptors.request.use((config) => {
  config.headers = config.headers || {}
  config.headers.operationID = operationId()
  const auth = useAuthStore()
  if (auth.adminToken) config.headers.token = auth.adminToken
  return config
})

http.interceptors.response.use(
  (res) => {
    const body = res.data as ApiEnvelope<unknown>
    if (typeof body?.errCode === 'number' && body.errCode !== 0) {
      ElMessage.error(body.errMsg || `请求失败（errCode=${body.errCode}）`)
      return Promise.reject(body)
    }
    if (typeof body?.errCode === 'number') return body.data
    return res.data
  },
  (err) => {
    const msg = String(err?.message || '')
    if (err?.code === 'ECONNABORTED' || msg.includes('timeout')) {
      ElMessage.error('请求超时：请确认 chat-api-chat(10008) 与 admin-rpc-service 可用（并已注册到 discovery/etcd）')
    } else {
      ElMessage.error(msg || '网络错误')
    }
    return Promise.reject(err)
  },
)

export function postChatJson<TResp, TReq = unknown>(
  url: string,
  data: TReq,
  config?: AxiosRequestConfig,
): Promise<TResp> {
  return http.post(url, JSON.stringify(data), {
    ...(config || {}),
    headers: {
      'Content-Type': 'application/json',
      ...(config?.headers || {}),
    },
  }) as unknown as Promise<TResp>
}

export default http
