import { createRouter, createWebHistory } from 'vue-router'
import AdminLayout from '@/layout/AdminLayout.vue'
import Login from '@/pages/Login.vue'
import Dashboard from '@/pages/Dashboard.vue'
import AdminAccounts from '@/pages/account/AdminAccounts.vue'
import Profile from '@/pages/account/Profile.vue'
import AllowRegister from '@/pages/user/AllowRegister.vue'
import UserImport from '@/pages/user/UserImport.vue'
import PasswordReset from '@/pages/user/PasswordReset.vue'
import UserList from '@/pages/user/UserList.vue'
import DefaultFriends from '@/pages/default/DefaultFriends.vue'
import DefaultGroups from '@/pages/default/DefaultGroups.vue'
import InvitationCode from '@/pages/invitation/InvitationCode.vue'
import ForbiddenIP from '@/pages/forbidden/ForbiddenIP.vue'
import UserIPLimit from '@/pages/forbidden/UserIPLimit.vue'
import BlockUsers from '@/pages/block/BlockUsers.vue'
import Applet from '@/pages/applet/Applet.vue'
import ClientConfig from '@/pages/client/ClientConfig.vue'
import Statistic from '@/pages/statistic/Statistic.vue'
import AppVersions from '@/pages/application/AppVersions.vue'
import ConfigCenter from '@/pages/config/ConfigCenter.vue'
import LiveRooms from '@/pages/live/LiveRooms.vue'
import { useAuthStore } from '@/store/auth'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login', name: 'login', component: Login, meta: { public: true } },
    {
      path: '/',
      component: AdminLayout,
      children: [
        { path: '', name: 'dashboard', component: Dashboard, meta: { title: '仪表盘' } },
        { path: 'account/admins', name: 'account_admins', component: AdminAccounts, meta: { title: '管理员账号' } },
        { path: 'account/profile', name: 'account_profile', component: Profile, meta: { title: '个人信息' } },

        { path: 'user/allow-register', name: 'user_allow_register', component: AllowRegister, meta: { title: '允许注册' } },
        { path: 'user/list', name: 'user_list', component: UserList, meta: { title: '用户列表' } },
        { path: 'user/import', name: 'user_import', component: UserImport, meta: { title: '批量导入' } },
        { path: 'user/password-reset', name: 'user_password_reset', component: PasswordReset, meta: { title: '重置密码' } },

        { path: 'default/friends', name: 'default_friends', component: DefaultFriends, meta: { title: '默认好友' } },
        { path: 'default/groups', name: 'default_groups', component: DefaultGroups, meta: { title: '默认群组' } },

        { path: 'invitation-code', name: 'invitation_code', component: InvitationCode, meta: { title: '邀请码' } },

        { path: 'forbidden/ip', name: 'forbidden_ip', component: ForbiddenIP, meta: { title: 'IP 禁止' } },
        { path: 'forbidden/user-ip', name: 'forbidden_user_ip', component: UserIPLimit, meta: { title: '用户登录 IP 限制' } },
        { path: 'block/users', name: 'block_users', component: BlockUsers, meta: { title: '封禁用户' } },

        { path: 'applet', name: 'applet', component: Applet, meta: { title: '小程序' } },
        { path: 'client-config', name: 'client_config', component: ClientConfig, meta: { title: '客户端配置' } },
        { path: 'statistic', name: 'statistic', component: Statistic, meta: { title: '统计' } },
        { path: 'application/versions', name: 'application_versions', component: AppVersions, meta: { title: '应用版本' } },
        { path: 'config', name: 'config_center', component: ConfigCenter, meta: { title: '配置中心' } },
        { path: 'live/rooms', name: 'live_rooms', component: LiveRooms, meta: { title: '直播间列表' } },
      ],
    },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (to.meta.public) return true
  if (!auth.adminToken) return { path: '/login', query: { redirect: to.fullPath } }
  return true
})

export default router
