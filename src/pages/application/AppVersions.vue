<template>
  <el-card>
    <template #header>
      <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px">
        <div>应用版本</div>
        <div style="display: flex; gap: 8px">
          <el-button type="primary" @click="openAdd">新增版本</el-button>
          <el-button type="danger" :disabled="selected.length === 0" @click="onDeleteSelected">删除所选</el-button>
        </div>
      </div>
    </template>

    <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 10px; align-items: center">
      <el-select v-model="platforms" multiple collapse-tags placeholder="平台筛选（可多选）" style="width: 320px">
        <el-option v-for="p in presetPlatforms" :key="p" :label="p" :value="p" />
      </el-select>
      <el-input v-model="platformInput" placeholder="自定义平台（回车添加）" style="max-width: 220px" @keyup.enter="addPlatform" />
      <el-button @click="load">查询</el-button>
    </div>

    <el-table :data="rows" v-loading="loading" @selection-change="onSelectionChange">
      <el-table-column type="selection" width="44" />
      <el-table-column prop="platform" label="平台" width="140" />
      <el-table-column prop="version" label="版本" width="140" />
      <el-table-column prop="url" label="URL" min-width="220" show-overflow-tooltip />
      <el-table-column prop="force" label="强制" width="90">
        <template #default="{ row }">
          <el-tag :type="row.force ? 'danger' : 'info'">{{ row.force ? '是' : '否' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="latest" label="Latest" width="90">
        <template #default="{ row }">
          <el-tag :type="row.latest ? 'success' : 'info'">{{ row.latest ? '是' : '否' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="hot" label="Hot" width="90">
        <template #default="{ row }">
          <el-tag :type="row.hot ? 'warning' : 'info'">{{ row.hot ? '是' : '否' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createTime" label="创建时间" width="180">
        <template #default="{ row }">{{ fmtTime(row.createTime) }}</template>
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

  <el-dialog v-model="dlgVisible" :title="dlgMode === 'add' ? '新增版本' : '编辑版本'" width="680px">
    <el-form :model="form" label-width="100px">
      <el-form-item label="平台">
        <el-input v-model="form.platform" :disabled="dlgMode === 'edit'" />
      </el-form-item>
      <el-form-item label="版本">
        <el-input v-model="form.version" />
      </el-form-item>
      <el-form-item label="URL">
        <el-input v-model="form.url" />
      </el-form-item>
      <el-form-item label="更新文案">
        <el-input v-model="form.text" type="textarea" :rows="3" />
      </el-form-item>
      <el-form-item label="Force">
        <el-switch v-model="form.force" />
      </el-form-item>
      <el-form-item label="Latest">
        <el-switch v-model="form.latest" />
      </el-form-item>
      <el-form-item label="Hot">
        <el-switch v-model="form.hot" />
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
import {
  addApplicationVersion,
  deleteApplicationVersion,
  pageApplicationVersion,
  updateApplicationVersion,
  type ApplicationVersion,
} from '@/api/admin'

const presetPlatforms = ['android', 'ios', 'windows', 'mac', 'linux', 'web', 'h5']
const platforms = ref<string[]>([])
const platformInput = ref('')

const addPlatform = () => {
  const p = platformInput.value.trim()
  if (!p) return
  if (!platforms.value.includes(p)) platforms.value.push(p)
  platformInput.value = ''
}

const pageNumber = ref(1)
const showNumber = ref(10)
const total = ref(0)

const loading = ref(false)
const rows = ref<ApplicationVersion[]>([])
const selected = ref<ApplicationVersion[]>([])

const onSelectionChange = (v: ApplicationVersion[]) => {
  selected.value = v
}

const fmtTime = (ms: number) => (ms ? new Date(ms).toLocaleString() : '-')

const load = async () => {
  loading.value = true
  try {
    const resp = await pageApplicationVersion({ platform: platforms.value, pagination: { pageNumber: pageNumber.value, showNumber: showNumber.value } })
    rows.value = resp.versions || []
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
  platform: '',
  version: '',
  url: '',
  text: '',
  force: false,
  latest: false,
  hot: false,
})

const openAdd = () => {
  dlgMode.value = 'add'
  Object.assign(form, { id: '', platform: '', version: '', url: '', text: '', force: false, latest: false, hot: false })
  dlgVisible.value = true
}

const openEdit = (row: ApplicationVersion) => {
  dlgMode.value = 'edit'
  Object.assign(form, {
    id: row.id,
    platform: row.platform,
    version: row.version,
    url: row.url,
    text: row.text,
    force: row.force,
    latest: row.latest,
    hot: row.hot,
  })
  dlgVisible.value = true
}

const onSubmit = async () => {
  if (!form.platform || !form.version) return
  dlgLoading.value = true
  try {
    if (dlgMode.value === 'add') {
      await addApplicationVersion({
        platform: form.platform,
        version: form.version,
        url: form.url,
        text: form.text,
        force: form.force,
        latest: form.latest,
        hot: form.hot,
      })
    } else {
      await updateApplicationVersion({
        id: form.id,
        version: { value: form.version },
        url: { value: form.url },
        text: { value: form.text },
        force: { value: form.force },
        latest: { value: form.latest },
        hot: { value: form.hot },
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
  await ElMessageBox.confirm(`确认删除选中的 ${ids.length} 条版本记录？`, '提示', { type: 'warning' })
  await deleteApplicationVersion({ id: ids })
  selected.value = []
  await load()
}
</script>
