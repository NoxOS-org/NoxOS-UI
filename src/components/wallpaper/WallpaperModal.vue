<template>
	<div class="modal-card" :class="{ 'custom2-wallpaper-panel': isCustom2Theme }">
		<!-- Modal-Card Header Start -->
		<header class="modal-card-head">
			<div class="is-flex-grow-1">
				<h3 class="title is-header">{{ $t('Change wallpaper') }}</h3>
			</div>

		</header>
		<!-- Modal-Card Header End -->
		<!-- Modal-Card Body Start -->
		<section class="modal-card-body ">
			<div class="preview-card">
				<div :style="backgroundStyleObj" class="preview-image">
					<div class="preview-overlay" :style="previewOverlayStyleObj"></div>
					<b-image :src="require('@/assets/background/preview-widget.svg')" class="preview-widget"></b-image>
					<b-image :src="require('@/assets/background/blank.png')"></b-image>
				</div>
			</div>

			<div v-if="isCustomTheme" class="overlay-controls">
				<div class="field-row">
					<label class="overlay-label">Overlay color</label>
					<input v-model="overlayColor" class="overlay-color-picker" type="color">
				</div>

				<div class="field-row">
					<label class="overlay-label">Overlay opacity</label>
					<div class="overlay-slider-wrap">
						<b-slider v-model="overlayOpacityPercent" :min="0" :max="100" size="is-small"></b-slider>
						<span class="overlay-value">{{ overlayOpacityPercent }}%</span>
					</div>
				</div>
			</div>

			<div class="columns mt-5 mb-5 is-variable is-2">
				<div v-for="(item, index) in wallpaperItems" :key="'wallpaper' + index" class="column">
					<div :class="{ active: checkActive(item.path) }" class="image-list-item is-clickable"
						@click="changeWallpaper(item.path)">
						<b-image :src="item.path"></b-image>
					</div>
				</div>

				<div class="column is-relative is-one-quarter">
					<div :class="{ active: checkActiveFrom('Upload') }" class="upload-button-container is-clickable">
						<div id="upload-wallpaper"
							class="upload-button is-flex is-align-items-center is-justify-content-center ">
							<b-icon icon="picture-upload-outline" pack="casa" size="is-large"></b-icon>

						</div>
						<b-loading v-model="isUpLoading" :can-cancel="false" :is-full-page="false"></b-loading>
					</div>

				</div>
			</div>
		</section>
		<!-- Modal-Card Body End -->
		<!-- Modal-Card Footer Start-->
		<footer class="modal-card-foot is-flex is-align-items-center">
			<div class="is-flex-grow-1"></div>
			<div>
				<b-button :label="$t('Cancel')" rounded @click="$emit('close')" />
				<b-button :label="$t('Apply')" :loading="isLoading" expaned rounded type="is-primary" @click="saveChange" />
			</div>
		</footer>
		<!-- Modal-Card Footer End -->
	</div>
</template>

<script>
const wallpaperConfig = "wallpaper"
import Uploader from 'simple-uploader.js'

