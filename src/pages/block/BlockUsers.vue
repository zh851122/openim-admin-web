<template>
  <el-card>
    <template #header>
      <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px">
        <div>封禁用户</div>
        <div style="display: flex; gap: 8px">
          <el-button type="primary" @click="openBlock">封禁</el-button>
          <el-button type="warning" :disabled="selected.length === 0" @click="onUnblockSelected">解封所选</el-button>
        </div>
      </div>
    </template>

    <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 10px">
      <el-input v-model="keyword" placeholder="关键词（UserID/昵称/账号等）" style="max-width: 360px" />
      <el-button @click="load">搜索</el-button>
    </div>

    <el-table :data="rows" v-loading="loading" @selection-change="onSelectionChange">
      <el-table-column type="selection" width="44" />
      <el-table-column prop="userID" label="UserID" min-width="180" />
      <el-table-column prop="nickname" label="昵称" min-width="140" />
      <el-table-column prop="reason" label="原因" min-width="220" />
      <el-table-column prop="createTime" label="封禁时间" min-width="180">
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

  <el-dialog v-model="blockVisible" title="封禁用户" width="520px">
    <el-form :model="blockForm" label-width="90px">
      <el-form-item label="UserID">
        <el-input v-model="blockForm.userID" />
      </el-form-item>
      <el-form-item label="原因">
        <el-input v-model="blockForm.reason" type="textarea" :rows="3" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="blockVisible = false">取消</el-button>
      <el-button type="primary" :loading="blockLoading" @click="onBlock">确认封禁</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessageBox } from 'element-plus'
import { blockUser, searchBlockUser, unblockUser, type BlockUserInfo } from '@/api/admin'

const fmtTime = (ms?: number) => (ms ? new Date(ms).toLocaleString() : '-')

const keyword = ref('')
const pageNumber = ref(1)
const showNumber = ref(10)
const total = ref(0)

const loading = ref(false)
const rows = ref<BlockUserInfo[]>([])
const selected = ref<BlockUserInfo[]>([])

const onSelectionChange = (v: BlockUserInfo[]) => {
  selected.value = v
}

const load = async () => {
  loading.value = true
  try {
    const resp = await searchBlockUser({
      keyword: keyword.value,
      pagination: { pageNumber: pageNumber.value, showNumber: showNumber.value },
    })
    rows.value = resp.users || []
    total.value = resp.total || 0
  } finally {
    loading.value = false
  }
}

onMounted(load)

const blockVisible = ref(false)
const blockLoading = ref(false)
const blockForm = reactive({ userID: '', reason: '' })

const openBlock = () => {
  blockForm.userID = ''
  blockForm.reason = ''
  blockVisible.value = true
}

const onBlock = async () => {
  if (!blockForm.userID || !blockForm.reason) return
  blockLoading.value = true
  try {
    await blockUser({ userID: blockForm.userID, reason: blockForm.reason })
    blockVisible.value = false
    await load()
  } finally {
    blockLoading.value = false
  }
}

const onUnblockSelected = async () => {
  const userIDs = selected.value.map((x) => x.userID)
  if (userIDs.length === 0) return
  await ElMessageBox.confirm(`确认解封选中的 ${userIDs.length} 个用户？`, '提示', { type: 'warning' })
  await unblockUser({ userIDs })
  selected.value = []
  await load()
}
</script>
