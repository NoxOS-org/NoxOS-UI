<script>
import { nanoid } from 'nanoid'
import SearchBar from '@/components/SearchBar.vue'
import SideBar from '@/components/SideBar.vue'
import TopBar from '@/components/TopBar.vue'
import CoreService from '@/components/CoreService.vue'
import AppSection from '@/components/Apps/AppSection.vue'
import FilePanel from '@/components/filebrowser/FilePanel.vue'
import ControlCenterPanel from '@/components/settings/ControlCenterPanel.vue'
import UpdateCompleteModal from '@/components/settings/UpdateCompleteModal.vue'
import { mixin } from '@/mixins/mixin'
import events from '@/events/events'

const wallpaperConfig = 'wallpaper'

export default {
  name: 'HomePage',
  components: {
    SideBar,
    SearchBar,
    AppSection,
    TopBar,
    CoreService,
    FilePanel,
  },
  mixins: [mixin],
  provide() {
    return {
      homeShowFiles: this.showFiles,
      homeOpenControlCenter: this.openControlCenter,
    }
  },
  data() {
    return {
      isLoading: true,
      hardwareInfoLoading: true,
      hasVisibleCustom4Widgets: true,
      user_id: localStorage.getItem('user_id') ? localStorage.getItem('user_id') : 1,
      isFileActive: false,
      barData: {},
      topBarAni: {
        classes: 'fadeInDown',
        duration: 800,
      },
    }
  },

  computed: {
    sidebarOpen() {
      return this.$store.state.sidebarOpen
    },
    searchbarShow() {
      return this.$store.state.searchEngineSwitch
    },
    themeMode() {
      return this.$store.state.themeMode
    },
    showTopBar() {
      return !['custom3', 'custom4', 'custom5'].includes(this.themeMode)
    },
    shouldShowSidebarColumn() {
      return !['custom4', 'custom5'].includes(this.themeMode) || this.hasVisibleCustom4Widgets
    },
  },
  watch: {
    themeMode() {
      this.updateThemeClass()
      if (!['custom4', 'custom5'].includes(this.themeMode)) {
        this.hasVisibleCustom4Widgets = true
      }
    },
  },
  created() {
    this.getHardwareInfo()
    this.getWallpaperConfig()
    this.getConfig()

    this.$store.commit('SET_ACCESS_ID', nanoid())
  },
  mounted() {
    window.addEventListener('resize', this.onResize)
    this.onResize()
    if (localStorage.getItem('is_update') === 'true') {
      this.showUpdateCompleteModal()
      localStorage.removeItem('is_update')
    }
    if (sessionStorage.getItem('fromWelcome')) {
      this.$messageBus('global_newvisit')
      this.rssConfirm()
      // one-off consumption
      sessionStorage.removeItem('fromWelcome')
    }
    this.$messageBus('global_visit')

    this.$EventBus.$on('casaUI:openStorageManager', () => {
      this.showStorageManagerPanelModal()
    })
    this.updateThemeClass()
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.onResize)
    this.$EventBus.$off('casaUI:openStorageManager')
    this.clearThemeClass()
  },
  methods: {
    updateThemeClass() {
      if (typeof document === 'undefined') {
        return
      }
      document.body.classList.toggle('theme-custom1', this.themeMode === 'custom1')
      document.body.classList.toggle('theme-custom2', this.themeMode === 'custom2')
      document.body.classList.toggle('theme-custom3', this.themeMode === 'custom3')
      document.body.classList.toggle('theme-custom4', this.themeMode === 'custom4')
      document.body.classList.toggle('theme-custom5', this.themeMode === 'custom5')
      document.body.classList.toggle('theme-solid-dark', this.themeMode === 'solid-dark')
    },
    clearThemeClass() {
      if (typeof document === 'undefined') {
        return
      }
      document.body.classList.remove('theme-custom1')
      document.body.classList.remove('theme-custom2')
      document.body.classList.remove('theme-custom3')
      document.body.classList.remove('theme-custom4')
      document.body.classList.remove('theme-custom5')
      document.body.classList.remove('theme-solid-dark')
    },

    /**
     * @description: Get CasaOS Configs
     * @param {*}
     * @return {*}
     */
    async getConfig() {
      let systemConfig = await this.$api.users.getCustomStorage('system')
      if (systemConfig.data.success != 200 || systemConfig.data.data == '') {
        const barData = {
          lang: this.getLangFromBrowser(),
          search_engine: 'https://duckduckgo.com/?q=',
          search_switch: true,
          recommend_switch: true,
          shortcuts_switch: true,
          widgets_switch: true,
          existing_apps_switch: true,
          legacy_apps_switch: true,
          rss_switch: this.barData.rss_switch,
          theme_mode: 'original',
        }
        // save
        const saveRes = await this.$api.users.setCustomStorage('system', barData)
        if (saveRes.data.success === 200) {
          systemConfig = saveRes
          this.barData = saveRes.data.data
        }
      }

      this.$store.commit('SET_SEARCH_ENGINE_SWITCH', systemConfig.data.data.search_switch)
      this.$store.commit('SET_SEARCH_ENGINE', systemConfig.data.data.search_engine)
      this.$store.commit('SET_EXISTING_APPS_SWITCH', systemConfig.data.data.existing_apps_switch)
      this.$store.commit('SET_RECOMMEND_SWITCH', systemConfig.data.data.recommend_switch)
      this.$store.commit('SET_RSS_SWITCH', systemConfig.data.data.rss_switch)
      if (typeof systemConfig.data.data.legacy_apps_switch !== 'boolean') {
        systemConfig.data.data.legacy_apps_switch = true
        await this.$api.users.setCustomStorage('system', systemConfig.data.data)
      }
      this.$store.commit('SET_LEGACY_APPS_SWITCH', systemConfig.data.data.legacy_apps_switch)
      if (!systemConfig.data.data.theme_mode) {
        systemConfig.data.data.theme_mode = 'original'
        await this.$api.users.setCustomStorage('system', systemConfig.data.data)
      }
      this.$store.commit('SET_THEME_MODE', systemConfig.data.data.theme_mode)
      this.barData = systemConfig.data.data
      this.isLoading = false
    },

    /**
     * @description: Show SideBar
     * @param {*}
     * @return {*} void
     */
    showSideBar() {
      console.log('showSidebar')
    },
    handleWidgetsStateChange({ hasVisibleWidgets, themeMode }) {
      if (['custom4', 'custom5'].includes(themeMode)) {
        this.hasVisibleCustom4Widgets = hasVisibleWidgets
        return
      }
      this.hasVisibleCustom4Widgets = true
    },

    /**
     * @description: Show Files
     * @param {*}
     * @return {*} void
     */
    showFiles(path) {
      this.isFileActive = true
      this.$nextTick(() => {
        this.$refs.filePanel.init(path)
      })
    },

    afterFileEnter() {
      this.$EventBus.$emit(events.AFTER_FILES_ENTER)
    },

    /**
     * @description: Window Resize Handler
     * @param {*}
     * @return {*} void
     */
    onResize() {
      if (window.innerWidth > 480 && this.sidebarOpen) {
        this.$store.commit('SET_SIDEBAR_CLOSE')
      }
    },

    /**
     * @description: Get Hardware info and save to store
     * @param {*}
     * @return {*} void
     */

    getHardwareInfo() {
      this.$api.sys.getUtilization().then((res) => {
        if (res.data.success === 200) {
          this.hardwareInfoLoading = false
          this.$store.commit('SET_HARDWARE_INFO', res.data.data)
        }
      })
    },

    openHomeContaxtMenu(e) {
      // console.log(e.target);
      this.$EventBus.$emit(events.SHOW_HOME_CONTEXT_MENU, e)
    },

    getWallpaperConfig() {
      this.$api.users.getCustomStorage(wallpaperConfig).then((res) => {
        if (res.data.success === 200 && res.data.data != '') {
          this.$store.commit('SET_WALLPAPER', {
            path: res.data.data.path,
            from: res.data.data.from,
            overlayColor: res.data.data.overlayColor || '#000000',
            overlayOpacity: Number.isFinite(Number(res.data.data.overlayOpacity))
              ? Number(res.data.data.overlayOpacity)
              : 0,
          })
        }
      })
    },

    async showUpdateCompleteModal() {
      await this.$api.users.getLinkAppDetail()
      const versionRes = await this.$api.sys.getVersion()
      if (versionRes.data.success == 200) {
        this.$buefy.modal.open({
          parent: this,
          component: UpdateCompleteModal,
          hasModalCard: true,
          customClass: 'network-storage-modal',
          trapFocus: true,
          canCancel: [],
          scroll: 'keep',
          animation: 'zoom-in',
          props: {
            changeLog: versionRes.data.data.version.change_log,
          },
        })
      }
    },

    // one-off
    rssConfirm() {
      this.$buefy.dialog.confirm({
        title: this.$t('Show news feed from CasaOS Blog'),
        message: this.$t('CasaOS dashboard will get the the latest news feed of https://blog.casaos.io via Internet, which might leave your visit records to the site. Do you accept?'),
        type: 'is-dark',
        confirmText: this.$t('Accept'),
        cancelText: this.$t('Cancel'),
        onConfirm: async () => {
          const systemConfig = await this.$api.users.getCustomStorage('system')
          const barData = systemConfig.data.data
          barData.rss_switch = true
          const saveRes = await this.$api.users.setCustomStorage('system', barData)
          this.barData = saveRes.data.data
        },
        onCancel: () => {
          this.barData.rss_switch = false
        },
      })
    },

    // show storage settings modal
    async showStorageManagerPanelModal() {
      this.$messageBus('widget_storagemanager')
      this.$buefy.modal.open({
        parent: this,
        component: () => import('@/components/Storage/StorageManagerPanel.vue'),
        hasModalCard: true,
        customClass: 'storage-modal',
        trapFocus: true,
        canCancel: [],
        scroll: 'keep',
        animation: 'zoom-in',
      })
    },
    openControlCenter(initialSection = 'settings') {
      this.$buefy.modal.open({
        parent: this,
        component: ControlCenterPanel,
        hasModalCard: true,
        customClass: 'custom2-control-center-modal',
        trapFocus: true,
        canCancel: ['escape'],
        scroll: 'keep',
        animation: 'zoom-in',
        events: {
          settingsUpdated: (barData) => {
            this.barData = { ...this.barData, ...barData }
          },
        },
        props: {
          initBarData: this.barData,
          initSection: initialSection,
        },
      })
    },

  },

}
</script>

