<template>
	<div class="home-section has-text-left">
		<!-- Title Bar Start -->
		<div class="is-flex is-align-items-center mb-4">
			<app-section-title-tip
				id="appTitle1"
				class="is-flex-grow-1 has-text-sub-04"
				label="Drag icons to sort."
				title="Apps"
			>
			</app-section-title-tip>

			<b-dropdown animation="fade1" aria-role="menu" class="file-dropdown" position="is-bottom-left">
				<template #trigger>
					<b-icon
						class="polymorphic is-clickable has-text-grey-100"
						icon="plus-outline"
						pack="casa"
						size="is-24"
					></b-icon>
				</template>
				<b-dropdown-item aria-role="menuitem" @click="showWidgetStore">
					<b-icon icon="apps-outline" pack="casa" size="is-small" />
					{{ $t('Browse Widgets') }}
				</b-dropdown-item>
				<hr class="dropdown-divider">
				<b-dropdown-item aria-role="menuitem" @click="showInstall(0, 'custom')">
					{{ $t('Custom Install APP') }}
				</b-dropdown-item>
				<b-dropdown-item aria-role="menuitem" @click="showExternalLinkPanel">
					{{ $t('Add external link/APP') }}
				</b-dropdown-item>
				<b-dropdown-item v-if="isCustom3Theme" aria-role="menuitem" @click="addCustom3Folder">
					{{ $t('Add group/folder') }}
				</b-dropdown-item>
			</b-dropdown>
		</div>
		<!-- Title Bar End -->

		<!-- App List Start -->
		<template v-if="isCustom3Theme">
			<div
				class="app-pages"
				@wheel="onAppListWheel"
			>
				<draggable
					v-model="displayedLayoutItems"
					:draggable="draggable"
					:move="handleCustom3Move"
					class="app-list contextmenu-canvas"
					tag="div"
					v-bind="custom3DragOptions"
					@end="onCustom3SortEnd"
					@start="drag = true"
				>
					<template v-if="!isLoading">
						<div
							v-for="item in displayedLayoutItems"
							:id="getCustom3ItemId(item)"
							:key="getCustom3ItemKey(item)"
							class="handle"
						>
							<app-folder-card
								v-if="isFolderItem(item)"
								:active="activeFolderId === item.id"
								:allow-delete="!isStaticLegacyFolder(item)"
								:allow-rename="!isStaticLegacyFolder(item)"
								:item="item"
								@open="toggleFolder(item.id)"
								@rename="promptRenameFolder(item.id)"
								@delete="deleteFolder(item.id)"
							/>
							<app-card
								v-else
								:item="item"
								@configApp="showConfigPanel"
								@importApp="showContainerPanel"
								@updateState="getList"
							></app-card>
						</div>
					</template>
					<template v-else>
						<div v-for="index in skCount" :id="'app-' + index" :key="'app-' + index" class="handle">
							<app-card-skeleton :index="index"></app-card-skeleton>
						</div>
					</template>
				</draggable>
				<div
					v-if="isCustom4Theme && totalLayoutPages > 1 && !isLoading"
					class="app-page-dots"
					role="tablist"
					aria-label="App pages"
				>
					<button
						v-for="pageIndex in totalLayoutPages"
						:key="'page-dot-' + (pageIndex - 1)"
						class="app-page-dot"
						:class="{ active: currentAppPage === pageIndex - 1 }"
						:aria-label="`Go to page ${pageIndex}`"
						:aria-current="currentAppPage === pageIndex - 1 ? 'page' : null"
						type="button"
						@click="goToPage(pageIndex - 1)"
					></button>
				</div>
			</div>
			<div class="custom3-dock-wrap">
				<div class="custom3-dock-shell">
					<app-dock-item
						:is-home="true"
						:item="homeDockItem"
						@open="openHomeDock"
					/>
					<div class="custom3-dock-divider"></div>
					<div class="custom3-dock-content">
						<draggable
							v-model="dockItems"
							:draggable="draggable"
							:move="handleDockMove"
							class="custom3-dock-list"
							tag="div"
							v-bind="custom3DragOptions"
							@end="onDockSortEnd"
							@start="drag = true"
						>
							<div
								v-for="item in dockItems"
								:id="'dock-' + item.name"
								:key="'dock-' + item.name"
								class="handle custom3-dock-handle"
							>
								<app-dock-item
									:item="item"
									@open="openDockApp(item)"
								/>
							</div>
						</draggable>
					</div>
					<div class="custom3-dock-divider"></div>
					<app-dock-item
						:icon-name="'cog-outline'"
						:item="settingsDockItem"
						@open="openSettingsDock"
					/>
				</div>
			</div>

			<transition name="folder-modal">
			<div v-if="activeFolder" class="folder-modal-wrap">
				<div
					class="folder-modal-backdrop"
					:style="{ pointerEvents: drag ? 'none' : 'auto' }"
					@click="activeFolderId = ''"
				></div>
				<div class="folder-modal">
					<div class="folder-modal-head">
						<div class="folder-modal-title">
							{{ activeFolder.title || $t('Folder') }}
						</div>
						<div class="folder-modal-actions">
							<b-button
								v-if="!isLegacyFolder(activeFolder)"
								class="folder-modal-btn"
								rounded
								size="is-small"
								type="is-dark"
								@click="promptRenameFolder(activeFolderId)"
							>
								{{ $t('Rename') }}
							</b-button>
							<b-button class="folder-modal-close" rounded size="is-small" type="is-dark" @click="activeFolderId = ''">
								{{ $t('Close') }}
							</b-button>
						</div>
					</div>

					<draggable
						v-model="activeFolder.children"
						:draggable="isLegacyFolder(activeFolder) ? '' : draggable"
						:move="handleCustom3Move"
						class="app-list folder-modal-grid contextmenu-canvas"
						tag="div"
						v-bind="custom3DragOptions"
						@start="drag = true"
						@end="onCustom3SortEnd"
					>
						<div
							v-for="item in activeFolder.children"
							:id="'app-' + item.name"
							:key="item.name"
							class="handle"
						>
							<app-card
								:isCasa="!isLegacyFolder(activeFolder)"
								:item="item"
								@configApp="showConfigPanel"
								@importApp="showContainerPanel"
								@updateState="getList"
							></app-card>
						</div>
					</draggable>

					<p v-if="activeFolder.children.length === 0" class="folder-modal-empty">
						{{ $t('Drag apps here to add them to this folder') }}
					</p>
				</div>
			</div>
		</transition>
		</template>

		<draggable
			v-else
			v-model="appList"
			:draggable="draggable"
			class="app-list contextmenu-canvas"
			tag="div"
			v-bind="dragOptions"
			@end="onSortEnd"
			@start="drag = true"
		>
			<!-- App Icon Card Start -->
			<template v-if="!isLoading">
				<!-- Dashboard Widgets -->
				<div
					v-for="widget in dashboardWidgets"
					:key="'widget-' + widget.id"
					class="handle"
				>
					<dashboard-widget-card
						:widget="widget"
						@remove="removeDashboardWidget"
					/>
				</div>

				<!-- App Cards -->
				<div v-for="item in appList" :id="'app-' + item.name" :key="'app-' + item.name" class="handle">
					<app-card
						:item="item"
						@configApp="showConfigPanel"
						@importApp="showContainerPanel"
						@updateState="getList"
					></app-card>
				</div>
			</template>
			<template v-else>
				<div v-for="index in skCount" :id="'app-' + index" :key="'app-' + index" class="handle">
					<app-card-skeleton :index="index"></app-card-skeleton>
				</div>
				</template>
			<!-- App Icon Card End -->
			<!-- <b-loading slot="footer" v-model="isLoading" :is-full-page="false"></b-loading> -->
		</draggable>
		<!-- App List End -->

		<template v-if="oldAppList.length > 0 && showLegacyApps && !showLegacyFolderAsStaticGroup">
			<!-- Title Bar Start -->
			<div class="title-bar is-flex is-align-items-center mt-2rem mb-5">
				<app-section-title-tip
					id="appTitle2"
					class="is-flex-grow-1 has-text-sub-04"
					label="To be rebuilt."
					title="Legacy app (To be rebuilt)."
				>
				</app-section-title-tip>

				<b-button
					v-if="isCustom2Theme"
					class="legacy-toggle"
					size="is-small"
					type="is-text"
					@click="legacyExpanded = !legacyExpanded"
				>
					{{ legacyExpanded ? $t('Collapse') : $t('Expand') }}
				</b-button>
			</div>
			<!-- Title Bar End -->

			<!-- App List Start -->
			<div v-show="!isCustom2Theme || legacyExpanded" class="app-list contextmenu-canvas">
				<!-- Application not imported Start -->
				<div v-for="item in oldAppList" :id="'app-' + item.name" :key="'app-' + item.name" class="handle">
					<app-card
						:isCasa="false"
						:item="item"
						@configApp="showConfigPanel"
						@importApp="showContainerPanel"
						@updateState="getList"
					></app-card>
				</div>
				<!-- Application not imported End -->
			</div>
			<!-- App List End -->
		</template>
	</div>
