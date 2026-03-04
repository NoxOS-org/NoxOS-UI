<template>
	<div
		ref="folderCard"
		class="common-card is-flex is-align-items-center is-justify-content-center app-card folder-card"
		:class="{ active: active, 'legacy-folder-card': isLegacyFolder }"
		:data-folder-id="item.id"
		@click="$emit('open')"
		@contextmenu.prevent="openContextMenu"
	>
		<b-dropdown
			ref="menu"
			:mobile-modal="false"
			:position="dropdownPosition"
			:triggers="['contextmenu', 'click']"
			animation="fade1"
			append-to-body
			aria-role="list"
			class="folder-card-menu"
		>
			<template #trigger>
				<span class="folder-card-menu-trigger"></span>
			</template>

			<b-dropdown-item aria-role="menuitem" @click="$emit('open')">
				{{ $t('Open') }}
			</b-dropdown-item>
			<b-dropdown-item v-if="allowRename" aria-role="menuitem" @click="$emit('rename')">
				{{ $t('Rename') }}
			</b-dropdown-item>
			<b-dropdown-item v-if="allowDelete" aria-role="menuitem" @click="$emit('delete')">
				{{ $t('Delete') }}
			</b-dropdown-item>
		</b-dropdown>
		<div class="blur-background"></div>
		<div class="cards-content">
			<div class="has-text-centered is-flex is-justify-content-center is-flex-direction-column pt-5 pb-3px img-c">
				<div class="is-flex is-justify-content-center">
					<div class="folder-preview" :class="{ empty: isEmpty }">
						<div v-if="isEmpty" class="folder-preview-empty">
							<div class="folder-preview-empty-box"></div>
						</div>
						<div
							v-else
							v-for="(child, index) in previewItems"
							:key="`${item.id}-${child.name}-${index}`"
							class="folder-preview-item"
						>
							<b-image
								:src="child.icon"
								:src-fallback="require('@/assets/img/app/default.svg')"
								class="is-24x24"
							/>
						</div>
					</div>
				</div>

				<p class="mt-3 one-line">
					<a class="one-line" style="cursor:default">
						{{ item.title || $t('Folder') }}
					</a>
				</p>
			</div>
		</div>
	</div>
</template>

<script>
export default {
	name: 'AppFolderCard',
	props: {
		item: {
			type: Object,
			required: true,
		},
		active: {
			type: Boolean,
			default: false,
		},
		allowDelete: {
			type: Boolean,
			default: true,
		},
		allowRename: {
			type: Boolean,
			default: true,
		},
	},
	data() {
		return {
			dropdownPosition: 'is-bottom-right',
		}
	},
	methods: {
		openContextMenu(event) {
			const rightOffset = window.innerWidth - event.clientX - 160
			const horizontalPos = rightOffset > 0 ? 'right' : 'left'
			const bottomOffset = window.innerHeight - event.clientY - 160
			const verticalPos = bottomOffset > 0 ? 'bottom' : 'top'
			this.dropdownPosition = `is-${verticalPos}-${horizontalPos}`
			this.$nextTick(() => {
				this.$refs.menu.isActive = true
			})
		},
	},
	computed: {
		previewItems() {
			return (this.item.children || []).slice(0, 4)
		},
		isEmpty() {
			return this.previewItems.length === 0
		},
		isLegacyFolder() {
			return Boolean(this.item?.isStaticLegacy)
		},
	},
}
</script>

<style lang="scss" scoped>
.folder-card {
	cursor: pointer;
	position: relative;

	.folder-card-menu-trigger {
		display: none;
	}

	.folder-preview {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 0.28rem;
		width: 4rem;
		height: 4rem;
		padding: 0.38rem;
		border-radius: 16px;
		background: rgba(255, 255, 255, 0.08);
		border: 1px solid rgba(255, 255, 255, 0.08);
		box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05);
	}

	.folder-preview.empty {
		display: flex;
		align-items: center;
		justify-content: center;
		background: rgba(255, 255, 255, 0.03);
		border-style: dashed;
	}

	.folder-preview-empty {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 100%;
		height: 100%;
	}

	.folder-preview-empty-box {
		width: 2.1rem;
		height: 2.1rem;
		border-radius: 0.7rem;
		border: 1px dashed rgba(255, 255, 255, 0.28);
		background: rgba(255, 255, 255, 0.02);
	}

	.folder-preview-item {
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 10px;
		background: rgba(0, 0, 0, 0.12);
		overflow: hidden;
	}

	&.active {
		outline: 1px solid rgba(255, 255, 255, 0.16);
	}

	&.legacy-folder-card {
		.blur-background {
			background: linear-gradient(180deg, rgba(109, 40, 217, 0.26), rgba(59, 7, 100, 0.18));
		}

		.folder-preview {
			background: rgba(139, 92, 246, 0.18);
			border: 1px solid rgba(196, 181, 253, 0.26);
			box-shadow:
				inset 0 1px 0 rgba(255, 255, 255, 0.08),
				0 18px 36px rgba(76, 29, 149, 0.16);
		}

		.folder-preview.empty {
			background: rgba(139, 92, 246, 0.12);
		}

		.folder-preview-empty-box {
			border-color: rgba(221, 214, 254, 0.34);
			background: rgba(255, 255, 255, 0.04);
		}
	}
}
</style>
