<script>
import AccountPanel from '@/components/account/AccountPanel.vue'
import TerminalPanel from '@/components/logsAndTerminal/TerminalPanel.vue'
import PortPanel from '@/components/settings/PortPanel.vue'
import UpdateModal from '@/components/settings/UpdateModal.vue'
import WidgetsPanel from '@/components/settings/WidgetsPanel.vue'
import { mixin } from '@/mixins/mixin'
import messages from '@/assets/lang'
import events from '@/events/events'

const systemConfigName = 'system'

export default {
  name: 'ControlCenterPanel',
  components: {
    AccountPanel,
    TerminalPanel,
    WidgetsPanel,
  },
  mixins: [mixin],
  props: {
    initBarData: {
      type: Object,
      default: () => ({}),
    },
    initSection: {
      type: String,
      default: 'settings',
    },
  },
  data() {
    return {
      activeSection: this.initSection,
      userInfo: this.$store.state.user,
      barData: {
        lang: this.getInitLang(),
        search_engine: 'https://duckduckgo.com/?q=',
        search_switch: true,
        recommend_switch: true,
        shortcuts_switch: false,
        widgets_switch: false,
        existing_apps_switch: true,
        legacy_apps_switch: true,
        rss_switch: false,
        theme_mode: 'original',
      },
      rss_switch: false,
      updateInfo: {
        current_version: '0',
        need_update: false,
        version: Object,
      },
      latestText: 'Currently at the latest version',
      updateText: 'A new version is available!',
      port: '',
      autoUsbMount: false,
      deviceModel: '',
      languages: Object.entries(messages).map(([key, value]) => ({
        lang: key,
        name: value.lang_name,
      })),
      searchEngines: [
        { url: 'https://duckduckgo.com/?q=', name: 'DuckDuckGo' },
        { url: 'https://www.google.com/search?q=', name: 'Google' },
        { url: 'https://www.bing.com/search?q=', name: 'Bing' },
        { url: 'https://www.startpage.com/do/search?cat=web&pl=chrome&query=', name: 'StartPage' },
        { url: 'https://search.brave.com/search?source=web&q=', name: 'Brave' },
      ],
      themeModes: [
        { value: 'original', name: 'Original' },
        { value: 'custom1', name: 'Custom1' },
        { value: 'custom2', name: 'Custom2' },
        { value: 'custom3', name: 'Custom3' },
        { value: 'custom4', name: 'Custom4' },
        { value: 'custom5', name: 'Custom5' },
        { value: 'solid-dark', name: 'Solid Dark' },
      ],
      restart: 'Restart',
      shutdown: 'Shutdown',
      showPower: false,
      showPowerTitle: '',
      showPowerMessage: '',
    }
  },
  computed: {
    isCustom4Theme() {
      return ['custom4', 'custom5'].includes(this.barData.theme_mode)
    },
    currentThemeLabel() {
      return this.themeModes.find(theme => theme.value === this.barData.theme_mode)?.name || 'Original'
    },
    isRaspberryPi() {
      return this.deviceModel.toLowerCase().includes('raspberry')
    },
    sectionTitle() {
      switch (this.activeSection) {
        case 'account':
          return this.$t('Account')
        case 'widgets':
          return this.$t('Widgets')
        case 'terminal':
          return this.$t('Terminal & Logs')
        default:
          return this.$t('Settings')
      }
    },
  },
  watch: {
    initBarData: {
      handler(val) {
        this.barData = { ...this.barData, ...val }
        this.rss_switch = this.barData.rss_switch
      },
      deep: true,
      immediate: true,
    },
    'barData.lang': {
      handler(val, oldValue) {
        if (val === oldValue) {
          return
        }
        const lang = val.includes('_') ? val : 'en_us'
        this.$messageBus('dashboardsetting_language', lang)
        this.setLang(lang)
        this.persistData()
      },
    },
    'barData.search_engine': {
      handler(val, oldValue) {
        if (val === oldValue) {
          return
        }
        this.$messageBus('dashboardsetting_searchengine', val.toString())
        this.$store.commit('SET_SEARCH_ENGINE', val)
        this.persistData()
      },
    },
    'barData.search_switch': {
      handler(val, oldValue) {
        if (val === oldValue) {
          return
        }
        this.$messageBus('dashboardsetting_showsearchbar', val.toString())
        this.$store.commit('SET_SEARCH_ENGINE_SWITCH', val)
        this.persistData()
      },
    },
    'barData.recommend_switch': {
      handler(val, oldValue) {
        if (val === oldValue) {
          return
        }
        this.$store.commit('SET_RECOMMEND_SWITCH', val)
        this.persistData()
      },
    },
    'barData.existing_apps_switch': {
      handler(val, oldValue) {
        if (val === oldValue) {
          return
        }
        this.$store.commit('SET_EXISTING_APPS_SWITCH', val)
        this.persistData()
      },
    },
    'barData.legacy_apps_switch': {
      handler(val, oldValue) {
        if (val === oldValue) {
          return
        }
        this.$store.commit('SET_LEGACY_APPS_SWITCH', val)
        this.persistData()
      },
    },
    'barData.rss_switch': {
      handler(val, oldValue) {
        this.rss_switch = val
        this.$store.commit('SET_RSS_SWITCH', val)
        if (val === oldValue || val === undefined) {
          return
        }
        this.$messageBus('dashboardsetting_news', val.toString())
      },
    },
    'barData.theme_mode': {
      handler(val, oldValue) {
        if (val === oldValue || !val) {
          return
        }
        this.$store.commit('SET_THEME_MODE', val)
        if (!['custom4', 'custom5'].includes(val) && this.activeSection === 'widgets') {
          this.activeSection = 'settings'
        }
        this.persistData()
      },
    },
  },
  created() {
    this.loadSystemConfig()
    this.getPort()
    this.checkVersion()
    this.getUserInfo()
    this.getUsbStatus()
    this.getHardwareInfo()
  },
  methods: {
    getInitLang() {
      let lang = localStorage.getItem('lang') ? localStorage.getItem('lang') : this.getLangFromBrowser()
      lang = lang.includes('_') ? lang : 'en_us'
      return lang
    },
    async loadSystemConfig() {
      const systemConfig = await this.$api.users.getCustomStorage(systemConfigName)
      if (systemConfig.data.success === 200 && systemConfig.data.data) {
        this.barData = { ...this.barData, ...systemConfig.data.data }
        this.rss_switch = this.barData.rss_switch
      }
    },
    async persistData() {
      const saveRes = await this.$api.users.setCustomStorage(systemConfigName, this.barData)
      if (saveRes.data.success === 200) {
        this.barData = saveRes.data.data
        this.$emit('settingsUpdated', this.barData)
      }
    },
    async getUserInfo() {
      this.userInfo = this.$store.state.user
      if (this.$store.state.user.id == 0) {
        try {
          const userRes = await this.$api.users.getUserInfo()
          this.userInfo = userRes.data.data
          this.$store.commit('SET_USER', this.userInfo)
        }
        catch (error) {
          console.error(error)
        }
      }
    },
    getPort() {
      this.$api.sys.getServerPort().then((res) => {
        if (res.data.success == 200) {
          this.port = res.data.data
        }
      })
    },
    showPortPanel() {
      this.$buefy.modal.open({
        parent: this,
        component: PortPanel,
        hasModalCard: true,
        customClass: 'account-modal custom2-dialog',
        trapFocus: true,
        canCancel: ['escape'],
        scroll: 'keep',
        animation: 'zoom-in',
        props: {
          initPort: this.port,
        },
      })
    },
    showChangeWallpaperModal() {
      this.$EventBus.$emit(events.SHOW_CHANGE_WALLPAPER_MODAL)
    },
    getUsbStatus() {
      this.$api.sys.getUsbStatus().then((res) => {
        if (res.data.success == 200) {
          this.autoUsbMount = res.data.data === 'True'
        }
      })
    },
    usbAutoMount() {
      if (this.autoUsbMount) {
        this.$messageBus('dashboardsetting_automountusb', true.toString())
        this.$api.sys.toggleUsbAutoMount({ state: 'on' })
        if (this.isRaspberryPi) {
          this.$buefy.snackbar.open({
            message: this.$t(
              'Enabling this function may cause boot failures when the Raspberry Pi device is booted from USB',
            ),
            type: 'is-warning',
            position: 'is-top',
          })
        }
      }
      else {
        this.$messageBus('dashboardsetting_automountusb', false.toString())
        this.$api.sys.toggleUsbAutoMount({ state: 'off' })
      }
    },
    getHardwareInfo() {
      this.$api.sys.hardwareInfo().then((res) => {
        if (res.data.success == 200) {
          this.deviceModel = res.data.data.drive_model
          localStorage.setItem('arch', res.data.data.arch || '')
        }
      })
    },
    checkVersion() {
      this.$api.sys.getVersion().then((res) => {
        if (res.data.success === 200) {
          this.updateInfo = res.data.data
        }
      })
    },
    showUpdateModal() {
      this.$messageBus('dashboardsetting_versionupdate', true.toString())
      this.$buefy.modal.open({
        parent: this,
        component: UpdateModal,
        hasModalCard: true,
        customClass: 'custom2-dialog',
        trapFocus: true,
        canCancel: ['escape'],
        scroll: 'keep',
        animation: 'zoom-in',
        props: {
          changeLog: this.updateInfo.version.change_log,
        },
      })
    },
    rssConfirm() {
      if (this.rss_switch == false) {
        this.barData.rss_switch = false
        return this.persistData()
      }
      this.$buefy.dialog.confirm({
        title: this.$t('Show news feed from CasaOS Blog'),
        message: this.$t(
          'CasaOS dashboard will get the the latest news feed of https://blog.casaos.io via Internet, which might leave your visit records to the site. Do you accept?',
        ),
        type: 'is-dark',
        confirmText: this.$t('Accept'),
        cancelText: this.$t('Cancel'),
        onConfirm: () => {
          this.barData.rss_switch = true
          this.persistData()
        },
        onCancel: () => {
          this.barData.rss_switch = false
          this.rss_switch = false
        },
      })
    },
    power(key) {
      if (this[key.toLowerCase()] !== 'Are you sure?') {
        this[key.toLowerCase()] = 'Are you sure?'
        return
      }
      this.showPower = true
      switch (key) {
        case 'Restart':
          this.$messageBus('dashboardsetting_reboot')
          this[key.toLowerCase()] = key
          this.showPowerTitle = 'Restarting now'
          this.showPowerMessage = 'Please wait for about 90 seconds.'
          break
        case 'Shutdown':
          this.$messageBus('dashboardsetting_shutdown')
          this[key.toLowerCase()] = key
          this.showPowerTitle = 'Now shutting down'
          this.showPowerMessage = 'Please wait for about 30 seconds before cutting off the power.'
          break
      }
      let timer
      const path = key === 'Shutdown' ? 'off' : 'restart'
      this.$api.sys.power(path).then((res) => {
        if (res.data.success === 200) {
          this.showPowerMessage = res.data.data
          timer = setInterval(() => {
            this.$api.users.getUserStatus().then((statusRes) => {
              if (statusRes.data.data.initialized) {
                clearInterval(timer)
                location.reload()
              }
            })
          }, 30000)
        }
      })
    },
    resetPower() {
      this.showPower = false
      this.restart = 'Restart'
      this.shutdown = 'Shutdown'
    },
    logout() {
      this.$messageBus('account_setting_logout')
      this.$store.commit('SET_DEFAULT_WALLPAPER')
      this.$router.push('/logout')
    },
  },
}
</script>

