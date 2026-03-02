<template>
  <el-card>
    <template #header>
      <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px">
        <div>邀请码</div>
        <div style="display: flex; gap: 8px">
          <el-button type="primary" @click="genVisible = true">生成并添加</el-button>
          <el-button type="danger" :disabled="selected.length === 0" @click="onDeleteSelected">删除所选</el-button>
        </div>
      </div>
    </template>

    <div style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 10px">
      <el-input v-model="keyword" placeholder="关键词" style="max-width: 260px" />
      <el-select v-model="status" style="width: 160px">
        <el-option :value="0" label="全部" />
        <el-option :value="1" label="已使用" />
        <el-option :value="2" label="未使用" />
      </el-select>
      <el-button @click="load">搜索</el-button>
      <el-button @click="openAdd">手动添加</el-button>
    </div>

    <el-table :data="rows" v-loading="loading" @selection-change="onSelectionChange">
      <el-table-column type="selection" width="44" />
      <el-table-column prop="invitationCode" label="邀请码" min-width="200" />
      <el-table-column prop="usedUserID" label="使用者" min-width="180" />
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

  <el-dialog v-model="addVisible" title="手动添加邀请码" width="520px">
    <el-input v-model="addText" type="textarea" :rows="6" placeholder="每行一个 code（或用逗号/空格分隔）" />
    <template #footer>
      <el-button @click="addVisible = false">取消</el-button>
      <el-button type="primary" :loading="addLoading" @click="onAdd">添加</el-button>
    </template>
  </el-dialog>

  <el-dialog v-model="genVisible" title="生成并添加邀请码" width="520px">
    <el-form label-width="90px">
      <el-form-item label="长度">
        <el-input-number v-model="gen.len" :min="4" :max="64" />
      </el-form-item>
      <el-form-item label="数量">
        <el-input-number v-model="gen.num" :min="1" :max="2000" />
      </el-form-item>
      <el-form-item label="字符集">
        <el-input v-model="gen.chars" placeholder="留空为默认" />
      </el-form-item>
      <el-form-item label="预览">
        <el-input v-model="preview" type="textarea" :rows="6" readonly />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="onPreview">重新生成</el-button>
      <el-button type="primary" :loading="genLoading" @click="onGenAdd">添加到服务端</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessageBox } from 'element-plus'
import { addInvitationCode, delInvitationCode, searchInvitationCode, type InvitationRegister } from '@/api/admin'

const fmtTime = (ms: number) => (ms ? new Date(ms).toLocaleString() : '-')

const keyword = ref('')
const status = ref(0)
const pageNumber = ref(1)
const showNumber = ref(10)
const total = ref(0)

const loading = ref(false)
const rows = ref<InvitationRegister[]>([])
const selected = ref<InvitationRegister[]>([])

const onSelectionChange = (v: InvitationRegister[]) => {
  selected.value = v
}

const load = async () => {
  loading.value = true
  try {
    const resp = await searchInvitationCode({
      status: status.value,
      userIDs: [],
      codes: [],
      keyword: keyword.value,
      pagination: { pageNumber: pageNumber.value, showNumber: showNumber.value },
    })
    rows.value = resp.list || []
    total.value = resp.total || 0
  } finally {
    loading.value = false
  }
}

onMounted(load)

const addVisible = ref(false)
const addText = ref('')
const addLoading = ref(false)

const openAdd = () => {
  addText.value = ''
  addVisible.value = true
}

function parseCodes(text: string): string[] {
  return text
    .split(/[\s,，\n\r]+/g)
    .map((s) => s.trim())
    .filter(Boolean)
}

const onAdd = async () => {
  const codes = parseCodes(addText.value)
  if (codes.length === 0) return
  addLoading.value = true
  try {
    await addInvitationCode({ codes })
    addVisible.value = false
    await load()
  } finally {
    addLoading.value = false
  }
}

const onDeleteSelected = async () => {
  const codes = selected.value.map((x) => x.invitationCode)
  if (codes.length === 0) return
  await ElMessageBox.confirm(`确认删除选中的 ${codes.length} 个邀请码？`, '提示', { type: 'warning' })
  await delInvitationCode({ codes })
  selected.value = []
  await load()
}

function randomCode(len: number, chars: string): string {
  const cs = chars.length ? chars : '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
  const bytes = new Uint8Array(len)
  crypto.getRandomValues(bytes)
  let out = ''
  for (let i = 0; i < bytes.length; i++) out += cs[bytes[i] % cs.length]
  return out
}

const genVisible = ref(false)
const genLoading = ref(false)
const gen = reactive({ len: 8, num: 10, chars: '' })
const preview = ref('')
let previewCodes: string[] = []

const onPreview = () => {
  previewCodes = []
  for (let i = 0; i < gen.num; i++) previewCodes.push(randomCode(gen.len, gen.chars))
  preview.value = previewCodes.join('\n')
}

onPreview()

const onGenAdd = async () => {
  if (previewCodes.length === 0) onPreview()
  genLoading.value = true
  try {
    await addInvitationCode({ codes: previewCodes })
    genVisible.value = false
    await load()
  } finally {
    genLoading.value = false
  }
}
</script>
