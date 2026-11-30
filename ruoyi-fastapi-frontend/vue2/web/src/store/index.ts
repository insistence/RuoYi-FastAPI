import type { RootState } from '@/types/store/types'
import Vue from 'vue'
import Vuex from 'vuex'
import app from './modules/app'
import lock from './modules/lock'
import dict from './modules/dict'
import user from './modules/user'
import tagsView from './modules/tagsView'
import permission from './modules/permission'
import settings from './modules/settings'
import getters from './getters'

Vue.use(Vuex)

const store = new Vuex.Store<RootState>({
  modules: {
    app,
    lock,
    dict,
    user,
    tagsView,
    permission,
    settings,
  },
  getters,
})

export default store