<template>
  <div class="modal-card control-center-panel">
    <header class="modal-card-head control-center-head">
      <div>
        <div class="panel-eyebrow">
          CasaOS
        </div>
        <h2 class="title is-header control-center-title">
          {{ sectionTitle }}
        </h2>
      </div>
      <b-icon class="close-button" icon="close-outline" pack="casa" @click.native="$emit('close')" />
    </header>

    <section class="modal-card-body control-center-body">
      <aside class="control-nav">
        <div class="control-identity">
          <div class="identity-name">
            {{ userInfo.username || 'CasaOS' }}
          </div>
          <div class="identity-subtitle">
            {{ deviceModel || 'Control Center' }}
          </div>
        </div>

        <button class="nav-item" :class="{ active: activeSection === 'settings' }" @click="activeSection = 'settings'">
          <b-icon icon="control-outline" pack="casa" size="is-20" />
          <span>{{ $t('Settings') }}</span>
        </button>
        <button
          v-if="isCustom4Theme"
          class="nav-item"
          :class="{ active: activeSection === 'widgets' }"
          @click="activeSection = 'widgets'"
        >
          <b-icon icon="system-outline" pack="casa" size="is-20" />
          <span>{{ $t('Widgets') }}</span>
        </button>
        <button class="nav-item" :class="{ active: activeSection === 'account' }" @click="activeSection = 'account'">
          <b-icon icon="account-outline" pack="casa" size="is-20" />
          <span>{{ $t('Account') }}</span>
        </button>
        <button class="nav-item" :class="{ active: activeSection === 'terminal' }" @click="activeSection = 'terminal'">
          <b-icon icon="terminal-outline" pack="casa" size="is-20" />
          <span>{{ $t('Terminal & Logs') }}</span>
        </button>

        <div class="nav-footer">
          <button class="logout-button" @click="logout">
            <b-icon icon="shutdown-outline" pack="casa" size="is-18" />
            <span class="logout-label">{{ $t('Logout') }}</span>
          </button>
        </div>
      </aside>

      <div class="control-main" :class="{ 'terminal-mode': activeSection === 'terminal' }">
        <template v-if="activeSection === 'settings'">
          <div class="settings-hero">
            <div class="hero-card">
              <div class="hero-label">
                {{ $t('Overview') }}
              </div>
              <div class="hero-name">
                {{ userInfo.username || 'CasaOS' }}
              </div>
              <div class="hero-grid">
                <div>
                  <span class="label">Device</span>
                  <span class="value">{{ deviceModel || 'CasaOS device' }}</span>
                </div>
                <div>
                  <span class="label">Version</span>
                  <span class="value">v{{ updateInfo.current_version }}</span>
                </div>
                <div>
                  <span class="label">Theme</span>
                  <span class="value">{{ currentThemeLabel }}</span>
                </div>
                <div>
                  <span class="label">Port</span>
                  <span class="value">{{ port }}</span>
                </div>
              </div>
            </div>

            <div class="hero-actions">
              <button class="hero-action" @click="power('Restart')">
                <b-icon class="mr-1" icon="restart-outline" pack="casa" />
                {{ $t(restart) }}
              </button>
              <button class="hero-action danger" @click="power('Shutdown')">
                <b-icon class="mr-1" icon="shutdown-outline" pack="casa" />
                {{ $t(shutdown) }}
              </button>
            </div>
          </div>

          <div class="settings-list">
            <div class="settings-row">
              <div>
                <div class="row-title">{{ $t('Show Search Bar') }}</div>
                <div class="row-subtitle">{{ $t('Display the dashboard search input') }}</div>
              </div>
              <b-switch
                v-model="barData.search_switch"
                class="is-flex-direction-row-reverse mr-0 _small"
                type="is-dark"
              />
            </div>

            <div v-if="barData.search_switch" class="settings-row">
              <div>
                <div class="row-title">{{ $t('Search Engine') }}</div>
                <div class="row-subtitle">{{ $t('Pick the search provider used by the search bar') }}</div>
              </div>
              <b-select v-model="barData.search_engine" class="set-select" size="is-small">
                <option v-for="item in searchEngines" :key="item.name" :value="item.url">
                  {{ item.name }}
                </option>
              </b-select>
            </div>

            <div class="settings-row">
              <div>
                <div class="row-title">{{ $t('Language') }}</div>
                <div class="row-subtitle">{{ $t('Choose the dashboard language') }}</div>
              </div>
              <b-select v-model="barData.lang" class="set-select" size="is-small">
                <option v-for="lang in languages" :key="lang.lang" :value="lang.lang">
                  {{ lang.name }}
                </option>
              </b-select>
            </div>

            <div class="settings-row">
              <div>
                <div class="row-title">{{ $t('Theme') }}</div>
                <div class="row-subtitle">{{ $t('Switch the active dashboard theme') }}</div>
              </div>
              <b-select v-model="barData.theme_mode" class="set-select" size="is-small">
                <option v-for="theme in themeModes" :key="theme.value" :value="theme.value">
                  {{ theme.name }}
                </option>
              </b-select>
            </div>

            <div class="settings-row">
              <div>
                <div class="row-title">{{ $t('Wallpaper') }}</div>
                <div class="row-subtitle">{{ $t('Change the desktop wallpaper and overlay') }}</div>
              </div>
              <b-button rounded size="is-small" type="is-dark" @click="showChangeWallpaperModal">
                {{ $t('Change') }}
              </b-button>
            </div>

            <div class="settings-row">
              <div>
                <div class="row-title">{{ $t('WebUI Port') }}</div>
                <div class="row-subtitle">{{ port }}</div>
              </div>
              <b-button rounded size="is-small" type="is-dark" @click="showPortPanel">
                {{ $t('Change') }}
              </b-button>
            </div>

            <div class="settings-row">
              <div>
                <div class="row-title">{{ $t('Show legacy apps') }}</div>
                <div class="row-subtitle">{{ $t('Display the legacy app section on the dashboard') }}</div>
              </div>
              <b-switch
                v-model="barData.legacy_apps_switch"
                class="is-flex-direction-row-reverse mr-0 _small"
                type="is-dark"
              />
            </div>

            <div v-if="$store.state.notImportList.length > 0" class="settings-row">
              <div>
                <div class="row-title">{{ $t('Show other Docker container app(s)') }}</div>
                <div class="row-subtitle">{{ $t('Display unmanaged Docker apps in the dashboard') }}</div>
              </div>
              <b-switch
                v-model="barData.existing_apps_switch"
                class="is-flex-direction-row-reverse mr-0 _small"
                type="is-dark"
              />
            </div>

            <div class="settings-row">
              <div>
                <div class="row-title">{{ $t('Show news feed from CasaOS Blog') }}</div>
                <div class="row-subtitle">{{ $t('Display CasaOS news in the dashboard') }}</div>
              </div>
              <b-switch
                v-model="rss_switch"
                :native-value="barData.rss_switch"
                class="is-flex-direction-row-reverse mr-0 _small"
                type="is-dark"
                @input="rssConfirm"
              />
            </div>

            <div class="settings-row">
              <div>
                <div class="row-title">{{ $t('Show Recommended Apps') }}</div>
                <div class="row-subtitle">{{ $t('Display recommended applications in the app store area') }}</div>
              </div>
              <b-switch
                v-model="barData.recommend_switch"
                class="is-flex-direction-row-reverse mr-0 _small"
                type="is-dark"
              />
            </div>

            <div class="settings-row">
              <div>
                <div class="row-title">{{ $t('Automount USB Drive') }}</div>
                <div class="row-subtitle">{{ $t('Automatically mount USB storage when connected') }}</div>
              </div>
              <b-switch
                v-model="autoUsbMount"
                class="is-flex-direction-row-reverse mr-0 _small"
                type="is-dark"
                @input="usbAutoMount"
              />
            </div>

            <div class="settings-row update-row">
              <div>
                <div class="row-title">{{ $t('Update') }}</div>
                <div class="row-subtitle">
                  <template v-if="!updateInfo.need_update">
                    {{ $t(latestText) }}
                  </template>
                  <template v-else>
                    {{ $t(updateText) }}
                  </template>
                </div>
              </div>
              <div class="update-actions">
                <span class="version-pill">v{{ updateInfo.current_version }}</span>
                <b-button
                  v-if="updateInfo.need_update"
                  rounded
                  size="is-small"
                  type="is-dark"
                  @click="showUpdateModal"
                >
                  {{ $t('Update') }}
                </b-button>
              </div>
            </div>
          </div>
        </template>

        <div v-else-if="isCustom4Theme && activeSection === 'widgets'" class="widgets-section">
          <WidgetsPanel />
        </div>

        <div v-else-if="activeSection === 'account'" class="embedded-panel account-section">
          <AccountPanel />
        </div>

        <div v-else class="embedded-panel terminal-section">
          <TerminalPanel embedded />
        </div>
      </div>
    </section>

    <b-modal v-model="showPower" :can-cancel="false" class="_modal" scroll="clip" width="20rem">
      <b-message @close="resetPower">
        <template #header>
          {{ $t(showPowerTitle) }}
          <img
            v-if="showPowerTitle === 'Now shutting down'"
            :src="require('@/assets/img/loading/waiting.svg')"
            alt="pending"
            class="ml-1 is-24x24"
          >
        </template>
        <div
          :class="showPowerTitle === 'Now shutting down' ? 'mb-4' : ''"
          class="is-flex is-align-items-center is-justify-content-start _is-normal"
        >
          {{ $t(showPowerMessage) }}
        </div>
      </b-message>
      <footer
        v-if="showPowerTitle !== 'Now shutting down'"
        class="has-background-white is-flex is-flex-direction-row-reverse"
      >
        <button
          class="ml-2 mr-5 mt-3 mb-3 pr-4 pl-4 _is-normal _has-background-blue is-flex is-align-items-center is-justify-content-center"
        >
          {{ $t('Connecting') }}
          <img :src="require('@/assets/img/power/waiting-white.svg')" alt="loading" class="ml-1">
        </button>
      </footer>
    </b-modal>
  </div>
