<template>
  <div style="min-height: 100vh; display: grid; place-items: center; background: var(--el-bg-color-page)">
    <el-card style="width: 380px">
      <template #header>
        <div style="display: flex; align-items: center; justify-content: space-between">
          <span>后台登录</span>
          <el-text size="small">v{{ appVersion }}</el-text>
        </div>
      </template>

      <el-form :model="form" label-position="top" @submit.prevent>
        <el-form-item label="账号">
          <el-input v-model="form.account" autocomplete="username" />
        </el-form-item>
        <el-form-item label="密码">
          <el-input v-model="form.password" type="password" show-password autocomplete="current-password" />
        </el-form-item>
        <el-button type="primary" style="width: 100%" :loading="loading" @click="onLogin">登录</el-button>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import md5 from 'md5'
import { useAuthStore } from '@/store/auth'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()
const appVersion = __APP_VERSION__

const form = reactive({
  account: '',
  password: '',
})
const loading = ref(false)

const onLogin = async () => {
  if (!form.account || !form.password) {
    ElMessage.warning('请输入账号和密码')
    return
  }
  loading.value = true
  try {
    await auth.login(form.account, md5(form.password))
    const redirect = (route.query.redirect as string) || '/'
    await router.replace(redirect)
  } finally {
    loading.value = false
  }
}
</script>

