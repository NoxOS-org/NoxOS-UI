<template>
	<div class="widget-store-card common-card">
		<div class="blur-background"></div>
		<div class="card-content">
			<b-icon :icon="widget.icon" pack="casa" size="is-large" class="mb-3" />
			<h4 class="title is-5 mb-2">{{ widget.name }}</h4>
			<p class="subtitle is-7 has-text-grey-light mb-3">{{ widget.category }}</p>
			<p class="description mb-4">{{ widget.description }}</p>
			<b-button
				:type="isInstalled ? 'is-light' : 'is-primary'"
				:disabled="isInstalled"
				expanded
				@click="$emit('install', widget)"
			>
				{{ isInstalled ? $t('Installed') : $t('Add to Dashboard') }}
			</b-button>
		</div>
	</div>
</template>

<script>
export default {
	name: 'WidgetStoreCard',
	props: {
		widget: {
			type: Object,
			required: true
		},
		isInstalled: {
			type: Boolean,
			default: false
		}
	}
}
</script>

<style lang="scss" scoped>
.widget-store-card {
	.card-content {
		padding: 1.5rem;
		text-align: center;
		position: relative;
		z-index: 1;

		.description {
			font-size: 0.875rem;
			color: $grey-400;
			min-height: 2.5rem;
		}
	}
}
</style>
