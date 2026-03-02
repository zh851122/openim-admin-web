<template>
  <el-card>
    <template #header>
      <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px">
        <div>用户登录 IP 限制</div>
        <div style="display: flex; gap: 8px">
          <el-button type="primary" @click="openAdd">新增</el-button>
          <el-button type="danger" :disabled="selected.length === 0" @click="onDeleteSelected">删除所选</el-button>
        </div>
      </div>
    </template>

    <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 10px">
      <el-input v-model="keyword" placeholder="关键词（UserID/IP）" style="max-width: 320px" />
      <el-button @click="load">搜索</el-button>
    </div>

    <el-table :data="rows" v-loading="loading" @selection-change="onSelectionChange">
      <el-table-column type="selection" width="44" />
      <el-table-column prop="userID" label="UserID" min-width="180" />
      <el-table-column prop="ip" label="IP" min-width="160" />
      <el-table-column prop="createTime" label="创建时间" min-width="180">
        <template #default="{ row }">{{ fmtTime(row.createTime) }}</template>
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

  <el-dialog v-model="addVisible" title="新增用户登录 IP 限制" width="520px">
    <el-form :model="addForm" label-width="90px">
      <el-form-item label="UserID">
        <el-input v-model="addForm.userID" />
      </el-form-item>
      <el-form-item label="IP">
        <el-input v-model="addForm.ip" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="addVisible = false">取消</el-button>
      <el-button type="primary" :loading="addLoading" @click="onAdd">添加</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessageBox } from 'element-plus'
import {
  addUserIPLimitLogin,
  delUserIPLimitLogin,
  searchUserIPLimitLogin,
  type LimitUserLoginIP,
} from '@/api/admin'

const fmtTime = (ms: number) => (ms ? new Date(ms).toLocaleString() : '-')

const keyword = ref('')
const pageNumber = ref(1)
const showNumber = ref(10)

const loading = ref(false)
const total = ref(0)
const rows = ref<LimitUserLoginIP[]>([])
const selected = ref<LimitUserLoginIP[]>([])

const onSelectionChange = (v: LimitUserLoginIP[]) => {
  selected.value = v
}

const load = async () => {
  loading.value = true
  try {
    const resp = await searchUserIPLimitLogin({
      keyword: keyword.value,
      pagination: { pageNumber: pageNumber.value, showNumber: showNumber.value },
    })
    rows.value = resp.limits || []
    total.value = resp.total || 0
  } finally {
    loading.value = false
  }
}

onMounted(load)

const addVisible = ref(false)
const addLoading = ref(false)
const addForm = reactive({ userID: '', ip: '' })

const openAdd = () => {
  addForm.userID = ''
  addForm.ip = ''
  addVisible.value = true
}

const onAdd = async () => {
  if (!addForm.userID || !addForm.ip) return
  addLoading.value = true
  try {
    await addUserIPLimitLogin({ limits: [{ userID: addForm.userID, ip: addForm.ip }] })
    addVisible.value = false
    await load()
  } finally {
    addLoading.value = false
  }
}

const onDeleteSelected = async () => {
  const limits = selected.value.map((x) => ({ userID: x.userID, ip: x.ip }))
  if (limits.length === 0) return
  await ElMessageBox.confirm(`确认删除选中的 ${limits.length} 条记录？`, '提示', { type: 'warning' })
  await delUserIPLimitLogin({ limits })
  selected.value = []
  await load()
}
</script>