<template>
  <div v-if="!isLoading" class="out-container">
    <!-- NavBar Start -->
    <TopBar v-if="showTopBar" v-animate-css="topBarAni" :init-bar-data="barData" @showSideBar="showSideBar" />
    <!-- NavBar End -->

    <!-- Content Start -->
    <div
      class="contents contextmenu-canvas"
      :class="{ 'pt-55': showTopBar, 'no-top-bar': !showTopBar }"
      @contextmenu.prevent="openHomeContaxtMenu"
    >
      <div class="container">
        <div
          class="columns is-variable is-2"
          :class="{ 'custom4-no-widgets': !shouldShowSidebarColumn }"
        >
          <div v-show="shouldShowSidebarColumn" class="column is-one-quarter slider-content">
            <!-- SideBar Start -->
            <SideBar v-if="!hardwareInfoLoading" @widgetsStateChange="handleWidgetsStateChange" />
            <!-- SideBar End -->
          </div>
          <div :class="{ open: sidebarOpen }" class="column is-three-quarters main-content">
            <!-- MainContent Start -->
            <div class=" contextmenu-canvas">
              <!-- SearchBar Start -->
              <section>
                <transition name="fade">
                  <SearchBar v-if="searchbarShow" />
                </transition>
              </section>
              <!-- SearchBar End -->

              <!-- core-service Start -->
              <section>
                <transition name="fade">
                  <CoreService />
                </transition>
              </section>
              <!-- core-service End -->

              <!-- Apps Start -->
              <section>
                <AppSection ref="apps" />
              </section>
              <!-- Apps End -->

              <!-- Shortcuts Start -->
              <!-- <section>
								<shortcuts></shortcuts>
							</section> -->
              <!-- Shortcuts End -->
            </div>
            <!-- MainContent End -->
          </div>
        </div>
      </div>
    </div>
    <!-- Content End -->

    <!-- File Panel Start -->
    <b-modal
      v-model="isFileActive" :can-cancel="[]" :destroy-on-hide="false" animation="zoom-in" aria-modal
      custom-class="file-panel" full-screen has-modal-card @after-enter="afterFileEnter"
    >
      <template #default="props">
        <FilePanel ref="filePanel" @close="props.close" />
      </template>
    </b-modal>
    <!-- File Panel End -->
  </div>
