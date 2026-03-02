<template>
  <el-card>
    <template #header>批量导入用户</template>

    <el-tabs v-model="tab">
      <el-tab-pane label="XLSX 导入" name="xlsx">
        <div style="display: flex; gap: 12px; flex-wrap: wrap; align-items: center">
          <el-upload :auto-upload="false" :show-file-list="true" :limit="1" :on-change="onPickXlsx">
            <el-button>选择 xlsx</el-button>
          </el-upload>
          <el-button type="primary" :disabled="!xlsxFile" :loading="xlsxLoading" @click="onUploadXlsx">
            上传
          </el-button>
          <el-button @click="downloadTemplate">下载模板</el-button>
        </div>
      </el-tab-pane>
      <el-tab-pane label="JSON 导入" name="json">
        <el-alert
          title="JSON 格式：{ users: [ { nickname, areaCode, phoneNumber, password, ... } ] }（password 建议传 md5）"
          type="info"
          :closable="false"
          style="margin-bottom: 12px"
        />
        <el-input v-model="jsonText" type="textarea" :rows="10" placeholder="粘贴 JSON" />
        <div style="margin-top: 12px">
          <el-button type="primary" :loading="jsonLoading" @click="onImportJson">导入</el-button>
        </div>
      </el-tab-pane>
    </el-tabs>
  </el-card>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { downloadImportTemplate, importUserByJson, importUserByXlsx } from '@/api/admin'

const tab = ref<'xlsx' | 'json'>('xlsx')

const xlsxFile = ref<File | null>(null)
const xlsxLoading = ref(false)
const onPickXlsx = (file: { raw?: File }) => {
  xlsxFile.value = file.raw || null
}

const onUploadXlsx = async () => {
  if (!xlsxFile.value) return
  xlsxLoading.value = true
  try {
    await importUserByXlsx(xlsxFile.value)
    ElMessage.success('导入成功')
    xlsxFile.value = null
  } finally {
    xlsxLoading.value = false
  }
}

const downloadTemplate = () => {
  const href = downloadImportTemplate()
  const a = document.createElement('a')
  a.href = href
  a.download = 'template.xlsx'
  a.click()
}

const jsonText = ref('')
const jsonLoading = ref(false)
const onImportJson = async () => {
  if (!jsonText.value.trim()) return
  jsonLoading.value = true
  try {
    const parsed = JSON.parse(jsonText.value) as { users?: Record<string, unknown>[] }
    if (!parsed.users || !Array.isArray(parsed.users)) throw new Error('users 字段缺失或格式错误')
    await importUserByJson({ users: parsed.users })
    ElMessage.success('导入成功')
  } finally {
    jsonLoading.value = false
  }
}
</script>

