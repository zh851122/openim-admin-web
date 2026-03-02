<template>
  <el-card>
    <template #header>
      <div style="display: flex; align-items: center; justify-content: space-between">
        <div>客户端配置</div>
        <div style="display: flex; gap: 8px">
          <el-button :loading="loading" @click="load">刷新</el-button>
          <el-button type="primary" :loading="saveLoading" @click="onSave">保存</el-button>
          <el-button type="danger" :disabled="selected.length === 0" :loading="delLoading" @click="onDeleteSelected">
            删除所选
          </el-button>
        </div>
      </div>
    </template>

    <div style="margin-bottom: 10px">
      <el-button @click="onAddRow">新增一行</el-button>
    </div>

    <el-table :data="rows" v-loading="loading" @selection-change="onSelectionChange">
      <el-table-column type="selection" width="44" />
      <el-table-column prop="key" label="Key" min-width="220">
        <template #default="{ row }">
          <el-input v-model="row.key" />
        </template>
      </el-table-column>
      <el-table-column prop="value" label="Value" min-width="320">
        <template #default="{ row }">
          <el-input v-model="row.value" />
        </template>
      </el-table-column>
    </el-table>
  </el-card>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ElMessageBox } from 'element-plus'
import { delClientConfig, getClientConfig, setClientConfig } from '@/api/admin'

type Row = { key: string; value: string }

const loading = ref(false)
const saveLoading = ref(false)
const delLoading = ref(false)
const rows = ref<Row[]>([])
const selected = ref<Row[]>([])

const onSelectionChange = (v: Row[]) => {
  selected.value = v
}

const load = async () => {
  loading.value = true
  try {
    const resp = await getClientConfig({})
    const cfg = resp.config || {}
    rows.value = Object.keys(cfg)
      .sort()
      .map((k) => ({ key: k, value: String(cfg[k] ?? '') }))
  } finally {
    loading.value = false
  }
}

onMounted(load)

const onAddRow = () => {
  rows.value.unshift({ key: '', value: '' })
}

const onSave = async () => {
  const cfg: Record<string, string> = {}
  for (const r of rows.value) {
    const k = r.key.trim()
    if (!k) continue
    cfg[k] = r.value ?? ''
  }
  saveLoading.value = true
  try {
    await setClientConfig({ config: cfg })
    await load()
  } finally {
    saveLoading.value = false
  }
}

const onDeleteSelected = async () => {
  const keys = selected.value.map((r) => r.key).filter(Boolean)
  if (keys.length === 0) return
  await ElMessageBox.confirm(`确认删除选中的 ${keys.length} 个 key？`, '提示', { type: 'warning' })
  delLoading.value = true
  try {
    await delClientConfig({ keys })
    selected.value = []
    await load()
  } finally {
    delLoading.value = false
  }
}
</script>
