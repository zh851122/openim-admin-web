import axios, { type AxiosInstance, type AxiosRequestConfig } from 'axios'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '@/store/auth'

export type ApiEnvelope<T> = {
  errCode: number
  errMsg?: string
  data: T
}

export type ApiError = {
  errCode?: number
  errMsg?: string
}

function operationId(): string {
  // header name used by server middleware: GinParseOperationID()
  // Prefer stable uuid, fallback to timestamp.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const g = globalThis as any
  if (g?.crypto?.randomUUID) return g.crypto.randomUUID()
  return `${Date.now()}_${Math.random().toString(16).slice(2)}`
}

const baseURL = import.meta.env.VITE_ADMIN_API_BASE || '/admin'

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
      const msg = body.errMsg || `Request failed (errCode=${body.errCode})`
      ElMessage.error(msg)
      return Promise.reject(body as ApiError)
    }
    if (typeof body?.errCode === 'number') return body.data
    return res.data
  },
  (err) => {
    const msg = err?.message || 'Network error'
    ElMessage.error(msg)
    return Promise.reject(err)
  },
)

export function postJson<TResp, TReq = unknown>(url: string, data: TReq, config?: AxiosRequestConfig): Promise<TResp> {
  return http.post(url, JSON.stringify(data), {
    ...(config || {}),
    headers: {
      'Content-Type': 'application/json',
      ...(config?.headers || {}),
    },
  }) as unknown as Promise<TResp>
}

export function getBlob(url: string, config?: AxiosRequestConfig): Promise<Blob> {
  return http.get(url, { ...(config || {}), responseType: 'blob' }) as unknown as Promise<Blob>
}

export function postForm<TResp>(url: string, form: FormData, config?: AxiosRequestConfig): Promise<TResp> {
  return http.post(url, form, { ...(config || {}) }) as unknown as Promise<TResp>
}

export default http