</template>

<script>
import AppCard from './AppCard.vue'
import AppCardSkeleton from './AppCardSkeleton.vue'
import AppPanel from './AppPanel.vue'
import ExternalLinkPanel from '@/components/Apps/ExternalLinkPanel'
import AppSectionTitleTip from './AppSectionTitleTip.vue'
import AppFolderCard from './AppFolderCard.vue'
import AppDockItem from './AppDockItem.vue'
import ControlCenterPanel from '@/components/settings/ControlCenterPanel.vue'
import draggable from 'vuedraggable'
import xor from 'lodash/xor'
import concat from 'lodash/concat'
import events from '@/events/events'
import last from 'lodash/last'
import business_ShowNewAppTag from '@/mixins/app/Business_ShowNewAppTag'
import business_LinkApp from '@/mixins/app/Business_LinkApp'
import business_OpenThirdApp from '@/mixins/app/Business_OpenThirdApp'
import isEqual from 'lodash/isEqual'
import { ice_i18n } from '@/mixins/base/common-i18n'
import YAML from 'yamljs'
import { nanoid } from 'nanoid'

const SYNCTHING_STORE_ID = 74

// meta_data :: build-in app
const builtInApplications = [
	{
		id: '1',
		name: 'App Store',
		title: {
			en_us: 'App Store'
		},
		icon: require(`@/assets/img/app/appstore.svg`),
		status: 'running',
		app_type: 'system'
	},
	{
		id: '2',
		name: 'Files',
		title: {
			en_us: 'Files'
		},
		icon: require(`@/assets/img/app/files.svg`),
		status: 'running',
		app_type: 'system'
	}
]

const orderConfig = 'app_order'
const custom3LayoutConfig = 'app_layout_custom3'
const custom4LayoutConfig = 'app_layout_custom4'
const custom5LayoutConfig = 'app_layout_custom5'
const staticLegacyFolderId = 'static-legacy-folder'

