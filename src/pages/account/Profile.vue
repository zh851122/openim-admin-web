<template>
  <el-row :gutter="12">
    <el-col :xs="24" :md="12">
      <el-card>
        <template #header>个人信息</template>
        <el-form :model="profile" label-width="90px">
          <el-form-item label="账号">
            <el-input v-model="profile.account" disabled />
          </el-form-item>
          <el-form-item label="UserID">
            <el-input v-model="profile.userID" disabled />
          </el-form-item>
          <el-form-item label="昵称">
            <el-input v-model="profile.nickname" />
          </el-form-item>
          <el-form-item label="头像">
            <el-input v-model="profile.faceURL" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" :loading="saveLoading" @click="onSaveProfile">保存</el-button>
            <el-button :loading="loadLoading" @click="load">刷新</el-button>
          </el-form-item>
        </el-form>
      </el-card>
    </el-col>

    <el-col :xs="24" :md="12">
      <el-card>
        <template #header>修改密码</template>
        <el-form :model="pwd" label-width="110px">
          <el-form-item label="当前密码">
            <el-input v-model="pwd.current" type="password" show-password />
          </el-form-item>
          <el-form-item label="新密码">
            <el-input v-model="pwd.next" type="password" show-password />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" :loading="pwdLoading" @click="onChangePassword">修改</el-button>
          </el-form-item>
        </el-form>
      </el-card>
    </el-col>
  </el-row>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import md5 from 'md5'
import { changeAdminPassword, getAdminInfo, updateAdminInfo } from '@/api/admin'
import { useAuthStore } from '@/store/auth'

const auth = useAuthStore()

const loadLoading = ref(false)
const saveLoading = ref(false)
const pwdLoading = ref(false)

const profile = reactive({
  account: '',
  userID: '',
  nickname: '',
  faceURL: '',
  level: 0,
})

const load = async () => {
  loadLoading.value = true
  try {
    const info = await getAdminInfo({})
    profile.account = info.account
    profile.userID = info.userID
    profile.nickname = info.nickname
    profile.faceURL = info.faceURL
    profile.level = info.level
  } finally {
    loadLoading.value = false
  }
}

onMounted(load)

const onSaveProfile = async () => {
  saveLoading.value = true
  try {
    await updateAdminInfo({
      nickname: { value: profile.nickname },
      faceURL: { value: profile.faceURL },
    })
    await auth.refreshProfile()
  } finally {
    saveLoading.value = false
  }
}

const pwd = reactive({ current: '', next: '' })
const onChangePassword = async () => {
  if (!auth.adminUserID) return
  pwdLoading.value = true
  try {
    await changeAdminPassword({
      userID: auth.adminUserID,
      currentPassword: md5(pwd.current),
      newPassword: md5(pwd.next),
    })
    pwd.current = ''
    pwd.next = ''
  } finally {
    pwdLoading.value = false
  }
}
</script>

