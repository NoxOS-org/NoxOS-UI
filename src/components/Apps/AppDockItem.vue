<script>
import commonI18n from '@/mixins/base/common-i18n'

export default {
  name: 'AppDockItem',
  mixins: [commonI18n],
  props: {
    item: {
      type: Object,
      default: () => ({}),
    },
    isHome: {
      type: Boolean,
      default: false,
    },
    iconName: {
      type: String,
      default: '',
    },
  },
  computed: {
    label() {
      if (this.isHome) {
        return this.$t('Home')
      }
      if (this.iconName === 'cog-outline') {
        return this.$t('Settings')
      }
      if (typeof this.item.title === 'string') {
        return this.item.title
      }
      return this.i18n(this.item.title || {}) || this.item.name || this.$t('App')
    },
  },
}
</script>

<template>
  <button
    class="dock-item"
    :class="{
      'dock-item-home': isHome,
      'dock-item-running': !isHome && item.status === 'running',
      'dock-item-static': !!iconName,
    }"
    :title="label"
    type="button"
    @click="$emit('open')"
  >
    <span class="dock-item-surface">
      <b-icon v-if="isHome || iconName" :icon="isHome ? 'home' : iconName" size="is-24" />
      <b-image
        v-else
        :src="item.icon"
        :src-fallback="require('@/assets/img/app/default.svg')"
        class="dock-item-image is-44x44"
      />
    </span>
    <span v-if="!isHome" class="dock-item-indicator" />
  </button>
</template>

<style lang="scss" scoped>
.dock-item {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.9rem;
  height: 3.25rem;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
  transition: transform 0.18s ease;

  &:hover,
  &:focus-visible {
    transform: translateY(-0.2rem) scale(1.04);
  }
}

.dock-item-surface {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.4rem;
  height: 2.4rem;
  border-radius: 0.8rem;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.18), rgba(255, 255, 255, 0.06));
  border: 1px solid rgba(255, 255, 255, 0.12);
  box-shadow: 0 14px 30px rgba(0, 0, 0, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.16);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  color: rgba(255, 255, 255, 0.94);
}

.dock-item-home .dock-item-surface {
  background: linear-gradient(180deg, rgba(83, 119, 255, 0.92), rgba(83, 55, 255, 0.82));
  box-shadow: 0 16px 36px rgba(32, 58, 168, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.24);
}

.dock-item-static .dock-item-surface {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.16), rgba(255, 255, 255, 0.05));
}

.dock-item-image {
  pointer-events: none;
}

.dock-item-indicator {
  position: absolute;
  left: 50%;
  bottom: 0.1rem;
  width: 0.24rem;
  height: 0.24rem;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.96);
  transform: translateX(-50%) scale(0);
  transition: transform 0.18s ease;
  box-shadow: 0 0 0 4px rgba(255, 255, 255, 0.08);
}

.dock-item-running .dock-item-indicator {
  transform: translateX(-50%) scale(1);
}
</style>