</template>

<style lang="scss" scoped>
.out-container {
    position: relative;
    height: 100%;
}

.contents {
    flex: 1;
    overflow-y: auto;
    overflow-x: hidden;
    height: calc(100% - 7rem);
}

.contents.no-top-bar {
    height: 100%;
}

.contents.no-top-bar .container {
    padding-top: 2rem;
}

.main-content {
    z-index: 10;

    @include until-widescreen {
        width: calc(100% - 18rem);
    }
}

.dark-bg {
    position: fixed;
    transition: all 0.3s ease;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 1);
    z-index: 19;
    opacity: 0;
    visibility: hidden;

    &.open {
        opacity: 1;
        visibility: visible;
    }
}

.slider-content {
    min-width: 18rem;
    position: relative;
    // height: calc(100vh - 6rem);
}

.columns.custom4-no-widgets {
    margin-left: 0;
    margin-right: 0;
}

.columns.custom4-no-widgets > .main-content {
    width: 100%;
    max-width: 100%;
    flex: 0 0 100%;
}

@media screen and (max-width: 480px) {
    .slider-content {
        position: absolute;
        width: 100%;
    }

    .contents {
        height: calc(100dvh - 44px) !important;
        padding-bottom: 1rem;
    }

    .container {
        padding-bottom: 1rem;
    }

    .columns {
        height: 100%;
    }

    .column {
        padding: 0;
        width: 100%;
        right: 0;
    }

    .main-content {
        margin-left: 0;
        transition: all 0.3s;

        &.open {
            transform: scale(0.9);
            opacity: 0;
        }
    }
}