export default {
	data() {
		return {
			isLoading: false,
			isUpLoading: false,
			uploader: null,
			attributes: {
				accept: 'image/png, image/jpeg, image/svg+xml, image/bmp, image/png, image/gif'
			},
			wallpaperItems: [
				{
					name: "Built-in wallpaper 1",
					path: require('@/assets/background/wallpaper01.jpg')
				},
				{
					name: "Built-in wallpaper 2",
					path: require('@/assets/background/wallpaper02.jpg')
				}
			],
			backgroundStyleObj: {
				backgroundImage: `url(${this.parseUrl(this.$store.state.wallpaperObject.path)})`
			},
			overlayColor: this.$store.state.wallpaperObject.overlayColor || '#000000',
			overlayOpacityPercent: Math.round(
				(Number.isFinite(Number(this.$store.state.wallpaperObject.overlayOpacity))
					? Number(this.$store.state.wallpaperObject.overlayOpacity)
					: 0) * 100
			),
			path: this.$store.state.wallpaperObject.path,
			from: this.$store.state.wallpaperObject.from
		}
	},
	components: {},
	computed: {
		isCustom2Theme() {
			return ['custom2', 'custom3', 'custom4', 'custom5'].includes(this.$store.state.themeMode)
		},
		isCustomTheme() {
			return ['custom1', 'custom2', 'custom3', 'custom4', 'custom5'].includes(this.$store.state.themeMode)
		},
		previewOverlayStyleObj() {
			return {
				backgroundColor: this.overlayColor,
				opacity: this.overlayOpacityPercent / 100,
			}
		},
	},
	created() {
		this.uploader = new Uploader({
			target: this.getTargetUrl(),
			singleFile: true,
			testChunks: false,
			uploadMethod: "POST",
			allowDuplicateUploads: true,
			chunkSize: 1024 * 1024 * 1024 * 1024
		});

	},
	mounted() {
		this.uploader.assignBrowse(document.getElementById('upload-wallpaper'), false, true, this.attributes)
		this.uploader.on('filesSubmitted', () => {
			this.isUpLoading = true
			this.$api.sys.getVersion().then(res => {
				this.uploader.opts.headers.Authorization = this.$store.state.access_token || localStorage.getItem("access_token")
				this.uploader.upload()
			})
		})
		this.uploader.on('fileError', () => {
			this.isUpLoading = false
			this.$buefy.toast.open({
				message: this.$t('Upload failed, please try again!'),
				type: 'is-danger'
			})
		})
		this.uploader.on('fileSuccess', (rootFile, file, message) => {
			this.isUpLoading = false
			const res = JSON.parse(message)

			if (res.success === 200) {
				const uploadPath = "SERVER_URL" + res.data.online_path + "&time=" + new Date().getTime()
				this.backgroundStyleObj.backgroundImage = `url(${this.parseUrl(uploadPath)})`
				this.path = uploadPath
				this.from = "Upload"

			} else {
				this.$buefy.toast.open({
					message: res.message,
					type: 'is-danger'
				})
			}
		})

	},
	methods: {
		saveChange() {
			let data = {
				path: this.path,
				from: this.from,
				overlayColor: this.overlayColor,
				overlayOpacity: this.overlayOpacityPercent / 100,
			}
			this.isLoading = true
			this.$api.users.setCustomStorage(wallpaperConfig, data).then(res => {
				this.isLoading = false
				if (res.data.success === 200) {
					this.$messageBus('dashboardsetting_wallpaper', res.data.data.path.toString())
					this.$emit("close")
					setTimeout(() => {
						this.$store.commit('SET_WALLPAPER', {
							path: res.data.data.path,
							from: res.data.data.from,
							overlayColor: res.data.data.overlayColor || '#000000',
							overlayOpacity: Number.isFinite(Number(res.data.data.overlayOpacity))
								? Number(res.data.data.overlayOpacity)
								: 0
						})
					}, 300)

				} else {
					this.$buefy.toast.open({
						message: this.$t('Save failed, please try again!'),
						type: 'is-danger'
					})
				}

			})
		},
		changeWallpaper(path) {
			this.backgroundStyleObj.backgroundImage = `url(${this.parseUrl(path)})`
			this.path = path
			this.from = "Built-in"
		},

		checkActive(path) {
			return this.path == path
		},
		checkActiveFrom(from) {
			return this.from == from
		},
		getTargetUrl() {
			const accessToken = localStorage.getItem("access_token")
			return `${this.$protocol}//${this.$baseURL}/v1/users/current/image/${wallpaperConfig}?token=${accessToken}&type=wallpaper`
		},
		parseUrl(serverUrl) {
			const newUrl = serverUrl.replace('SERVER_URL', `${this.$protocol}//${this.$baseURL}`)
			return newUrl;
		},
	}
}
</script>

