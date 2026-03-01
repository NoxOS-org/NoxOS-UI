<!--
 * @Author: Jerryk jerry@icewhale.org
 * @Date: 2022-06-21 19:03:39
 * @LastEditors: Jerryk jerry@icewhale.org
 * @LastEditTime: 2022-08-18 10:48:59
 * @FilePath: \CasaOS-UI-dev\src\components\wallpaper\CasaWallpaper.vue
 * @Description:
 *
 * Copyright (c) 2022 by IceWhale, All Rights Reserved.
-->
<template>
	<div>
		<div id="background" v-animate-css="animate" :style="backgroundStyleObj">
			<div class="background-overlay" :style="overlayStyleObj"></div>
		</div>
		<context-menu></context-menu>
	</div>

</template>

<script>
import ContextMenu from './ContextMenu.vue'
import events      from '@/events/events';

export default {
	name: "casa-background",
	components: {
		ContextMenu,
	},
	props: {
		animate: {
			type: Object,
			default: null
		},
	},
	data() {
		return {
			isWelcome: false,
			backgroundStyleObj: {
				backgroundImage: localStorage.getItem("wallpaper") ? `url(${this.parseUrl(localStorage.getItem("wallpaper"))})` : `url(${this.$store.state.wallpaperObject.path})`
			},
			overlayStyleObj: {
				backgroundColor: this.$store.state.wallpaperObject.overlayColor || '#000000',
				opacity: Number.isFinite(Number(this.$store.state.wallpaperObject.overlayOpacity))
					? Number(this.$store.state.wallpaperObject.overlayOpacity)
					: 0,
			},
		}
	},
	watch: {
		'$store.state.wallpaperObject': {
			handler(val) {
				this.backgroundStyleObj.backgroundImage = `url(${this.parseUrl(val.path)})`
				this.overlayStyleObj.backgroundColor = val.overlayColor || '#000000'
				this.overlayStyleObj.opacity = Number.isFinite(Number(val.overlayOpacity))
					? Number(val.overlayOpacity)
					: 0
			},
			deep: true
		},

	},
	mounted() {
		this.$EventBus.$on(events.SHOW_CHANGE_WALLPAPER_MODAL, () => {
			this.showChangeWallpaperModal()
		});
	},
	methods: {
		showChangeWallpaperModal() {
			this.$buefy.modal.open({
				parent: this,
				component: () => import('@/components/wallpaper/WallpaperModal.vue'),
				hasModalCard: true,
				customClass: '',
				trapFocus: true,
				canCancel: [''],
				scroll: "keep",
				animation: "zoom-in",
				events: {},
			})
		},
		parseUrl(serverUrl) {
			// serverUrl.replace('/ui', '');
			let newUrl = serverUrl.replace('SERVER_URL', `${this.$protocol}//${this.$baseURL}`)
			newUrl = newUrl.replace('/ui', '').replace('/user/', '/users/');
			return newUrl;
		},
	},
}
</script>
<style lang="scss">
#background {
	position: fixed;
	z-index: 0;
	width: 100%;
	height: 100%;
	background-size: cover;
	background-repeat: no-repeat;
	background-position: center center;
	overflow: hidden;
	transition: background-image 0.3s ease;

	.background-overlay {
		position: absolute;
		inset: 0;
		pointer-events: none;
		transition: background-color 0.3s ease, opacity 0.3s ease;
	}
}
</style>