@media screen and (max-width: $tablet) {
    .columns {
        display: flex;
    }
}

</style>

<style lang="scss">
body.theme-custom1,
body.theme-custom2,
body.theme-custom3,
body.theme-custom4,
body.theme-custom5 {
    .blur-background {
        background-color: rgb(6 7 11 / 86%);
    }

    .app-card > .blur-background {
        display: none;
    }

    .app-card {
        aspect-ratio: auto;
    }

    .app-card .img-c > .is-flex.is-justify-content-center {
        filter: drop-shadow(3px 5px 4px rgb(0 0 0 / 50%));
    }

    .app-card .img-c > p.one-line,
    .app-card .img-c > p.one-line a.one-line {
        text-shadow: 0 2px 6px rgb(0 0 0 / 50%);
    }
}

body.theme-custom2,
body.theme-custom3,
body.theme-custom4,
body.theme-custom5 {
    .search-bar input.input.is-medium {
        background: #010101a8;
    }

    .main-content,
    .home-section,
    .app-list,
    .app-list .handle {
        min-width: 0;
    }

    .home-section {
        overflow-x: hidden;
    }

    .app-list {
        grid-template-columns: repeat(auto-fit, minmax(7.5rem, 1fr));
    }
}

body.theme-custom3,
body.theme-custom4,
body.theme-custom5 {
    .side-bar {
        .clock,
        .disk,
        .network,
        .wsettings > .widget,
        .wsettings.widget,
        .cpu {
            .blur-background {
                background-color: rgb(3 4 8 / 94%);
            }
        }
    }

    .clock {
        text-align: center;

        .widget-content {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
        }
    }
}

