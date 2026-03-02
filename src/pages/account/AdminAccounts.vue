<template>
  <el-card>
    <template #header>
      <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px">
        <div>管理员账号</div>
        <div style="display: flex; gap: 8px">
          <el-button type="primary" @click="openAdd">新增管理员</el-button>
          <el-button :disabled="selected.length === 0" type="danger" @click="onDeleteSelected">删除所选</el-button>
        </div>
      </div>
    </template>

    <el-table :data="rows" v-loading="loading" @selection-change="onSelectionChange">
      <el-table-column type="selection" width="44" />
      <el-table-column prop="account" label="账号" min-width="180" />
      <el-table-column prop="nickname" label="昵称" min-width="160" />
      <el-table-column prop="userID" label="UserID" min-width="160" />
      <el-table-column prop="level" label="Level" width="90" />
      <el-table-column prop="createTime" label="创建时间" min-width="160">
        <template #default="{ row }">
          {{ fmtTime(row.createTime) }}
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

  <el-dialog v-model="addVisible" title="新增管理员" width="520px">
    <el-form :model="addForm" label-width="90px">
      <el-form-item label="账号">
        <el-input v-model="addForm.account" />
      </el-form-item>
      <el-form-item label="密码">
        <el-input v-model="addForm.password" type="password" show-password />
      </el-form-item>
      <el-form-item label="昵称">
        <el-input v-model="addForm.nickname" />
      </el-form-item>
      <el-form-item label="头像">
        <el-input v-model="addForm.faceURL" placeholder="可选" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="addVisible = false">取消</el-button>
      <el-button type="primary" :loading="addLoading" @click="onAdd">确认</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessageBox } from 'element-plus'
import md5 from 'md5'
import { addAdminAccount, delAdminAccount, searchAdminAccount, type GetAdminInfoResp } from '@/api/admin'

const loading = ref(false)
const rows = ref<GetAdminInfoResp[]>([])
const selected = ref<GetAdminInfoResp[]>([])

const pageNumber = ref(1)
const showNumber = ref(10)
const total = ref(0)

const fmtTime = (ts: number) => (ts ? new Date(ts * 1000).toLocaleString() : '-')

const onSelectionChange = (val: GetAdminInfoResp[]) => {
  selected.value = val
}

const load = async () => {
  loading.value = true
  try {
    const resp = await searchAdminAccount({ pagination: { pageNumber: pageNumber.value, showNumber: showNumber.value } })
    rows.value = resp.adminAccounts || []
    total.value = resp.total || 0
  } finally {
    loading.value = false
  }
}

onMounted(load)

const addVisible = ref(false)
const addLoading = ref(false)
const addForm = reactive({
  account: '',
  password: '',
  nickname: '',
  faceURL: '',
})

const openAdd = () => {
  addForm.account = ''
  addForm.password = ''
  addForm.nickname = ''
  addForm.faceURL = ''
  addVisible.value = true
}

const onAdd = async () => {
  if (!addForm.account || !addForm.password) return
  addLoading.value = true
  try {
    await addAdminAccount({
      account: addForm.account,
      password: md5(addForm.password),
      nickname: addForm.nickname,
      faceURL: addForm.faceURL,
    })
    addVisible.value = false
    await load()
  } finally {
    addLoading.value = false
  }
}

const onDeleteSelected = async () => {
  await ElMessageBox.confirm(`确认删除选中的 ${selected.value.length} 个管理员？`, '提示', { type: 'warning' })
  await delAdminAccount({ userIDs: selected.value.map((x) => x.userID) })
  selected.value = []
  await load()
}
</script>

