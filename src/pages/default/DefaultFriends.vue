<template>
  <el-card>
    <template #header>
      <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px">
        <div>默认好友（注册后自动添加）</div>
        <div style="display: flex; gap: 8px">
          <el-button :loading="loading" @click="load">刷新</el-button>
        </div>
      </div>
    </template>

    <el-form label-width="110px" style="max-width: 760px">
      <el-form-item label="当前默认好友">
        <div style="display: flex; flex-wrap: wrap; gap: 8px">
          <el-tag v-for="id in current" :key="id" closable @close="onRemoveOne(id)">{{ id }}</el-tag>
          <el-text v-if="current.length === 0" size="small" type="info">暂无</el-text>
        </div>
      </el-form-item>

      <el-form-item label="新增 UserIDs">
        <el-input
          v-model="addText"
          type="textarea"
          :rows="3"
          placeholder="每行一个 userID（或用逗号/空格分隔）"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" :loading="addLoading" @click="onAdd">添加</el-button>
        <el-button type="danger" :disabled="current.length === 0" :loading="delLoading" @click="onClear">
          清空全部
        </el-button>
      </el-form-item>
    </el-form>

    <el-divider />

    <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px">
      <el-input v-model="keyword" placeholder="搜索（关键词）" style="max-width: 320px" />
      <el-button @click="onSearch">搜索</el-button>
    </div>
    <el-table :data="searchRows" v-loading="searchLoading">
      <el-table-column prop="userID" label="UserID" min-width="180" />
      <el-table-column prop="createTime" label="添加时间" min-width="180">
        <template #default="{ row }">{{ fmtTime(row.createTime) }}</template>
      </el-table-column>
    </el-table>
    <div style="display: flex; justify-content: flex-end; margin-top: 12px">
      <el-pagination
        background
        layout="total, prev, pager, next, sizes"
        :total="searchTotal"
        v-model:current-page="pageNumber"
        v-model:page-size="showNumber"
        @change="onSearch"
      />
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ElMessageBox } from 'element-plus'
import { addDefaultFriend, delDefaultFriend, findDefaultFriend, searchDefaultFriend } from '@/api/admin'

const loading = ref(false)
const current = ref<string[]>([])
const addText = ref('')
const addLoading = ref(false)
const delLoading = ref(false)

function parseIds(text: string): string[] {
  return text
    .split(/[\s,，\n\r]+/g)
    .map((s) => s.trim())
    .filter(Boolean)
}

const load = async () => {
  loading.value = true
  try {
    const resp = await findDefaultFriend({})
    current.value = resp.userIDs || []
  } finally {
    loading.value = false
  }
}

onMounted(load)

const onAdd = async () => {
  const ids = parseIds(addText.value)
  if (ids.length === 0) return
  addLoading.value = true
  try {
    await addDefaultFriend({ userIDs: ids })
    addText.value = ''
    await load()
  } finally {
    addLoading.value = false
  }
}

const onRemoveOne = async (id: string) => {
  await delDefaultFriend({ userIDs: [id] })
  await load()
}

const onClear = async () => {
  await ElMessageBox.confirm('确认清空默认好友？', '提示', { type: 'warning' })
  delLoading.value = true
  try {
    await delDefaultFriend({ userIDs: [...current.value] })
    await load()
  } finally {
    delLoading.value = false
  }
}

const fmtTime = (ms: number) => (ms ? new Date(ms).toLocaleString() : '-')

const keyword = ref('')
const searchLoading = ref(false)
const searchRows = ref<{ userID: string; createTime: number }[]>([])
const searchTotal = ref(0)
const pageNumber = ref(1)
const showNumber = ref(10)

const onSearch = async () => {
  searchLoading.value = true
  try {
    const resp = await searchDefaultFriend({
      keyword: keyword.value,
      pagination: { pageNumber: pageNumber.value, showNumber: showNumber.value },
    })
    searchRows.value = resp.users || []
    searchTotal.value = resp.total || 0
  } finally {
    searchLoading.value = false
  }
}
</script>

