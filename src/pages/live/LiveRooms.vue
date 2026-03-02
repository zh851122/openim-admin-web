<template>
  <el-card>
    <template #header>
      <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px">
        <div>直播间列表</div>
        <div style="display: flex; gap: 8px; align-items: center; flex-wrap: wrap">
          <el-input v-model="keyword" placeholder="关键词（名称/StreamName）" style="max-width: 260px" />
          <el-button :loading="loading" @click="load">查询</el-button>
          <el-button type="primary" @click="openCreate">新增直播间</el-button>
          <el-button type="danger" :disabled="selected.length === 0" @click="onDeleteSelected">删除所选</el-button>
        </div>
      </div>
    </template>

    <el-alert
      v-if="!liveCfg.pushDomain"
      title="未配置腾讯云直播推流域名（share.yml -> tencentLive.pushDomain），推流地址将为空。"
      type="warning"
      :closable="false"
      style="margin-bottom: 12px"
    />

    <el-table :data="rows" v-loading="loading" @selection-change="onSelectionChange">
      <el-table-column type="selection" width="44" />
      <el-table-column prop="name" label="直播间" min-width="140" />
      <el-table-column prop="streamName" label="StreamName" min-width="220" />
      <el-table-column prop="groupID" label="GroupID" min-width="180" show-overflow-tooltip />
      <el-table-column prop="remark" label="备注" min-width="180" show-overflow-tooltip />
      <el-table-column prop="createTime" label="创建时间" width="180">
        <template #default="{ row }">{{ fmtTime(row.createTime) }}</template>
      </el-table-column>
      <el-table-column label="操作" width="320" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" @click="openUrls(row)">推流地址</el-button>
          <el-button link @click="copyText(row.streamName)">复制 StreamName</el-button>
          <el-button link type="warning" @click="openMockBarrage(row)">模拟飘屏</el-button>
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

  <el-dialog v-model="createVisible" title="新增直播间" width="560px">
    <el-form :model="createForm" label-width="110px">
      <el-form-item label="直播间名称">
        <el-input v-model="createForm.name" />
      </el-form-item>
      <el-form-item label="StreamName">
        <el-input v-model="createForm.streamName" placeholder="留空则自动生成" />
      </el-form-item>
      <el-form-item label="GroupID">
        <el-input v-model="createForm.groupID" placeholder="留空自动创建；填写则优先复用该群ID" />
      </el-form-item>
      <el-form-item label="备注">
        <el-input v-model="createForm.remark" type="textarea" :rows="3" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="createVisible = false">取消</el-button>
      <el-button type="primary" :loading="createLoading" @click="onCreate">创建</el-button>
    </template>
  </el-dialog>

  <el-dialog v-model="urlsVisible" title="推流地址（腾讯云直播 CSS）" width="760px">
    <el-form label-width="120px">
      <el-form-item label="有效期（秒）">
        <el-input-number v-model="expireSeconds" :min="60" :max="86400 * 30" />
        <el-button style="margin-left: 8px" :loading="urlsLoading" @click="loadUrls">刷新地址</el-button>
      </el-form-item>
    </el-form>

    <el-descriptions :column="1" border>
      <el-descriptions-item label="PushURL">
        <div style="display: flex; gap: 8px; align-items: center">
          <el-input :model-value="urls.pushUrl" readonly />
          <el-button @click="copyText(urls.pushUrl)">复制</el-button>
        </div>
      </el-descriptions-item>
      <el-descriptions-item label="OBS Server">
        <div style="display: flex; gap: 8px; align-items: center">
          <el-input :model-value="urls.obsServer" readonly />
          <el-button @click="copyText(urls.obsServer)">复制</el-button>
        </div>
      </el-descriptions-item>
      <el-descriptions-item label="OBS StreamKey">
        <div style="display: flex; gap: 8px; align-items: center">
          <el-input :model-value="urls.obsStreamKey" readonly />
          <el-button @click="copyText(urls.obsStreamKey)">复制</el-button>
        </div>
      </el-descriptions-item>
      <el-descriptions-item label="Play RTMP">
        <div style="display: flex; gap: 8px; align-items: center">
          <el-input :model-value="urls.playRtmpUrl" readonly />
          <el-button @click="copyText(urls.playRtmpUrl)">复制</el-button>
        </div>
      </el-descriptions-item>
      <el-descriptions-item label="Play FLV">
        <div style="display: flex; gap: 8px; align-items: center">
          <el-input :model-value="urls.playFlvUrl" readonly />
          <el-button @click="copyText(urls.playFlvUrl)">复制</el-button>
        </div>
      </el-descriptions-item>
      <el-descriptions-item label="Play HLS">
        <div style="display: flex; gap: 8px; align-items: center">
          <el-input :model-value="urls.playHlsUrl" readonly />
          <el-button @click="copyText(urls.playHlsUrl)">复制</el-button>
        </div>
      </el-descriptions-item>
      <el-descriptions-item label="过期时间">
        <el-text>{{ urls.expiresAtUnix ? new Date(urls.expiresAtUnix * 1000).toLocaleString() : '-' }}</el-text>
      </el-descriptions-item>
    </el-descriptions>

    <el-alert
      title="OBS 推流：将 OBS Server 填入“服务器”，OBS StreamKey 填入“串流密钥”。"
      type="info"
      :closable="false"
      style="margin-top: 12px"
    />
  </el-dialog>

  <el-dialog v-model="mockVisible" title="模拟发送飘屏" width="560px">
    <el-form :model="mockForm" label-width="110px">
      <el-form-item label="飘屏内容">
        <el-input v-model="mockForm.content" type="textarea" :rows="3" placeholder="请输入飘屏内容" />
      </el-form-item>
      <el-form-item label="发送次数">
        <el-input-number v-model="mockForm.repeat" :min="1" :max="50" />
      </el-form-item>
      <el-form-item label="间隔(ms)">
        <el-input-number v-model="mockForm.intervalMs" :min="0" :max="5000" />
      </el-form-item>
      <el-form-item label="发送者ID">
        <el-input v-model="mockForm.senderUserID" placeholder="留空使用默认管理员" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="mockVisible = false">取消</el-button>
      <el-button type="primary" :loading="mockLoading" @click="onMockBarrage">发送</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  createLiveRoom,
  deleteLiveRooms,
  getLiveConfig,
  getLiveRoomUrls,
  listLiveRooms,
  mockLiveRoomBarrage,
  type LiveConfig,
  type LiveRoom,
  type LiveRoomUrls,
} from '@/api/live'