<style lang="scss" scoped>
.preview-card {
	margin-left: 2.625rem;
	margin-right: 2.625rem;
	margin-top: 3rem;
	margin-bottom: 3rem;
	border: 6px solid transparent;
	border-radius: 16px;
	background-clip: padding-box, border-box;
	background-origin: padding-box, border-box;
	background-image: linear-gradient(to right, #fff, #fff),
		linear-gradient(108.27deg,
			rgba(57, 60, 64, 1) 1.44%,
			rgba(92, 96, 102, 1) 55.8%,
			rgba(34, 36, 38, 1) 110.95%);
	box-shadow: 0px 16px 24px rgba(115, 120, 128, 0.4);
	overflow: hidden;

	.preview-image {
		position: relative;
		overflow: hidden;

		.preview-overlay {
			position: absolute;
			inset: 0;
			z-index: 1;
			pointer-events: none;
			transition: background-color 0.3s ease, opacity 0.3s ease;
		}

		.preview-widget {
			position: absolute;
			left: 8.3333%;
			top: 14.81%;
			width: 23.96%;
			z-index: 2;
		}
	}
}

.overlay-controls {
	margin: 0 2.625rem 1.5rem;
	padding: 1rem 1.25rem;
	border-radius: 16px;
	background: rgb(255 255 255 / 72%);
	backdrop-filter: blur(12px);
}

.field-row {
	display: flex;
	align-items: center;
	gap: 1rem;

	& + .field-row {
		margin-top: 0.9rem;
	}
}

.overlay-label {
	min-width: 7.5rem;
	font-size: 0.95rem;
	font-weight: 600;
	color: #1f2937;
}

.overlay-color-picker {
	width: 3rem;
	height: 2.25rem;
	padding: 0;
	border: none;
	border-radius: 10px;
	background: transparent;
	cursor: pointer;
}

.overlay-slider-wrap {
	display: flex;
	align-items: center;
	flex: 1;
	gap: 0.75rem;
}

.overlay-value {
	min-width: 3rem;
	text-align: right;
	font-weight: 600;
	color: #1f2937;
}

.custom2-wallpaper-panel {
	background:
		radial-gradient(circle at top left, rgba(28, 89, 146, 0.14), transparent 36%),
		linear-gradient(180deg, rgba(8, 11, 15, 0.98), rgba(8, 11, 15, 0.94));
	border: 1px solid rgba(255, 255, 255, 0.08);
	border-radius: 24px;
	color: rgba(255, 255, 255, 0.9);

	.modal-card-head,
	.modal-card-body,
	.modal-card-foot {
		background: transparent;
		border-color: rgba(255, 255, 255, 0.06);
	}

	.title,
	.icon {
		color: rgba(255, 255, 255, 0.9) !important;
	}

	.overlay-controls {
		background: rgba(255, 255, 255, 0.04);
		border: 1px solid rgba(255, 255, 255, 0.06);
	}

	.overlay-label,
	.overlay-value {
		color: rgba(255, 255, 255, 0.82);
	}

	.button {
		border-radius: 999px;
	}

	.button.is-primary {
		background: rgba(255, 255, 255, 0.1);
		border-color: rgba(255, 255, 255, 0.1);
		color: rgba(255, 255, 255, 0.94);
	}
}

.image-list-item,
.upload-button-container {
	width: 100%;
	height: 100%;
	overflow: hidden;
	border-radius: 5px;
	border-color: transparent;
	border-width: 2px;
	border-style: solid;
	transition: border-color 0.3s ease;

	&.active {
		border-color: $primary;
	}

	&:hover {
		border-color: $primary;
	}

	.image {
		border-radius: 4px;
		border: #fff 1px solid;
		overflow: hidden;
		background-size: cover;
	}

	.upload-button {
		width: 100%;
		height: 100%;
		border-radius: 4px;
		border: #fff 1px solid;
		overflow: hidden;
		background-color: rgba(240, 242, 245, 1);
	}
}

.preview-image {
	background-size: cover;
	background-repeat: no-repeat;
	overflow: hidden;
	background-position: center center;
	transition: background-image 0.3s ease;
}
</style>
