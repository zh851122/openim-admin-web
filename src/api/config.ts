import { postJson } from '@/api/http'

export type GetConfigListResp = {
  environment: string
  version: string
  configNames: string[]
}

export function getConfigList() {
  return postJson<GetConfigListResp, Record<string, never>>('/config/get_config_list', {})
}

export function getConfig(req: { configName: string }) {
  return postJson<string, typeof req>('/config/get_config', req)
}

export function setConfig(req: { configName: string; data: string }) {
  return postJson<null, typeof req>('/config/set_config', req)
}

export function setConfigs(req: { configs: { configName: string; data: string }[] }) {
  return postJson<null, typeof req>('/config/set_configs', req)
}

export function resetConfig() {
  return postJson<null, Record<string, never>>('/config/reset_config', {})
}

export function getEnableConfigManager() {
  return postJson<{ enable: boolean }, Record<string, never>>('/config/get_enable_config_manager', {})
}

export function setEnableConfigManager(req: { enable: boolean }) {
  return postJson<null, typeof req>('/config/set_enable_config_manager', req)
}

export function restart() {
  return postJson<null, Record<string, never>>('/restart', {})
}