export default {
	mixins: [business_ShowNewAppTag, business_LinkApp, business_OpenThirdApp],
	inject: ['homeShowFiles', 'homeOpenControlCenter'],
	data () {
		return {
			user_id: localStorage.getItem('user_id'),
			appList: [],
			oldAppList: [],
			appConfig: {},
			drag: false,
			isLoading: false,
			isShowing: false,
			importHelpText: 'Click icon to import.',
			appHelpText: 'Drag icons to sort.',
			draggable: '.handle',
			retryCount: 0,
			appListErrorMessage: '',
			skCount: 0,
			ListRefreshTimer: null,
			legacyExpanded: true,
			layoutItems: [],
			dockItems: [],
			activeFolderId: '',
			pendingCustom3DropAction: null,
			appsPerPage: 28,
			currentAppPage: 0,
			lastPageSwitchTs: 0,
		}
	},
	components: {
		AppCard,
		AppDockItem,
		AppFolderCard,
		draggable,
		AppSectionTitleTip,
		AppCardSkeleton
	},
	provide () {
		return {
			openAppStore: this.showInstall
		}
	},
	computed: {
		dragOptions () {
			return {
				animation: 300,
				group: 'description',
				disabled: false,
				ghostClass: 'ghost'
			}
		},
		custom3DragOptions () {
			return {
				animation: 300,
				group: 'custom3-apps',
				disabled: false,
				ghostClass: 'ghost'
			}
		},
		showDragTip () {
			return this.draggable === '.handle'
		},
		exsitingAppsShow () {
			return this.$store.state.existingAppsSwitch
		},
		showLegacyApps () {
			return this.$store.state.legacyAppsSwitch
		},
		showLegacyFolderAsStaticGroup () {
			return ['custom4', 'custom5'].includes(this.$store.state.themeMode)
		},
		isCustom2Theme () {
			return ['custom2', 'custom3', 'custom4', 'custom5'].includes(this.$store.state.themeMode)
		},
		isCustom3Theme () {
			return ['custom3', 'custom4', 'custom5'].includes(this.$store.state.themeMode)
		},
		isCustom4Theme () {
			return ['custom4', 'custom5'].includes(this.$store.state.themeMode)
		},
		customThemeLayoutConfig () {
			switch (this.$store.state.themeMode) {
				case 'custom4':
					return custom4LayoutConfig
				case 'custom5':
					return custom5LayoutConfig
				default:
					return custom3LayoutConfig
			}
		},
		homeDockItem () {
			return {
				name: 'Home',
				title: 'Home',
			}
		},
		settingsDockItem () {
			return {
				name: 'Settings',
				title: 'Settings',
			}
		},
		activeFolder () {
			return this.layoutItems.find(item => this.isFolderItem(item) && item.id === this.activeFolderId) || null
		},
		legacyFolderItem () {
			if (!this.showLegacyFolderAsStaticGroup || !this.showLegacyApps || this.oldAppList.length === 0) {
				return null
			}
			return {
				type: 'folder',
				id: staticLegacyFolderId,
				title: 'Legacy app (To be rebuilt).',
				children: this.oldAppList,
				isStaticLegacy: true,
			}
		},
		totalLayoutPages () {
			if (!this.isCustom4Theme) {
				return 1
			}
			return Math.max(1, Math.ceil(this.layoutItems.length / this.appsPerPage))
		},
		displayedLayoutItems: {
			get () {
				if (!this.isCustom4Theme) {
					return this.layoutItems
				}
				const start = this.currentAppPage * this.appsPerPage
				return this.layoutItems.slice(start, start + this.appsPerPage)
			},
			set (nextPageList = []) {
				if (!this.isCustom4Theme) {
					this.layoutItems = nextPageList
					return
				}
				const start = this.currentAppPage * this.appsPerPage
				this.layoutItems.splice(start, nextPageList.length, ...nextPageList)
			}
		},
	},
	created () {
		this.getList()
		this.loadDashboardWidgets()
		this.draggable = this.isMobile() ? '' : '.handle'
		this.$EventBus.$on(events.OPEN_APP_STORE_AND_GOTO_SYNCTHING, () => {
			this.showInstall(SYNCTHING_STORE_ID)
		})

		this.$EventBus.$on(events.RELOAD_APP_LIST, () => {
			this.getList()
		})

		this.ListRefreshTimer = setInterval(() => {
			this.getList()
		}, 5000)
	},
	watch: {
		showLegacyApps () {
			this.syncStaticLegacyFolder()
			if (!this.showLegacyApps && this.activeFolderId === staticLegacyFolderId) {
				this.activeFolderId = ''
			}
		},
		isCustom3Theme () {
			this.syncStaticLegacyFolder()
		},
		totalLayoutPages () {
			this.ensureValidPageIndex()
		},
	},
	beforeDestroy () {
		this.$EventBus.$off(events.OPEN_APP_STORE_AND_GOTO_SYNCTHING)
		window.removeEventListener('resize', this.getSkCount)
		window.removeEventListener('keydown', this.onKeydown)
		window.removeEventListener('wheel', this.onWindowWheel, { passive: false })
		clearInterval(this.ListRefreshTimer)
	},
	mounted () {
		window.addEventListener('resize', this.getSkCount)
		window.addEventListener('keydown', this.onKeydown)
		window.addEventListener('wheel', this.onWindowWheel, { passive: false })
		this.getSkCount()
	},
	methods: {
		onKeydown (e) {
			if (e.key === 'Escape' && this.activeFolderId) {
				this.activeFolderId = ''
			}
		},
		ensureValidPageIndex () {
			const maxPage = Math.max(this.totalLayoutPages - 1, 0)
			if (this.currentAppPage > maxPage) {
				this.currentAppPage = maxPage
			}
		},
		switchPage (direction) {
			if (!this.isCustom4Theme || this.totalLayoutPages <= 1) {
				return
			}
			const next = this.currentAppPage + direction
			const maxPage = this.totalLayoutPages - 1
			this.currentAppPage = Math.min(Math.max(next, 0), maxPage)
		},
		goToPage (pageIndex) {
			if (!this.isCustom4Theme || this.totalLayoutPages <= 1) {
				return
			}
			const maxPage = this.totalLayoutPages - 1
			this.currentAppPage = Math.min(Math.max(pageIndex, 0), maxPage)
		},
		onAppListWheel (event) {
			if (!this.isCustom4Theme || this.totalLayoutPages <= 1) {
				return
			}
			event.preventDefault()
			const now = Date.now()
			if (now - this.lastPageSwitchTs < 250) {
				return
			}
			if (event.deltaY > 0) {
				this.switchPage(1)
				this.lastPageSwitchTs = now
			} else if (event.deltaY < 0) {
				this.switchPage(-1)
				this.lastPageSwitchTs = now
			}
		},
		onWindowWheel (event) {
			if (!this.isCustom4Theme || this.totalLayoutPages <= 1 || this.activeFolderId) {
				return
			}
			const homeSection = typeof event.target?.closest === 'function'
				? event.target.closest('.home-section')
				: null
			if (!homeSection) {
				return
			}
			this.onAppListWheel(event)
		},
		isMobile () {
			const userAgent = navigator.userAgent
			const mobileRegex =
				/(phone|pad|pod|iPhone|iPod|ios|iPad|Android|Mobile|BlackBerry|IEMobile|MQQBrowser|JUC|Fennec|wOSBrowser|BrowserNG|WebOS|Symbian|Windows Phone)/i
			const isMobile = mobileRegex.exec(userAgent)
			return isMobile !== null
		},

		getSkCount () {
			const windowWidth = window.innerWidth
			if (windowWidth < 1024) {
				this.skCount = 4
			} else if (windowWidth < 1216) {
				this.skCount = 6
			} else if (windowWidth < 1408) {
				this.skCount = 8
			} else {
				this.skCount = 10
			}
		},

		/**
		 * @description: Fetch the list of installed apps
		 * @return {*} void
		 */
		async getList () {
			try {
				const orgAppList = await this.$openAPI.appGrid.getAppGrid().then(res => res.data.data || [])
				let orgOldAppList = [],
					orgNewAppList = []
				orgAppList.forEach(item => {
					item.hostname = item.hostname || this.$baseIp
					// Container app does not have icon.
					item.icon = item.icon || require(`@/assets/img/app/default.svg`)
					if (item.app_type === 'v1app' || item.app_type === 'container') {
						orgOldAppList.push(item)
					} else {
						orgNewAppList.push(item)
					}
				})
				this.oldAppList = orgOldAppList

				let listLinkApp = await this.getLinkAppList()
				listLinkApp.forEach(item => {
					// linkApp does not have title.
					item.title = {
						en_us: item.name
					}
				})
				// all app list
				let casaAppList = concat(builtInApplications, orgNewAppList, listLinkApp)
				// get app sort info.
				let lateSortList = await this.$api.users
					.getCustomStorage(orderConfig)
					.then(res => res.data.data.data || [])

				// filter anything not in casaAppList.
				const propList = casaAppList.map(obj => obj.name)
				const existingList = lateSortList.filter(item => propList.includes(item))
				const futureList = propList.filter(item => !lateSortList.includes(item))
				const newSortList = existingList.concat(futureList)

				// then sort.
				const sortedAppList = casaAppList.sort((obj1, obj2) => {
					return newSortList.indexOf(obj1.name) - newSortList.indexOf(obj2.name)
				})

				const sortedList = sortedAppList.map(obj => obj.name)
				this.appList = sortedAppList
				if (this.isCustom3Theme) {
					await this.buildCustom3Layout(sortedAppList)
					this.ensureValidPageIndex()
				}
				if (!isEqual(lateSortList, sortedList)) {
					this.saveSortData()
				}

				this.isLoading = false
				this.retryCount = 0
				this.appListErrorMessage = ''
			} catch (error) {
				console.error(error)
				this.isLoading = true
				if (this.retryCount < 5) {
					setTimeout(() => {
						this.retryCount++
						this.getList()
					}, 2000)
				} else {
					this.appListErrorMessage = 'Failed to get app list.'
					this.$buefy.toast.open({
						message: this.$t(`Failed to load apps, please refresh later.`),
						type: 'is-danger'
					})
				}
			}
		},

		/**
		 * @description:
		 * @param {Array} oriList
		 * @param {Array} newList
		 * @return {*}
		 */
		getNewSortList (oriList, newList) {
			let xorList = xor(oriList, newList)
			// xorList.reverse()
			return concat(oriList, xorList)
		},

		/**
		 * @description: Save Sort Table
		 * @param {*}
		 * @return {*}
		 */
		saveSortData () {
			if (this.isCustom3Theme) {
				const data = {
					data: {
						main: this.serializeLayout(this.layoutItems),
						dock: this.serializeDock(this.dockItems),
					}
				}
				this.$api.users.setCustomStorage(this.customThemeLayoutConfig, data)
				return
			}
			let newList = this.appList.map(item => {
				// compose milestone :: name is unique, global index.
				return item.name
			})
			let data = {
				data: newList
			}
			this.$api.users.setCustomStorage(orderConfig, data)
		},
		/**
		 * @description: Handle on Sort End
		 * @param {*}
		 * @return {*}
		 */
		onSortEnd () {
			this.drag = false
			this.saveSortData()
		},
		onCustom3SortEnd (event) {
			this.drag = false
			if (this.pendingCustom3DropAction) {
				const pendingAction = this.pendingCustom3DropAction
				this.pendingCustom3DropAction = null
				if (pendingAction.type === 'into-folder') {
					const draggedItem = this.findAppInLayoutByName(pendingAction.draggedName, this.layoutItems)
					if (draggedItem) {
						this.moveItemToFolder(draggedItem, pendingAction.folderId)
						return
					}
				}
				if (pendingAction.type === 'create-folder') {
					const draggedItem = this.findAppInLayoutByName(pendingAction.draggedName, this.layoutItems)
					const targetItem = this.findAppInLayoutByName(pendingAction.targetName, this.layoutItems)
					if (draggedItem && targetItem) {
						this.createFolderFromItems(draggedItem, targetItem)
						return
					}
				}
			}
			const folderId = event?.originalEvent
				? document.elementFromPoint(event.originalEvent.clientX, event.originalEvent.clientY)
					?.closest('[data-folder-id]')
					?.dataset?.folderId
				: ''
			const draggedAppName = event?.item?.id?.startsWith('app-') ? event.item.id.replace('app-', '') : ''
			if (folderId && draggedAppName) {
				const draggedItem = this.findAppInLayoutByName(draggedAppName, this.layoutItems)
				if (draggedItem) {
					this.moveItemToFolder(draggedItem, folderId)
					return
				}
			}
			this.cleanupCustom3Layout()
			this.saveSortData()
		},
		onDockSortEnd () {
			this.drag = false
			this.cleanupCustom3Layout()
			this.saveSortData()
		},
		isFolderItem (item) {
			return item && item.type === 'folder'
		},
		isStaticLegacyFolder (item) {
			return Boolean(item?.isStaticLegacy)
		},
		isLegacyFolder (item) {
			return this.isStaticLegacyFolder(item)
		},
		handleDockMove (moveEvent) {
			return !this.isFolderItem(moveEvent.draggedContext?.element)
		},
		openHomeDock () {
			this.activeFolderId = ''
			window.scrollTo({
				top: 0,
				behavior: 'smooth',
			})
		},
		openSettingsDock () {
			if (this.homeOpenControlCenter) {
				this.homeOpenControlCenter('settings')
				return
			}
			this.$buefy.modal.open({
				parent: this,
				component: ControlCenterPanel,
				hasModalCard: true,
				customClass: 'custom2-control-center-modal',
				trapFocus: true,
				canCancel: ['escape'],
				scroll: 'keep',
				animation: 'zoom-in',
				props: {
					initSection: 'settings',
				},
			})
		},
		openDockApp (item) {
			if (!item) {
				return
			}
			if (item.app_type === 'system') {
				if (item.name === 'App Store') {
					this.showInstall()
				}
				if (item.name === 'Files' && this.homeShowFiles) {
					this.homeShowFiles()
				}
				return
			}
			if (item.app_type === 'LinkApp') {
				window.open(item.hostname, '_blank')
				this.removeIdFromSessionStorage(item.name)
				return
			}
			if (item.status === 'running') {
				this.openAppToNewWindow(item)
				return
			}
			this.startDockApp(item)
			this.firstOpenThirdApp(item)
		},
		startDockApp (item) {
			this.$openAPI.appManagement.compose.setComposeAppStatus(item.name, 'start').then(() => {
				this.getList()
			}).catch((err) => {
				this.$buefy.dialog.alert({
					title: 'Error',
					message: err.response?.data?.data || err.response?.data?.message || err.message,
					type: 'is-danger',
					ariaRole: 'alertdialog',
					ariaModal: true,
				})
			})
		},
		getCustom3ItemKey (item) {
			return this.isFolderItem(item) ? item.id : item.name
		},
		getCustom3ItemId (item) {
			return this.isFolderItem(item) ? `folder-${item.id}` : `app-${item.name}`
		},
		toggleFolder (folderId) {
			this.activeFolderId = this.activeFolderId === folderId ? '' : folderId
		},
		findFolderById (folderId) {
			return this.layoutItems.find(item => this.isFolderItem(item) && item.id === folderId) || null
		},
		findAppInLayoutByName (name, list = this.layoutItems) {
			for (const item of list) {
				if (this.isFolderItem(item)) {
					const nestedItem = this.findAppInLayoutByName(name, item.children)
					if (nestedItem) {
						return nestedItem
					}
					continue
				}
				if (item.name === name) {
					return item
				}
			}
			return null
		},
		removeItemFromLayout (targetItem, list = this.layoutItems) {
			if (!Array.isArray(list)) {
				return false
			}
			const itemIndex = list.indexOf(targetItem)
			if (itemIndex > -1) {
				list.splice(itemIndex, 1)
				return true
			}
			return list.some((item) => {
				if (!this.isFolderItem(item)) {
					return false
				}
				return this.removeItemFromLayout(targetItem, item.children)
			})
		},
		moveItemToFolder (draggedItem, folderId) {
			if (!draggedItem || this.isFolderItem(draggedItem)) {
				return
			}
			const targetFolder = this.findFolderById(folderId)
			if (!targetFolder || this.isStaticLegacyFolder(targetFolder) || targetFolder.children.includes(draggedItem)) {
				return
			}
			if (!this.removeItemFromLayout(draggedItem)) {
				return
			}
			targetFolder.children.push(draggedItem)
			this.activeFolderId = targetFolder.id
			this.cleanupCustom3Layout()
			this.saveSortData()
		},
		createFolderFromItems (draggedItem, targetItem) {
			if (!draggedItem || !targetItem || draggedItem === targetItem || this.isFolderItem(draggedItem) || this.isFolderItem(targetItem)) {
				return
			}
			this.removeItemFromLayout(draggedItem)
			const targetIndex = this.layoutItems.indexOf(targetItem)
			if (targetIndex < 0) {
				return
			}
			this.layoutItems.splice(targetIndex, 1, {
				type: 'folder',
				id: nanoid(),
				title: 'Folder',
				children: [targetItem, draggedItem],
			})
			this.cleanupCustom3Layout()
			this.saveSortData()
		},
		promptRenameFolder (folderId) {
			const folder = this.findFolderById(folderId)
			if (!folder || this.isStaticLegacyFolder(folder)) {
				return
			}
			this.$buefy.dialog.prompt({
				message: this.$t('Rename folder'),
				inputAttrs: {
					maxlength: 32,
					value: folder.title || 'Folder',
				},
				trapFocus: true,
				confirmText: this.$t('Save'),
				cancelText: this.$t('Cancel'),
				onConfirm: (value) => {
					const newTitle = (value || '').trim() || 'Folder'
					const currentFolder = this.findFolderById(folderId)
					if (currentFolder) {
						currentFolder.title = newTitle
					}
					this.saveSortData()
				},
			})
		},
		deleteFolder (folderId) {
			const folderIndex = this.layoutItems.findIndex(item => this.isFolderItem(item) && item.id === folderId)
			if (folderIndex < 0) {
				return
			}
			const folder = this.layoutItems[folderIndex]
			if (this.isStaticLegacyFolder(folder)) {
				return
			}
			this.layoutItems.splice(folderIndex, 1, ...(folder.children || []))
			if (this.activeFolderId === folderId) {
				this.activeFolderId = ''
			}
			this.cleanupCustom3Layout()
			this.saveSortData()
		},
		addCustom3Folder () {
			if (!this.isCustom3Theme) {
				return
			}
			const folder = {
				type: 'folder',
				id: nanoid(),
				title: 'Folder',
				children: [],
			}
			this.layoutItems.push(folder)
			this.activeFolderId = folder.id
			this.saveSortData()
		},
		async buildCustom3Layout (sortedAppList) {
			let savedConfig = await this.$api.users
				.getCustomStorage(this.customThemeLayoutConfig)
				.then((res) => {
					const layout = res?.data?.data?.data
					if (Array.isArray(layout)) {
						return {
							main: layout,
							dock: [],
						}
					}
					return {
						main: Array.isArray(layout?.main) ? layout.main : [],
						dock: Array.isArray(layout?.dock) ? layout.dock : [],
					}
				})
				.catch(() => ({
					main: [],
					dock: [],
				}))
			if (this.$store.state.themeMode === 'custom5' && savedConfig.main.length === 0 && savedConfig.dock.length === 0) {
				savedConfig = await this.$api.users
					.getCustomStorage(custom4LayoutConfig)
					.then((res) => {
						const layout = res?.data?.data?.data
						if (Array.isArray(layout)) {
							return {
								main: layout,
								dock: [],
							}
						}
						return {
							main: Array.isArray(layout?.main) ? layout.main : [],
							dock: Array.isArray(layout?.dock) ? layout.dock : [],
						}
					})
					.catch(() => ({
						main: [],
						dock: [],
					}))
			}
			if (this.$store.state.themeMode === 'custom4' && savedConfig.main.length === 0 && savedConfig.dock.length === 0) {
				savedConfig = await this.$api.users
					.getCustomStorage(custom3LayoutConfig)
					.then((res) => {
						const layout = res?.data?.data?.data
						if (Array.isArray(layout)) {
							return {
								main: layout,
								dock: [],
							}
						}
						return {
							main: Array.isArray(layout?.main) ? layout.main : [],
							dock: Array.isArray(layout?.dock) ? layout.dock : [],
						}
					})
					.catch(() => ({
						main: [],
						dock: [],
					}))
			}

			const appMap = new Map(sortedAppList.map(app => [app.name, app]))
			const usedNames = new Set()
			const restored = this.restoreLayout(savedConfig.main, appMap, usedNames)
			const restoredDock = this.restoreDock(savedConfig.dock, appMap, usedNames)
			const missingApps = sortedAppList.filter(app => !usedNames.has(app.name))
			this.layoutItems = [...restored, ...missingApps]
			this.dockItems = restoredDock
			this.cleanupCustom3Layout()
			this.syncStaticLegacyFolder()
		},
		restoreLayout (savedLayout, appMap, usedNames) {
			if (!Array.isArray(savedLayout)) {
				return []
			}
			return savedLayout.reduce((acc, entry) => {
				if (typeof entry === 'string') {
					const app = appMap.get(entry)
					if (app && !usedNames.has(entry)) {
						usedNames.add(entry)
						acc.push(app)
					}
					return acc
				}

				if (entry && entry.type === 'folder') {
					const children = this.restoreLayout(entry.children || [], appMap, usedNames)
					acc.push({
						type: 'folder',
						id: entry.id || nanoid(),
						title: entry.title || 'Folder',
						children,
					})
				}
				return acc
			}, [])
		},
		restoreDock (savedDock, appMap, usedNames) {
			if (!Array.isArray(savedDock)) {
				return []
			}
			return savedDock.reduce((acc, entry) => {
				const app = appMap.get(entry)
				if (app && !usedNames.has(entry)) {
					usedNames.add(entry)
					acc.push(app)
				}
				return acc
			}, [])
		},
		serializeLayout (layout) {
			return layout.filter(item => !this.isStaticLegacyFolder(item)).map((item) => {
				if (this.isFolderItem(item)) {
					return {
						type: 'folder',
						id: item.id,
						title: item.title || 'Folder',
						children: this.serializeLayout(item.children || []),
					}
				}
				return item.name
			})
		},
		serializeDock (dockItems) {
			return dockItems.map(item => item.name)
		},
		shouldNestToTarget (moveEvent) {
			const relatedEl = moveEvent.related
			const originalEvent = moveEvent.originalEvent
			if (!relatedEl || !originalEvent) {
				return false
			}
			const rect = relatedEl.getBoundingClientRect()
			const insetX = rect.width * 0.2
			const insetY = rect.height * 0.2
			return originalEvent.clientX > rect.left + insetX
				&& originalEvent.clientX < rect.right - insetX
				&& originalEvent.clientY > rect.top + insetY
				&& originalEvent.clientY < rect.bottom - insetY
		},
		handleCustom3Move (moveEvent) {
			const draggedItem = moveEvent.draggedContext?.element
			const targetItem = moveEvent.relatedContext?.element
			const targetList = moveEvent.relatedContext?.list
			if (!this.isCustom3Theme || this.isStaticLegacyFolder(draggedItem) || this.isFolderItem(draggedItem) || !targetItem || targetList !== this.layoutItems) {
				return true
			}
			if (this.isStaticLegacyFolder(targetItem)) {
				this.pendingCustom3DropAction = null
				return false
			}
			if (this.isFolderItem(targetItem)) {
				this.pendingCustom3DropAction = {
					type: 'into-folder',
					draggedName: draggedItem.name,
					folderId: targetItem.id,
				}
				return false
			}
			if (!this.shouldNestToTarget(moveEvent)) {
				this.pendingCustom3DropAction = null
				return true
			}
			this.pendingCustom3DropAction = {
				type: 'create-folder',
				draggedName: draggedItem.name,
				targetName: targetItem.name,
			}
			return false
		},
		cleanupCustom3Layout () {
			const normalizeList = (list) => {
				for (let index = list.length - 1; index >= 0; index -= 1) {
					const item = list[index]
					if (!this.isFolderItem(item)) {
						continue
					}
					if (this.isStaticLegacyFolder(item)) {
						continue
					}
					normalizeList(item.children)
				}
			}
			normalizeList(this.layoutItems)
			this.layoutItems = this.layoutItems.filter(item => !this.isStaticLegacyFolder(item))
			this.dockItems = this.dockItems.filter(item => item && !this.isFolderItem(item))
			if (this.activeFolder && this.activeFolder.children.length === 0) {
				this.activeFolderId = ''
			}
			this.syncStaticLegacyFolder()
		},
		syncStaticLegacyFolder () {
			this.layoutItems = this.layoutItems.filter(item => !this.isStaticLegacyFolder(item))
			if (!this.showLegacyFolderAsStaticGroup) {
				return
			}
			const legacyFolder = this.legacyFolderItem
			if (legacyFolder) {
				this.layoutItems.push(legacyFolder)
			}
		},

		/**
		 * @description: Show Install Panel Programmatic
		 * @return {*} void
		 */
		async showInstall (storeId = 0, mode = '') {
			if (mode === 'custom') {
				this.$messageBus('apps_custominstall')
			}
			this.isShowing = true

			const networks = await this.$api.container.getNetworks()
			const memory = this.$store.state.hardwareInfo.mem
			const configData = {
				networks: networks.data.data,
				memory: memory
			}
			this.isShowing = false
			this.$buefy.modal.open({
				parent: this,
				component: AppPanel,
				hasModalCard: true,
				customClass: 'app-panel',
				trapFocus: true,
				canCancel: ['escape'],
				scroll: 'keep',
				animation: 'zoom-in',
				events: {
					updateState: () => {
						this.getList()
					}
				},
				props: {
					id: '0',
					state: 'install',
					configData: configData,
					storeId: storeId,
					settingData: mode !== 'custom' ? undefined : {}
				}
			})
		},

		/**
		 * @description: Show Settings Panel Programmatic
		 * @param {Object} {id:String,status:String }
		 * @param {Boolean} isCasa
		 * @return {*}
		 */
		async showConfigPanel (item, isCasa) {
			let name = item.name
			this.$messageBus('appsexsiting_open', name)
			try {
				if (item?.app_type === 'LinkApp') {
					await this.showExternalLinkPanel(item)
					return
				}
				const networks = await this.$api.container.getNetworks()
				const memory = this.$store.state.hardwareInfo.mem
				const configData = {
					networks: networks.data.data,
					memory: memory
				}
				const ret = await this.$openAPI.appManagement.compose.myComposeApp(name, {
					headers: {
						'content-type': 'application/yaml',
						accept: 'application/yaml'
					}
				})
				this.$buefy.modal.open({
					parent: this,
					component: AppPanel,
					hasModalCard: true,
					customClass: '',
					trapFocus: true,
					canCancel: [''],
					scroll: 'keep',
					animation: 'zoom-in',
					events: {
						updateState: () => {
							this.getList()
						}
					},
					props: {
						id: name,
						state: 'update',
						isCasa: isCasa,
						// 区分 terminal
						runningStatus: item.status,
						configData: configData,
						// settingData: ret.data,
						settingComposeData: ret.data
					}
				})
			} catch (e) {
				console.error(e)
			}
		},

		async showContainerPanel (item) {
			this.$messageBus('appsexsiting_open', item.name)
			let id = item.name
			const networks = await this.$api.container.getNetworks()
			const memory = this.$store.state.hardwareInfo.mem
			const configData = {
				networks: networks.data.data,
				memory: memory
			}
			const ret = await this.$api.container.getInfo(id)
			this.$buefy.modal.open({
				parent: this,
				component: AppPanel,
				hasModalCard: true,
				customClass: '',
				trapFocus: true,
				canCancel: [''],
				scroll: 'keep',
				animation: 'zoom-in',
				events: {
					updateState: () => {
						this.getList()
					}
				},
				props: {
					id: id,
					state: 'update',
					isCasa: false,
					runningStatus: item.status,
					configData: configData,
					settingData: ret.data.data
				}
			})
		},

		async showExternalLinkPanel (item = {}) {
			this.$buefy.modal.open({
				parent: this,
				component: ExternalLinkPanel,
				hasModalCard: true,
				customClass: '',
				trapFocus: true,
				canCancel: [''],
				scroll: 'keep',
				animation: 'zoom-in',
				events: {
					updateState: () => {
						this.$messageBus('apps_external')
						this.getList().then(() => {
							this.scrollToNewApp()
						})
					}
				},
				props: {
					linkName: item.name,
					linkHost: item.hostname,
					linkIcon: item.icon
				}
			})
		},

		async loadDashboardWidgets () {
			try {
				const res = await this.$api.users.getCustomStorage('dashboard_widgets')
				this.dashboardWidgets = res.data.data || []
			} catch (err) {
				this.dashboardWidgets = []
			}
		},

		async removeDashboardWidget (widgetId) {
			this.dashboardWidgets = this.dashboardWidgets.filter(w => w.id !== widgetId)
			await this.$api.users.setCustomStorage('dashboard_widgets', this.dashboardWidgets)
			this.$buefy.toast.open({
				message: this.$t('Widget removed'),
				type: 'is-success'
			})
		},

		showWidgetStore () {
			this.$buefy.modal.open({
				parent: this,
				component: WidgetStorePanel,
				hasModalCard: true,
				customClass: 'widget-store-panel',
				trapFocus: true,
				canCancel: ['escape'],
				animation: 'zoom-in',
				events: {
					installed: () => {
						this.loadDashboardWidgets()
					}
				}
			})
		},

		scrollToNewApp () {
			// business :: scroll to last position
			let name = last(this.newAppIds)
			if (this.isCustom4Theme) {
				const itemIndex = this.layoutItems.findIndex(item => !this.isFolderItem(item) && item.name === name)
				if (itemIndex > -1) {
					this.currentAppPage = Math.floor(itemIndex / this.appsPerPage)
				}
			}
			let showEl = document.getElementById('app-' + name)
			this.$nextTick(() => {
				showEl = document.getElementById('app-' + name)
				showEl?.scrollIntoView({ behavior: 'smooth', block: 'end' })
			})
		},

		messageBusToast (message, type) {
			let duration = 5000
			this.$buefy.toast.open({
				message: message,
				duration,
				type
			})
		}
	},
	sockets: {
		'app:install-end' () {
			this.getList().then(() => {
				this.scrollToNewApp()
			})
		},
		'app:install-error' () {
			this.getList().then(() => {
				this.scrollToNewApp()
			})
		},
		'app:uninstall-end' () {
			this.getList()
		},
		'app:apply-changes-error' (res) {
			// toast info
			this.messageBusToast(res.Properties.message, 'is-danger')
		},
		'app:apply-changes-end' (res) {
			let languages = JSON.parse(res.Properties['app:title'])
			const title = ice_i18n(languages)
			// toast info
			this.messageBusToast(title + ' is OK', 'is-success')

			// business :: Tagging of new app / scrollIntoView
			this.addIdToSessionStorage(res.Properties['app:name'])

			this.getList().then(() => {
				this.scrollToNewApp()
			})
		},
		/**
		 * @description: Update App Version
		 * @param {Object} data
		 * @return {void}
		 */
		'app:update-end' (data) {
			if (data.Properties['docker:image:updated'] === 'true') {
				// business :: Tagging of new app / scrollIntoView
				this.addIdToSessionStorage(data.Properties['app:name'])

				this.$buefy.toast.open({
					message: this.$t(`{name} has been updated to the latest version!`, {
						name: data.Properties.name
					}),
					type: 'is-success'
				})
				this.getList().then(() => {
					this.scrollToNewApp()
				})
			}
		},
		'app:update-error' (data) {
			if (data.Properties.cid === this.item.id) {
				this.isUpdating = false
				this.$buefy.toast.open({
					message: this.$t(data.Properties['error']),
					type: 'is-danger'
				})
			}
		}
	}
}
</script>

