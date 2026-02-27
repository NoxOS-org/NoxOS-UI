<template>
	<div class="dashboard-widget-card common-card" :style="gridStyle">
		<div class="blur-background"></div>
		<div class="widget-inner">
			<component :is="widgetComponent" v-bind="widget.props" />
		</div>

		<!-- Action menu -->
		<div class="action-btn">
			<b-dropdown position="is-bottom-left" aria-role="list">
				<template #trigger>
					<b-icon
						icon="more-vertical-outline"
						pack="casa"
						size="is-small"
					/>
				</template>
				<b-dropdown-item @click="handleRemove">
					<b-icon icon="trash-outline" pack="casa" size="is-small" />
					{{ $t('Remove') }}
				</b-dropdown-item>
			</b-dropdown>
		</div>
	</div>
</template>

<script>
export default {
	name: 'DashboardWidgetCard',

	components: {
		Calendar: () => import('@/components/dashboard-widgets/Calendar.vue')
		// Future widgets...
	},

	props: {
		widget: {
			type: Object,
			required: true
		}
	},

	computed: {
		gridStyle() {
			const { cols, rows } = this.widget.gridSize || { cols: 2, rows: 2 }
			return {
				gridColumn: `span ${cols}`,
				gridRow: `span ${rows}`
			}
		},

		widgetComponent() {
			// Map widget type to component name
			return this.widget.type.charAt(0).toUpperCase() + this.widget.type.slice(1)
		}
	},

	methods: {
		handleRemove() {
			this.$emit('remove', this.widget.id)
		}
	}
}
</script>

<style lang="scss" scoped>
.dashboard-widget-card {
	position: relative;
	border-radius: $backDropBorderRadius;
	overflow: hidden;
	aspect-ratio: 1 / 1;

	.widget-inner {
		position: absolute;
		inset: 0;
		z-index: 1;
	}

	.action-btn {
		position: absolute;
		top: 0.5rem;
		right: 0.5rem;
		z-index: 2;
		visibility: hidden;
		opacity: 0;
		transition: all 0.3s;
	}

	&:hover .action-btn {
		visibility: visible;
		opacity: 1;
	}
}
</style>
