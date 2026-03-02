<template>
  <el-container style="height: 100vh">
    <el-aside width="220px" style="border-right: 1px solid var(--el-border-color)">
      <div style="height: 56px; display: flex; align-items: center; padding: 0 16px; font-weight: 600">
        OpenIM Admin
      </div>
      <el-menu :default-active="activePath" router>
        <el-menu-item index="/">
          <el-icon><House /></el-icon>
          <span>仪表盘</span>
        </el-menu-item>
        <el-menu-item index="/account/admins">
          <el-icon><User /></el-icon>
          <span>管理员账号</span>
        </el-menu-item>
        <el-sub-menu index="/user">
          <template #title>
            <el-icon><Avatar /></el-icon>
            <span>用户</span>
          </template>
          <el-menu-item index="/user/allow-register">允许注册</el-menu-item>
          <el-menu-item index="/user/list">用户列表</el-menu-item>
          <el-menu-item index="/user/import">批量导入</el-menu-item>
          <el-menu-item index="/user/password-reset">重置密码</el-menu-item>
        </el-sub-menu>
        <el-sub-menu index="/default">
          <template #title>
            <el-icon><Star /></el-icon>
            <span>默认关系</span>
          </template>
          <el-menu-item index="/default/friends">默认好友</el-menu-item>
          <el-menu-item index="/default/groups">默认群组</el-menu-item>
        </el-sub-menu>
        <el-menu-item index="/invitation-code">
          <el-icon><Ticket /></el-icon>
          <span>邀请码</span>
        </el-menu-item>
        <el-sub-menu index="/forbidden">
          <template #title>
            <el-icon><Lock /></el-icon>
            <span>限制</span>
          </template>
          <el-menu-item index="/forbidden/ip">IP 禁止</el-menu-item>
          <el-menu-item index="/forbidden/user-ip">用户登录 IP 限制</el-menu-item>
          <el-menu-item index="/block/users">封禁用户</el-menu-item>
        </el-sub-menu>
        <el-menu-item index="/applet">
          <el-icon><Grid /></el-icon>
          <span>小程序</span>
        </el-menu-item>
        <el-menu-item index="/client-config">
          <el-icon><Setting /></el-icon>
          <span>客户端配置</span>
        </el-menu-item>
        <el-menu-item index="/statistic">
          <el-icon><DataLine /></el-icon>
          <span>统计</span>
        </el-menu-item>
        <el-menu-item index="/application/versions">
          <el-icon><Promotion /></el-icon>
          <span>应用版本</span>
        </el-menu-item>
        <el-sub-menu index="/live">
          <template #title>
            <el-icon><VideoCamera /></el-icon>
            <span>直播间管理</span>
          </template>
          <el-menu-item index="/live/rooms">直播间列表</el-menu-item>
        </el-sub-menu>
        <el-menu-item index="/config">
          <el-icon><Tools /></el-icon>
          <span>配置中心</span>
        </el-menu-item>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header style="display: flex; align-items: center; justify-content: space-between">
        <div>{{ title }}</div>
        <div style="display: flex; align-items: center; gap: 12px">
          <el-text size="small">v{{ appVersion }}</el-text>
          <el-dropdown>
            <span style="cursor: pointer">
              <el-avatar :size="28" :src="auth.faceURL" />
              <span style="margin-left: 8px">{{ auth.nickname || auth.adminAccount || 'Admin' }}</span>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="router.push('/account/profile')">个人信息</el-dropdown-item>
                <el-dropdown-item divided @click="logout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>
      <el-main style="background: var(--el-bg-color-page)">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/store/auth'
import {
  Avatar,
  DataLine,
  Grid,
  House,
  Lock,
  Promotion,
  Setting,
  Star,
  Ticket,
  Tools,
  User,
  VideoCamera,
} from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const appVersion = __APP_VERSION__

const activePath = computed(() => route.path)
const title = computed(() => (route.meta.title as string) || '后台管理')

const logout = async () => {
  auth.logout()
  await router.replace('/login')
}
</script>