const fmtTime = (ms: number) => (ms ? new Date(ms).toLocaleString() : '-')

const keyword = ref('')
const pageNumber = ref(1)
const showNumber = ref(10)
const total = ref(0)

const loading = ref(false)
const rows = ref<LiveRoom[]>([])
const selected = ref<LiveRoom[]>([])

const liveCfg = reactive<LiveConfig>({
  pushDomain: '',
  playDomain: '',
  appName: 'live',
  expireSeconds: 3600,
})

const onSelectionChange = (v: LiveRoom[]) => {
  selected.value = v
}

const loadConfig = async () => {
  const cfg = await getLiveConfig()
  Object.assign(liveCfg, cfg)
}

const load = async () => {
  loading.value = true
  try {
    const resp = await listLiveRooms({
      keyword: keyword.value,
      pagination: { pageNumber: pageNumber.value, showNumber: showNumber.value },
    })
    rows.value = resp.list || []
    total.value = resp.total || 0
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  await loadConfig()
  await load()
})

const createVisible = ref(false)
const createLoading = ref(false)
const createForm = reactive({ name: '', streamName: '', groupID: '', remark: '' })

const openCreate = () => {
  createForm.name = ''
  createForm.streamName = ''
  createForm.groupID = ''
  createForm.remark = ''
  createVisible.value = true
}

const onCreate = async () => {
  if (!createForm.name) return
  createLoading.value = true
  try {
    await createLiveRoom({
      name: createForm.name,
      streamName: createForm.streamName,
      remark: createForm.remark,
      groupID: createForm.groupID,
    })
    createVisible.value = false
    await load()
  } finally {
    createLoading.value = false
  }
}

const onDeleteSelected = async () => {
  const ids = selected.value.map((x) => x.id)
  if (ids.length === 0) return
  await ElMessageBox.confirm(`确认删除选中的 ${ids.length} 个直播间？`, '提示', { type: 'warning' })
  await deleteLiveRooms({ ids })
  selected.value = []
  await load()
}

const urlsVisible = ref(false)
const urlsLoading = ref(false)
const currentRoomId = ref('')
const expireSeconds = ref(3600)
const urls = reactive<LiveRoomUrls>({
  expiresAtUnix: 0,
  pushUrl: '',
  obsServer: '',
  obsStreamKey: '',
  playRtmpUrl: '',
  playFlvUrl: '',
  playHlsUrl: '',
})

const openUrls = async (room: LiveRoom) => {
  currentRoomId.value = room.id
  expireSeconds.value = liveCfg.expireSeconds || 3600
  urlsVisible.value = true
  await loadUrls()
}

const loadUrls = async () => {
  if (!currentRoomId.value) return
  urlsLoading.value = true
  try {
    const resp = await getLiveRoomUrls({ id: currentRoomId.value, expireSeconds: expireSeconds.value })
    Object.assign(urls, resp)
  } finally {
    urlsLoading.value = false
  }
}

const copyText = async (text: string) => {
  if (!text) return
  try {
    await navigator.clipboard.writeText(text)
    ElMessage.success('已复制')
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    document.body.appendChild(ta)
    ta.select()
    document.execCommand('copy')
    document.body.removeChild(ta)
    ElMessage.success('已复制')
  }
}

const mockVisible = ref(false)
const mockLoading = ref(false)
const mockRoomID = ref('')
const mockForm = reactive({
  content: '',
  repeat: 1,
  intervalMs: 200,
  senderUserID: '',
})

const openMockBarrage = (room: LiveRoom) => {
  mockRoomID.value = room.id
  mockForm.content = ''
  mockForm.repeat = 1
  mockForm.intervalMs = 200
  mockForm.senderUserID = ''
  mockVisible.value = true
}

const onMockBarrage = async () => {
  if (!mockRoomID.value || !mockForm.content.trim()) return
  mockLoading.value = true
  try {
    const resp = await mockLiveRoomBarrage({
      id: mockRoomID.value,
      content: mockForm.content.trim(),
      repeat: mockForm.repeat,
      intervalMs: mockForm.intervalMs,
      senderUserID: mockForm.senderUserID.trim() || undefined,
    })
    ElMessage.success(`已发送 ${resp.sent} 条，groupID: ${resp.groupID}`)
    mockVisible.value = false
  } finally {
    mockLoading.value = false
  }
}
</script>