<style lang="scss">
.legacy-toggle.button.is-text {
	min-width: 5.5rem;
	padding-right: 0;
	color: rgba(255, 255, 255, 0.72);

	&:hover,
	&:focus {
		color: rgba(255, 255, 255, 0.92);
		background: transparent !important;
	}
}

body.theme-custom2,
body.theme-custom3,
body.theme-custom4,
body.theme-custom5 {
	.home-section .title-bar {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: center;
		gap: 0.75rem;
		width: 100%;
		min-width: 0;
	}

	.home-section .title-bar .is-flex-grow-1,
	.home-section .title-bar .home-app-tip {
		min-width: 0;
	}

	.home-section .title-bar .legacy-toggle {
		margin-left: 0;
		flex-shrink: 0;
	}

	.home-section .app-list {
		grid-template-columns: repeat(7, minmax(0, 1fr));
	}

	@media screen and (max-width: 1407px) {
		.home-section .app-list {
			grid-template-columns: repeat(6, minmax(0, 1fr));
		}
	}

	@media screen and (max-width: 1215px) {
		.home-section .app-list {
			grid-template-columns: repeat(5, minmax(0, 1fr));
		}
	}

	@media screen and (max-width: 1023px) {
		.home-section .app-list {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}

	@media screen and (max-width: 768px) {
		.home-section .title-bar {
			grid-template-columns: 1fr;
		}

		.home-section .app-list {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
}
</style>

<style lang="scss" scoped>
.app-pages {
	position: relative;
	overflow: hidden;
}

.app-page-dots {
	position: fixed;
	left: 50%;
	bottom: 7rem;
	z-index: 14;
	transform: translateX(-50%);
	display: flex;
	justify-content: center;
	gap: 0.5rem;
}

.app-page-dot {
	width: 0.55rem;
	height: 0.55rem;
	border: 0;
	padding: 0;
	border-radius: 999px;
	cursor: pointer;
	background: rgba(255, 255, 255, 0.28);
	transition: transform 0.18s ease, background-color 0.18s ease, opacity 0.18s ease;
}

.app-page-dot:hover,
.app-page-dot:focus-visible {
	background: rgba(255, 255, 255, 0.52);
}

.app-page-dot.active {
	background: rgba(255, 255, 255, 0.92);
	transform: scale(1.12);
}

.app-list {
	position: relative;
	display: grid;
	gap: 1rem;

	@include touch {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}

	@include desktop {
		grid-template-columns: repeat(4, minmax(0, 1fr));
	}

	@include fullhd {
		grid-template-columns: repeat(5, minmax(0, 1fr));
	}
}

.folder-modal-wrap {
	position: fixed;
	inset: 0;
	z-index: 38;
	display: flex;
	align-items: center;
	justify-content: center;
	pointer-events: none;
}

.folder-modal-backdrop {
	position: absolute;
	inset: 0;
	background: rgba(0, 0, 0, 0.32);
	backdrop-filter: blur(2px);
	-webkit-backdrop-filter: blur(2px);
	cursor: pointer;
}

.folder-modal {
	position: relative;
	z-index: 1;
	pointer-events: all;
	background: rgba(8, 12, 22, 0.9);
	border: 1px solid rgba(255, 255, 255, 0.1);
	border-radius: 1.5rem;
	padding: 1.5rem;
	width: min(90vw, 36rem);
	max-height: 72vh;
	overflow-y: auto;
	backdrop-filter: blur(24px);
	-webkit-backdrop-filter: blur(24px);
	box-shadow: 0 24px 60px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.06);
}

.folder-modal-head {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 1rem;
	margin-bottom: 1.25rem;
}

.folder-modal-title {
	font-size: 1rem;
	font-weight: 600;
	color: rgba(255, 255, 255, 0.94);
}

.folder-modal-actions {
	display: flex;
	gap: 0.5rem;
	flex-shrink: 0;
}

.folder-modal-btn.button,
.folder-modal-close.button {
	background: rgba(255, 255, 255, 0.08);
	border-color: rgba(255, 255, 255, 0.08);
	color: rgba(255, 255, 255, 0.84);
}

.folder-modal-grid {
	grid-template-columns: repeat(3, minmax(0, 1fr));
	margin-bottom: 0;
}

.folder-modal-empty {
	text-align: center;
	color: rgba(255, 255, 255, 0.36);
	font-size: 0.875rem;
	padding: 2rem 0 0.5rem;
}

.custom3-dock-wrap {
	position: fixed;
	left: 50%;
	bottom: 0.5rem;
	z-index: 12;
	display: flex;
	justify-content: center;
	margin: 0;
	pointer-events: none;
	transform: translateX(-50%);
}

.custom3-dock-shell {
	display: inline-flex;
	align-items: center;
	gap: 0.6rem;
	padding: 0.52rem 0.68rem;
	border-radius: 1.05rem;
	background: linear-gradient(180deg, rgba(10, 16, 30, 0.9), rgba(5, 8, 16, 0.76));
	border: 1px solid rgba(255, 255, 255, 0.12);
	box-shadow: 0 22px 50px rgba(0, 0, 0, 0.34), inset 0 1px 0 rgba(255, 255, 255, 0.1);
	backdrop-filter: blur(24px);
	-webkit-backdrop-filter: blur(24px);
	pointer-events: all;
}

.custom3-dock-divider {
	width: 1px;
	height: 1.8rem;
	background: linear-gradient(180deg, rgba(255, 255, 255, 0.02), rgba(255, 255, 255, 0.24), rgba(255, 255, 255, 0.02));
}

.custom3-dock-content {
	position: relative;
	display: flex;
	align-items: center;
	min-width: 2.8rem;
	min-height: 3.25rem;
}

.custom3-dock-list {
	display: flex;
	align-items: center;
	min-height: 3.25rem;
}

.custom3-dock-handle {
	flex: 0 0 auto;
}

.folder-modal-enter-active,
.folder-modal-leave-active {
	transition: opacity 0.2s ease;

	.folder-modal {
		transition: transform 0.2s ease, opacity 0.2s ease;
	}
}

.folder-modal-enter,
.folder-modal-leave-to {
	opacity: 0;

	.folder-modal {
		transform: scale(0.92);
		opacity: 0;
	}
}

@media screen and (max-width: 768px) {
	.app-page-dots {
		bottom: 5.35rem;
	}

	.folder-modal {
		padding: 1rem;
		border-radius: 1.25rem;
	}

	.folder-modal-head {
		align-items: stretch;
		flex-direction: column;
	}

	.folder-modal-close.button {
		width: 100%;
	}

	.folder-modal-grid {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}

	.custom3-dock-wrap {
		bottom: 0.75rem;
	}

	.custom3-dock-shell {
		width: min(100%, 100vw - 1.5rem);
		padding: 0.48rem 0.6rem;
		gap: 0.5rem;
		justify-content: center;
	}
}
</style>