body.theme-solid-dark {
    .side-bar {
        .clock,
        .disk,
        .network,
        .wsettings > .widget,
        .wsettings.widget,
        .cpu {
            .blur-background {
                background: linear-gradient(180deg, rgba(12, 14, 18, 0.98), rgba(8, 10, 14, 0.98));
                backdrop-filter: none;
                border-radius: 22px;
                box-shadow:
                    inset 0 1px 0 rgba(255, 255, 255, 0.04),
                    0 18px 40px rgba(0, 0, 0, 0.4);
                border: 1px solid rgba(255, 255, 255, 0.08);
            }
        }

        .scroll-area {
            padding-right: 0.25rem;
            margin-right: -0.25rem;
        }

        .widget {
            border-radius: 22px;
            overflow: hidden;
            transition: all 0.3s;
            background: transparent;

            &:hover {
                transform: translateY(-1px);
                box-shadow: 0 22px 46px rgba(0, 0, 0, 0.38);
            }

            .widget-content {
                padding: 1.2rem 1.35rem 1.25rem;
            }

            .widget-header {
                margin-right: 0;
                margin-bottom: 0.75rem;

                .widget-title {
                    color: rgba(255, 255, 255, 0.68);
                    font-size: 0.95rem;
                    line-height: 1.25rem;
                    font-weight: 500;
                    letter-spacing: 0.01em;
                }

                .widget-icon-button {
                    color: rgba(255, 255, 255, 0.56);
                }
            }

            .widget-icon-button,
            .widget-icon-button .icon {
                color: rgba(255, 255, 255, 0.56) !important;
            }
        }

        .clock {
            .widget-content {
                min-height: 10.6rem;
                display: flex;
                flex-direction: column;
                justify-content: center;
            }

            .time {
                font-size: 2.3rem;
                font-weight: 700;
                line-height: 1;
                letter-spacing: -0.04em;
                color: #f4f4f2;
            }

            .date {
                font-weight: 500;
                color: rgba(255, 255, 255, 0.62);
            }
        }

        .disk {
            .widget-content {
                min-height: 10.6rem;
            }

            .header-icon .b-image-wrapper {
                display: flex;
                align-items: center;
                justify-content: center;
                width: 3.5rem;
                height: 3.5rem;
                border-radius: 16px;
                background: rgba(255, 255, 255, 0.04);
                border: 1px solid rgba(255, 255, 255, 0.06);
            }

            .title {
                color: rgba(255, 255, 255, 0.9) !important;
            }

            .disk-info {
                font-weight: 500;
                color: rgba(255, 255, 255, 0.62);
            }

            .progress {
                border-radius: 999px;
                height: 7px;

                &::-webkit-progress-bar {
                    background: rgba(255, 255, 255, 0.08);
                }

                &::-webkit-progress-value {
                    border-radius: 999px;
                    background: linear-gradient(90deg, #ffffff, #f1eee8);
                }
            }

            .tag {
                font-weight: 600;
                border-radius: 999px;
                padding-left: 0.55rem;
                padding-right: 0.55rem;

                &.is-success {
                    background-color: rgba(93, 226, 146, 0.08);
                    color: #8ff0a8;
                    border-color: rgba(143, 240, 168, 0.16);
                }

                &.is-danger {
                    background-color: rgba(255, 112, 112, 0.08);
                    color: #ff8d8d;
                    border-color: rgba(255, 141, 141, 0.16);
                }
            }
        }

        .network {
            .widget-header {
                margin-bottom: 0.9rem;
            }

            .widget-content {
                min-height: 10.6rem;
            }

            .netowrk-dropdown .button {
                height: 2rem;
                padding: 0 0.8rem;
                border-radius: 999px;
                background: rgba(255, 255, 255, 0.06) !important;
                border: 1px solid rgba(255, 255, 255, 0.08) !important;
                color: rgba(255, 255, 255, 0.84) !important;
                box-shadow: none;
            }

            .chart-container {
                margin: 0 -0.35rem 0.25rem;
            }

            .is-size-65 {
                font-size: 0.9rem !important;
                font-weight: 500;
                color: rgba(255, 255, 255, 0.86) !important;
            }

            .apexcharts-gridline,
            .apexcharts-xcrosshairs,
            .apexcharts-yaxis line,
            .apexcharts-xaxis line {
                stroke: rgba(255, 255, 255, 0.08);
            }

            .apexcharts-yaxis-label {
                fill: rgba(255, 255, 255, 0.54) !important;
            }
        }
    }

    .wsettings {
        .blur-background {
            background: linear-gradient(180deg, rgba(12, 14, 18, 0.98), rgba(8, 10, 14, 0.98));
            backdrop-filter: none;
            border-radius: 22px;
            box-shadow:
                inset 0 1px 0 rgba(255, 255, 255, 0.04),
                0 18px 40px rgba(0, 0, 0, 0.4);
            border: 1px solid rgba(255, 255, 255, 0.08);
        }

        .widget-header {
            margin-bottom: 0;

            .widget-title {
                color: rgba(255, 255, 255, 0.68);
                font-size: 0.95rem;
                line-height: 1.25rem;
                font-weight: 500;
                letter-spacing: 0.01em;
            }
        }

        .widget-icon-button,
        .widget-icon-button .icon {
            color: rgba(255, 255, 255, 0.56) !important;
        }

        .item {
            margin: 1rem 0 0;
            padding-top: 1rem;
            border-top: 1px solid rgba(255, 255, 255, 0.06);
            color: rgba(255, 255, 255, 0.86);
            font-weight: 500;
        }

        .title {
            font-weight: 700;
            color: #f3f1eb !important;
        }

        .dropdown-content {
            background: rgba(10, 12, 16, 0.96);
            border-radius: 16px;
            border: 1px solid rgba(255, 255, 255, 0.08);
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);

            .dropdown-item {
                padding: 1rem 1.25rem 0 1.25rem;
            }

            .switch input[type="checkbox"] + .check {
                background: rgba(255, 255, 255, 0.1);
                border: rgba(255, 255, 255, 0.12) 1px solid;
            }

            .switch input[type="checkbox"]:checked + .check {
                background: #f3f1eb;
                border-color: #f3f1eb;
            }
        }

        .dropdown-item,
        .dropdown-item .icon,
        b {
            color: rgba(255, 255, 255, 0.86) !important;
        }
    }

    .app-card > .blur-background {
        display: none;
    }
}
</style>