</template>

<style lang="scss">
.control-center-panel {
  position: relative;
  width: min(94vw, 76rem);
  background:
    radial-gradient(circle at top left, rgba(28, 89, 146, 0.18), transparent 34%),
    linear-gradient(180deg, rgba(8, 11, 15, 0.99), rgba(8, 11, 15, 0.95));
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 26px;
  color: rgba(255, 255, 255, 0.9);
  box-shadow: 0 32px 90px rgba(0, 0, 0, 0.5);

  .control-center-head,
  .control-center-body {
    background: transparent;
    border-color: rgba(255, 255, 255, 0.06);
  }

  .control-center-head {
    padding: 1.25rem 1.5rem 1rem;
  }

  .close-button {
    position: absolute;
    top: 1.25rem;
    right: 1.25rem;
    z-index: 20;
    color: rgba(255, 255, 255, 0.82);
    cursor: pointer;
  }

  .panel-eyebrow {
    font-size: 0.74rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: rgba(255, 255, 255, 0.46);
    margin-bottom: 0.35rem;
  }

  .control-center-title {
    color: #f4f5f7;
    font-size: 2rem;
    font-weight: 700;
  }

  .control-center-body {
    display: grid;
    grid-template-columns: 15rem minmax(0, 1fr);
    min-height: 44rem;
    padding: 0;
  }

  .control-nav {
    padding: 1.2rem;
    border-right: 1px solid rgba(255, 255, 255, 0.06);
    background:
      radial-gradient(circle at top left, rgba(29, 101, 168, 0.18), transparent 44%),
      linear-gradient(180deg, rgba(4, 8, 11, 0.96), rgba(4, 8, 11, 0.88));
    display: flex;
    flex-direction: column;
  }

  .control-identity {
    margin-bottom: 1.25rem;
    padding: 1rem;
    border-radius: 20px;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.06);
  }

  .identity-name {
    color: #f4f5f7;
    font-weight: 700;
    font-size: 1rem;
  }

  .identity-subtitle {
    margin-top: 0.2rem;
    color: rgba(255, 255, 255, 0.52);
    font-size: 0.84rem;
  }

  .nav-item {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 0.75rem;
    height: 3rem;
    padding: 0 0.95rem;
    border: 1px solid transparent;
    border-radius: 16px;
    background: transparent;
    color: rgba(255, 255, 255, 0.72);
    cursor: pointer;
    transition: all 0.2s ease;

    & + .nav-item {
      margin-top: 0.55rem;
    }

    &:hover,
    &.active {
      background: rgba(255, 255, 255, 0.06);
      border-color: rgba(255, 255, 255, 0.08);
      color: rgba(255, 255, 255, 0.94);
    }
  }

  .nav-footer {
    margin-top: auto;
    padding-top: 1rem;
    padding-bottom: 1rem;
  }

  .logout-button {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.65rem;
    height: 3rem;
    padding: 0 1rem;
    border: 1px solid rgba(255, 132, 132, 0.16);
    border-radius: 16px;
    background: rgba(255, 104, 104, 0.1);
    color: #ff9b9b;
    cursor: pointer;
    font-size: 0.95rem;
    font-weight: 500;
    line-height: 1;
    transition: all 0.2s ease;

    &:hover {
      background: rgba(255, 104, 104, 0.14);
      border-color: rgba(255, 132, 132, 0.24);
    }
  }

  .logout-label {
    display: inline-flex;
    align-items: center;
    line-height: 1;
  }

  .control-main {
    padding: 1.35rem;
    overflow: auto;
  }

  .control-main.terminal-mode {
    overflow: hidden;
    display: flex;
    min-height: 0;
  }

  .settings-hero {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 1rem;
    margin-bottom: 1rem;
  }

  .hero-card,
  .hero-actions {
    border-radius: 22px;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.06);
  }

  .hero-card {
    padding: 1.1rem 1.2rem;
  }

  .hero-label {
    font-size: 0.72rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: rgba(255, 255, 255, 0.46);
  }

  .hero-name {
    margin-top: 0.35rem;
    color: #f4f5f7;
    font-size: 1.4rem;
    font-weight: 700;
  }

  .hero-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 0.85rem;
    margin-top: 1rem;

    .label,
    .value {
      display: block;
    }

    .label {
      color: rgba(255, 255, 255, 0.45);
      font-size: 0.72rem;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      margin-bottom: 0.2rem;
    }

    .value {
      color: rgba(255, 255, 255, 0.88);
      font-size: 0.92rem;
    }
  }

  .hero-actions {
    display: grid;
    gap: 0.8rem;
    align-content: center;
    padding: 1rem;
    min-width: 12rem;
  }

  .hero-action {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 2.8rem;
    border-radius: 16px;
    border: 1px solid rgba(255, 255, 255, 0.06);
    background: rgba(255, 255, 255, 0.06);
    color: rgba(255, 255, 255, 0.9);
    cursor: pointer;

    &.danger {
      color: #ff9b9b;
    }
  }

  .settings-list {
    border-radius: 22px;
    background: rgba(255, 255, 255, 0.03);
    border: 1px solid rgba(255, 255, 255, 0.06);
    overflow: hidden;
  }

  .settings-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    min-height: 5rem;
    padding: 1rem 1.15rem;
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);

    &:last-child {
      border-bottom: 0;
    }
  }

  .row-title {
    color: #f3f5f7;
    font-size: 0.98rem;
    font-weight: 600;
  }

  .row-subtitle {
    margin-top: 0.18rem;
    color: rgba(255, 255, 255, 0.5);
    font-size: 0.84rem;
  }

  .version-pill {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 2rem;
    padding: 0 0.8rem;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.06);
    color: rgba(255, 255, 255, 0.84);
    font-size: 0.84rem;
  }

  .update-actions {
    display: flex;
    align-items: center;
    gap: 0.6rem;
  }

  .set-select {
    .select::after {
      border-color: rgba(255, 255, 255, 0.7) !important;
    }

    select {
      min-width: 10rem;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.04) !important;
      border-color: rgba(255, 255, 255, 0.08) !important;
      color: rgba(255, 255, 255, 0.88) !important;
    }
  }

  .button {
    border-radius: 999px;

    &.is-dark,
    &.is-small {
      background: rgba(255, 255, 255, 0.06);
      border-color: rgba(255, 255, 255, 0.08);
      color: rgba(255, 255, 255, 0.92);
      box-shadow: none;
    }
  }

  .switch input[type="checkbox"] + .check {
    background: rgba(255, 255, 255, 0.16);
    border-color: rgba(255, 255, 255, 0.12);
  }

  .switch input[type="checkbox"]:checked + .check {
    background: #2ecc71;
    border-color: #2ecc71;
  }

  .embedded-panel {
    min-height: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 1.5rem;
  }

  .account-section ::v-deep .modal-card,
  .terminal-section ::v-deep .modal-card {
    width: 100%;
    box-shadow: none;
  }

  .account-section ::v-deep .modal-card {
    max-width: 30rem;
  }

  .terminal-section {
    flex: 1;
    align-items: stretch;
    justify-content: stretch;
    padding: 0;
    min-height: 0;
  }

  .terminal-section ::v-deep .modal-card {
    max-width: none;
    width: 100%;
    flex: 1;
    height: 100%;
    min-height: 0;
    overflow: hidden;
  }

  @media screen and (max-width: 960px) {
    .control-center-body {
      grid-template-columns: 1fr;
    }

    .control-nav {
      border-right: 0;
      border-bottom: 1px solid rgba(255, 255, 255, 0.06);
    }

    .settings-hero {
      grid-template-columns: 1fr;
    }

    .hero-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
}
</style>
