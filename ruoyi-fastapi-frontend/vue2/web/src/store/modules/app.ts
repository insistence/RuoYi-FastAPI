import type { AppState, ModuleContext } from '@/types/store/types'
import Cookies from 'js-cookie'

const state: AppState = {
  sidebar: {
    opened: Cookies.get('sidebarStatus') ? Boolean(Number(Cookies.get('sidebarStatus'))) : true,
    withoutAnimation: false,
    hide: false,
  },
  device: 'desktop',
  size: Cookies.get('size') || 'medium',
}

const mutations = {
  TOGGLE_SIDEBAR: (state: AppState) => {
    if (state.sidebar.hide) {
      return false
    }
    state.sidebar.opened = !state.sidebar.opened
    state.sidebar.withoutAnimation = false
    if (state.sidebar.opened) {
      Cookies.set('sidebarStatus', '1')
    } else {
      Cookies.set('sidebarStatus', '0')
    }
  },
  CLOSE_SIDEBAR: (state: AppState, withoutAnimation: boolean) => {
    Cookies.set('sidebarStatus', '0')
    state.sidebar.opened = false
    state.sidebar.withoutAnimation = withoutAnimation
  },
  TOGGLE_DEVICE: (state: AppState, device: string) => {
    state.device = device
  },
  SET_SIZE: (state: AppState, size: string) => {
    state.size = size
    Cookies.set('size', size)
  },
  SET_SIDEBAR_HIDE: (state: AppState, status: boolean) => {
    state.sidebar.hide = status
  },
}

const actions = {
  toggleSideBar({ commit }: ModuleContext<AppState>) {
    commit('TOGGLE_SIDEBAR')
  },
  closeSideBar(
    { commit }: ModuleContext<AppState>,
    { withoutAnimation }: { withoutAnimation: boolean }
  ) {
    commit('CLOSE_SIDEBAR', withoutAnimation)
  },
  toggleDevice({ commit }: ModuleContext<AppState>, device: string) {
    commit('TOGGLE_DEVICE', device)
  },
  setSize({ commit }: ModuleContext<AppState>, size: string) {
    commit('SET_SIZE', size)
  },
  toggleSideBarHide({ commit }: ModuleContext<AppState>, status: boolean) {
    commit('SET_SIDEBAR_HIDE', status)
  },
}

export default {
  namespaced: true,
  state,
  mutations,
  actions,
}
