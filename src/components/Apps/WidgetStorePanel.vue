<template>
	<div class="modal-card widget-store-panel">
		<header class="modal-card-head">
			<p class="modal-card-title">{{ $t('Widget Store') }}</p>
			<button type="button" class="delete" @click="$parent.close()"></button>
		</header>

		<section class="modal-card-body">
			<!-- Search -->
			<b-field class="mb-5">
				<b-input
					v-model="searchQuery"
					:placeholder="$t('Search widgets...')"
					icon="search-outline"
					icon-pack="casa"
				/>
			</b-field>

			<!-- Widget Grid -->
			<div v-if="filteredWidgets.length" class="widget-grid">
				<widget-store-card
					v-for="widget in filteredWidgets"
					:key="widget.id"
					:widget="widget"
					:is-installed="isInstalled(widget.id)"
					@install="handleInstall"
				/>
			</div>

			<!-- Empty state -->
			<div v-else class="has-text-centered py-6">
				<b-icon icon="search-outline" pack="casa" size="is-large" class="has-text-grey mb-3" />
				<p class="has-text-grey">{{ $t('No widgets found') }}</p>
			</div>
		</section>
	</div>
</template>

<script>
import WidgetStoreCard from './WidgetStoreCard.vue'

export default {
	name: 'WidgetStorePanel',

	components: {
		WidgetStoreCard
	},

	data() {
		return {
			searchQuery: '',
			availableWidgets: [
				{
					id: 'calendar',
					type: 'calendar',
					name: 'Calendar',
					icon: 'calendar-outline',
					description: 'Monthly calendar view with navigation',
					category: 'Productivity',
					gridSize: { cols: 1, rows: 1 }
				}
				// Future widgets...
			],
			installedWidgets: []
		}
	},

	computed: {
		filteredWidgets() {
			if (!this.searchQuery) return this.availableWidgets

			const query = this.searchQuery.toLowerCase()
			return this.availableWidgets.filter(w => {
				return (
					w.name.toLowerCase().includes(query) ||
					w.description.toLowerCase().includes(query) ||
					w.category.toLowerCase().includes(query)
				)
			})
		}
	},

	created() {
		this.loadInstalled()
	},

	methods: {
		async loadInstalled() {
			try {
				const res = await this.$api.users.getCustomStorage('dashboard_widgets')
				this.installedWidgets = res.data.data || []
			} catch (err) {
				this.installedWidgets = []
			}
		},

		isInstalled(widgetId) {
			return this.installedWidgets.some(w => w.type === widgetId)
		},

		async handleInstall(widget) {
			try {
				const widgetInstance = {
					id: `${widget.id}-${Date.now()}`, // Unique ID
					type: widget.type,
					name: widget.name,
					gridSize: widget.gridSize,
					props: {}
				}

				this.installedWidgets.push(widgetInstance)
				await this.$api.users.setCustomStorage('dashboard_widgets', this.installedWidgets)

				this.$buefy.toast.open({
					message: this.$t('Widget added to dashboard'),
					type: 'is-success'
				})

				this.$emit('installed')

			} catch (err) {
				console.error('Install failed:', err)
				this.$buefy.toast.open({
					message: this.$t('Failed to add widget'),
					type: 'is-danger'
				})
			}
		}
	}
}
</script>

<style lang="scss" scoped>
.widget-store-panel {
	width: 600px;
	max-width: 90vw;

	.modal-card-body {
		min-height: 400px;
	}

	.widget-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
		gap: 1rem;
	}
}
</style>
