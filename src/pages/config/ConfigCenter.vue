<template>
  <el-card>
    <template #header>
      <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px">
        <div>配置中心</div>
        <div style="display: flex; gap: 8px">
          <el-button :loading="loading" @click="loadMeta">刷新</el-button>
          <el-button type="danger" :loading="resetLoading" @click="onReset">重置配置</el-button>
          <el-button type="warning" :loading="restartLoading" @click="onRestart">重启服务</el-button>
        </div>
      </div>
    </template>

    <el-descriptions :column="2" border style="margin-bottom: 12px">
      <el-descriptions-item label="Environment">{{ meta.environment || '-' }}</el-descriptions-item>
      <el-descriptions-item label="Version">{{ meta.version || '-' }}</el-descriptions-item>
      <el-descriptions-item label="Config Manager">
        <el-switch v-model="enableConfigManager" :loading="enableLoading" @change="onToggleEnable" />
      </el-descriptions-item>
    </el-descriptions>

    <div style="display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin-bottom: 10px">
      <el-select v-model="configName" filterable placeholder="选择配置文件" style="width: 320px">
        <el-option v-for="n in meta.configNames" :key="n" :value="n" :label="n" />
      </el-select>
      <el-button type="primary" :loading="configLoading" :disabled="!configName" @click="loadConfig">加载</el-button>
      <el-button :disabled="!configText" @click="onFormat">格式化</el-button>
      <el-button type="success" :loading="saveLoading" :disabled="!configName || !configText" @click="onSave">
        保存
      </el-button>
    </div>

    <el-input v-model="configText" type="textarea" :rows="18" placeholder="配置 JSON 内容" />
    <el-alert
      title="提示：保存配置仅在 ETCD 模式下生效；重置配置将从挂载的配置文件重新写入。"
      type="info"
      :closable="false"
      style="margin-top: 12px"
    />
  </el-card>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getConfig,
  getConfigList,
  getEnableConfigManager,
  resetConfig,
  restart,
  setConfig,
  setEnableConfigManager,
} from '@/api/config'

const loading = ref(false)
const enableLoading = ref(false)
const resetLoading = ref(false)
const restartLoading = ref(false)
const configLoading = ref(false)
const saveLoading = ref(false)

const meta = reactive({ environment: '', version: '', configNames: [] as string[] })
const enableConfigManager = ref(false)

const loadMeta = async () => {
  loading.value = true
  try {
    const [m, e] = await Promise.all([getConfigList(), getEnableConfigManager()])
    meta.environment = m.environment
    meta.version = m.version
    meta.configNames = m.configNames || []
    enableConfigManager.value = !!e.enable
  } finally {
    loading.value = false
  }
}

onMounted(loadMeta)

const onToggleEnable = async (val: string | number | boolean) => {
  enableLoading.value = true
  try {
    await setEnableConfigManager({ enable: !!val })
  } finally {
    enableLoading.value = false
  }
}

const configName = ref('')
const configText = ref('')

const loadConfig = async () => {
  if (!configName.value) return
  configLoading.value = true
  try {
    const resp = await getConfig({ configName: configName.value })
    configText.value = resp || ''
    onFormat()
  } finally {
    configLoading.value = false
  }
}

const onFormat = () => {
  if (!configText.value) return
  try {
    const obj = JSON.parse(configText.value)
    configText.value = JSON.stringify(obj, null, 2)
  } catch {
    // ignore invalid json
  }
}

const onSave = async () => {
  if (!configName.value || !configText.value) return
  try {
    JSON.parse(configText.value)
  } catch {
    ElMessage.error('JSON 格式错误，无法保存')
    return
  }
  saveLoading.value = true
  try {
    await setConfig({ configName: configName.value, data: configText.value })
  } finally {
    saveLoading.value = false
  }
}

const onReset = async () => {
  await ElMessageBox.confirm('确认重置配置？（将从挂载配置文件重新写入）', '提示', { type: 'warning' })
  resetLoading.value = true
  try {
    await resetConfig()
  } finally {
    resetLoading.value = false
  }
}

const onRestart = async () => {
  await ElMessageBox.confirm('确认重启服务？', '提示', { type: 'warning' })
  restartLoading.value = true
  try {
    await restart()
  } finally {
    restartLoading.value = false
  }
}
</script>
