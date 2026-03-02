<template>
  <el-card>
    <template #header>
      <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px">
        <div>小程序</div>
        <div style="display: flex; gap: 8px">
          <el-button type="primary" @click="openAdd">新增</el-button>
          <el-button type="danger" :disabled="selected.length === 0" @click="onDeleteSelected">删除所选</el-button>
        </div>
      </div>
    </template>

    <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 10px">
      <el-input v-model="keyword" placeholder="关键词" style="max-width: 260px" />
      <el-button @click="load">搜索</el-button>
    </div>

    <el-table :data="rows" v-loading="loading" @selection-change="onSelectionChange">
      <el-table-column type="selection" width="44" />
      <el-table-column prop="id" label="ID" min-width="220" />
      <el-table-column prop="name" label="名称" min-width="160" />
      <el-table-column prop="appID" label="AppID" min-width="160" />
      <el-table-column prop="version" label="版本" width="120" />
      <el-table-column prop="status" label="状态" width="110">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'info'">{{ row.status === 1 ? '上架' : '下架' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="120" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
        </template>
      </el-table-column>
    </el-table>
    <div style="display: flex; justify-content: flex-end; margin-top: 12px">
      <el-pagination
        background
        layout="total, prev, pager, next, sizes"
        :total="total"
        v-model:current-page="pageNumber"
        v-model:page-size="showNumber"
        @change="load"
      />
    </div>
  </el-card>

  <el-dialog v-model="dlgVisible" :title="dlgMode === 'add' ? '新增小程序' : '编辑小程序'" width="640px">
    <el-form :model="form" label-width="100px">
      <el-form-item label="名称">
        <el-input v-model="form.name" />
      </el-form-item>
      <el-form-item label="AppID">
        <el-input v-model="form.appID" />
      </el-form-item>
      <el-form-item label="URL">
        <el-input v-model="form.url" />
      </el-form-item>
      <el-form-item label="Icon">
        <el-input v-model="form.icon" placeholder="可选" />
      </el-form-item>
      <el-form-item label="版本">
        <el-input v-model="form.version" placeholder="可选" />
      </el-form-item>
      <el-form-item label="MD5">
        <el-input v-model="form.md5" placeholder="可选（32位 hex）" />
      </el-form-item>
      <el-form-item label="Size">
        <el-input-number v-model="form.size" :min="0" />
      </el-form-item>
      <el-form-item label="Priority">
        <el-input-number v-model="form.priority" :min="0" />
      </el-form-item>
      <el-form-item label="状态">
        <el-radio-group v-model="form.status">
          <el-radio :value="1">上架</el-radio>
          <el-radio :value="2">下架</el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dlgVisible = false">取消</el-button>
      <el-button type="primary" :loading="dlgLoading" @click="onSubmit">保存</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessageBox } from 'element-plus'
import { addApplet, delApplet, searchApplet, updateApplet, type AppletInfo } from '@/api/admin'

const keyword = ref('')
const pageNumber = ref(1)
const showNumber = ref(10)
const total = ref(0)

const loading = ref(false)
const rows = ref<AppletInfo[]>([])
const selected = ref<AppletInfo[]>([])

const onSelectionChange = (v: AppletInfo[]) => {
  selected.value = v
}

const load = async () => {
  loading.value = true
  try {
    const resp = await searchApplet({ keyword: keyword.value, pagination: { pageNumber: pageNumber.value, showNumber: showNumber.value } })
    rows.value = resp.applets || []
    total.value = resp.total || 0
  } finally {
    loading.value = false
  }
}

onMounted(load)

const dlgVisible = ref(false)
const dlgLoading = ref(false)
const dlgMode = ref<'add' | 'edit'>('add')

const form = reactive({
  id: '',
  name: '',
  appID: '',
  icon: '',
  url: '',
  md5: '',
  size: 0,
  version: '',
  priority: 0,
  status: 1,
})

const openAdd = () => {
  dlgMode.value = 'add'
  Object.assign(form, { id: '', name: '', appID: '', icon: '', url: '', md5: '', size: 0, version: '', priority: 0, status: 1 })
  dlgVisible.value = true
}

const openEdit = (row: AppletInfo) => {
  dlgMode.value = 'edit'
  Object.assign(form, {
    id: row.id,
    name: row.name,
    appID: row.appID,
    icon: row.icon,
    url: row.url,
    md5: row.md5,
    size: row.size,
    version: row.version,
    priority: row.priority,
    status: row.status,
  })
  dlgVisible.value = true
}

const onSubmit = async () => {
  if (!form.name || !form.appID) return
  dlgLoading.value = true
  try {
    if (dlgMode.value === 'add') {
      await addApplet({
        id: form.id,
        name: form.name,
        appID: form.appID,
        icon: form.icon,
        url: form.url,
        md5: form.md5,
        size: form.size,
        version: form.version,
        priority: form.priority,
        status: form.status,
        createTime: 0,
      })
    } else {
      await updateApplet({
        id: form.id,
        name: { value: form.name },
        appID: { value: form.appID },
        icon: { value: form.icon },
        url: { value: form.url },
        md5: { value: form.md5 },
        size: { value: form.size },
        version: { value: form.version },
        priority: { value: form.priority },
        status: { value: form.status },
      })
    }
    dlgVisible.value = false
    await load()
  } finally {
    dlgLoading.value = false
  }
}

const onDeleteSelected = async () => {
  const ids = selected.value.map((x) => x.id)
  if (ids.length === 0) return
  await ElMessageBox.confirm(`确认删除选中的 ${ids.length} 个小程序？`, '提示', { type: 'warning' })
  await delApplet({ appletIds: ids })
  selected.value = []
  await load()
}
</script>
