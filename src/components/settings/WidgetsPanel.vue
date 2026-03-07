<script>
import find from 'lodash/find'
import isEqual from 'lodash/isEqual'
import events from '@/events/events'

const widgetsComponents = require.context(
  '@/widgets',
  false,
  /.vue$/,
)

const defaultWidgetsConfig = 'widgets_config'

export default {
  name: 'WidgetsPanel',
  data() {
    return {
      apps: [],
      widgetsSettings: [],
      isLoading: true,
      isSaving: false,
    }
  },
  computed: {
    enabledCount() {
      return this.widgetsSettings.filter(item => item.show).length
    },
    widgetsConfigKey() {
      switch (this.$store.state.themeMode) {
        case 'custom4':
          return 'widgets_config_custom4'
        case 'custom5':
          return 'widgets_config_custom5'
        default:
          return defaultWidgetsConfig
      }
    },
  },
  watch: {
    widgetsConfigKey() {
      this.getConfig()
    },
  },
  created() {
    widgetsComponents.keys().forEach((fileName) => {
      const componentConfig = widgetsComponents(fileName)
      this.apps.push({ app: componentConfig.default })
    })
    this.getConfig()
  },
  methods: {
    getIcon(value) {
      const obj = find(this.apps, o => o.app.name === value)
      return obj?.app?.icon || 'grid-outline'
    },
    getTitle(value) {
      const obj = find(this.apps, o => o.app.name === value)
      return obj?.app?.title || value
    },
    getInitData() {
      return this.apps.map((item) => {
        return {
          name: item.app.name,
          show: item.app.initShow,
        }
      })
    },
    async getConfig() {
      const initData = this.getInitData()
      this.isLoading = true
      try {
        const res = await this.$api.users.getCustomStorage(this.widgetsConfigKey)
        if (res.status === 200) {
          if (res.data === '') {
            let nextData = initData
            if (this.$store.state.themeMode === 'custom5') {
              const custom4Res = await this.$api.users.getCustomStorage('widgets_config_custom4')
              const custom4Data = Array.isArray(custom4Res?.data?.data) ? custom4Res.data.data : []
              if (custom4Data.length > 0) {
                nextData = custom4Data
              }
            }
            this.widgetsSettings = nextData
            await this.saveData(nextData, false)
          }
          else {
            const remoteData = Array.isArray(res.data.data) ? res.data.data : []
            const newData = initData.map((item) => {
              const remoteItem = find(remoteData, el => el.name === item.name)
              if (remoteItem && item.name === remoteItem.name) {
                return {
                  name: item.name,
                  show: item.show === remoteItem.show ? item.show : remoteItem.show,
                }
              }
              return {
                name: item.name,
                show: item.show,
              }
            })
            this.widgetsSettings = newData
            if (!isEqual(newData, remoteData)) {
              await this.saveData(newData, false)
            }
          }
        }
      }
      finally {
        this.isLoading = false
      }
    },
    async saveData(data, notify = true) {
      this.isSaving = true
      try {
        const res = await this.$api.users.setCustomStorage(this.widgetsConfigKey, data)
        if (res.data.success === 200) {
          this.widgetsSettings = res.data.data
          if (notify) {
            this.$EventBus.$emit(events.WIDGETS_CONFIG_UPDATED)
          }
        }
      }
      finally {
        this.isSaving = false
      }
    },
    async handleToggle() {
      await this.saveData(this.widgetsSettings)
    },
  },
}
</script>

<template>
  <div class="widgets-panel">
    <div class="settings-hero widgets-hero">
      <div class="hero-card">
        <div class="hero-label">
          {{ $t('Widgets') }}
        </div>
        <div class="hero-name">
          {{ $t('Sidebar Widgets') }}
        </div>
        <div class="hero-copy">
          {{ $t('Choose which widgets appear in the dashboard sidebar.') }}
        </div>
      </div>

      <div class="hero-actions widgets-summary">
        <div class="summary-number">
          {{ enabledCount }}
        </div>
        <div class="summary-label">
          {{ $t('Enabled') }}
        </div>
      </div>
    </div>

    <div class="settings-list widgets-list">
      <template v-if="!isLoading">
        <div
          v-for="(item, index) in widgetsSettings"
          :key="`widget_setting_${index}`"
          class="settings-row"
        >
          <div class="widget-meta">
            <b-icon :icon="getIcon(item.name)" pack="casa" size="is-20" />
            <div>
              <div class="row-title">
                {{ $t(getTitle(item.name)) }}
              </div>
              <div class="row-subtitle">
                {{ $t('Show this widget in the sidebar') }}
              </div>
            </div>
          </div>
          <b-switch
            v-model="item.show"
            class="is-flex-direction-row-reverse mr-0 _small"
            type="is-dark"
            :disabled="isSaving"
            @input="handleToggle"
          />
        </div>
      </template>

      <div v-else class="settings-row widgets-loading">
        <div>
          <div class="row-title">
            {{ $t('Loading widgets') }}
          </div>
          <div class="row-subtitle">
            {{ $t('Fetching the current sidebar widget settings') }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.widgets-panel {
  min-height: 100%;
}

.widgets-hero {
  margin-bottom: 1rem;
}

.hero-copy {
  margin-top: 0.6rem;
  color: rgba(255, 255, 255, 0.58);
  font-size: 0.9rem;
  line-height: 1.5;
}

.widgets-summary {
  min-width: 10rem;
  justify-items: center;
  text-align: center;
}

.summary-number {
  color: #f4f5f7;
  font-size: 2rem;
  font-weight: 700;
  line-height: 1;
}

.summary-label {
  color: rgba(255, 255, 255, 0.5);
  font-size: 0.82rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.widget-meta {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  min-width: 0;
}

.widgets-loading {
  justify-content: flex-start;
}
</style>
