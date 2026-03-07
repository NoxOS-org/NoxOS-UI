
<template>
	<div class="modal-card" :class="{ 'custom2-terminal-panel': isCustom2Theme, 'embedded-panel-mode': embedded }">
		<template v-if="isCustom2Theme">
			<b-icon
				v-if="!embedded"
				class="terminal-panel-close"
				icon="close-outline"
				pack="casa"
				@click.native="$emit('close');"
			/>

			<section class="modal-card-body terminal-panel-body">
				<div class="terminal-panel-shell">
					<div class="terminal-tabs-bar">
						<div class="terminal-tabs">
							<button
								class="terminal-tab"
								:class="{ active: showTabName === 'terminal' }"
								@click="onInput('terminal')"
							>
								{{ $t('Terminal') }}
							</button>
							<button
								class="terminal-tab"
								:class="{ active: showTabName === 'logs' }"
								@click="onInput('logs')"
							>
								{{ $t('Logs') }}
							</button>
						</div>

						<b-tooltip v-if="showTabName === 'logs'" label="Download logs" position="is-bottom" size="is-small" type="is-black">
							<button class="download-log-button" @click="downloadSystemLog">
								<b-icon icon="downloads-outline" pack="casa" size="is-18" />
								<span>{{ $t('Download logs') }}</span>
							</button>
						</b-tooltip>
					</div>

					<div class="terminal-tab-panels">
						<div v-show="showTabName === 'terminal'" class="terminal-tab-panel">
							<terminal-card ref="terminal" :initWsUrl="wsUrl"></terminal-card>
						</div>
						<div v-show="showTabName === 'logs'" class="terminal-tab-panel">
							<logs-card ref="logs" :data="logData"></logs-card>
						</div>
					</div>
				</div>
			</section>
		</template>

		<template v-else>
			<header class="modal-card-head">
				<div class="is-flex-grow-1">
					<h3 class="title is-header">CasaOS</h3>
				</div>
				<b-tooltip label="Download logs" position="is-bottom" size="is-small" type="is-black">
					<b-icon v-show="showTabName === 'logs'" class="close-button" icon="downloads-outline" pack="casa"
						@click.native="downloadSystemLog" />
				</b-tooltip>
				<b-icon v-if="!embedded" class="close-button ml-2" icon="close-outline" pack="casa" @click.native="$emit('close');" />
			</header>

			<section class="modal-card-body" style="overflow:hidden">
				<div class="is-flex-grow-1">
					<b-tabs :animated="false" @input="onInput">
						<b-tab-item :label="$t('Terminal')" value="terminal">
							<terminal-card ref="terminal" :initWsUrl="wsUrl"></terminal-card>
						</b-tab-item>
						<b-tab-item :label="$t('Logs')" value="logs">
							<logs-card ref="logs" :data="logData"></logs-card>
						</b-tab-item>
					</b-tabs>
				</div>
			</section>
		</template>

		<b-loading v-model="isLoading" :is-full-page="false"></b-loading>
	</div>
</template>

<script>
import TerminalCard from './TerminalCard.vue';
import LogsCard from './LogsCard.vue';
import qs from "qs";

export default {
	name: 'terminal-panel',
	props: {
		embedded: {
			type: Boolean,
			default: false
		}
	},
	components: {
		TerminalCard,
		LogsCard
	},
	computed: {
		isCustom2Theme() {
			return ['custom2', 'custom3', 'custom4', 'custom5'].includes(this.$store.state.themeMode)
		}
	},
	data() {
		return {
			isLoading: false,
			wsUrl: ``,
			logData: "",
			timer: '',
			showTabName: "terminal"
		}
	},
	mounted() {
		this.getLogs();
		this.timer = setInterval(() => {
			this.getLogs();
		}, 1000 * 5);
	},
	methods: {
		getLogs() {
			this.$api.sys.getLogs().then(res => {
				let data = res.data.data
				let replaceData = data.replace(/\n(.{8})/gu, '\n');
				this.logData = replaceData.substring(8, replaceData.length - 1);
			})
		},
		onInput(e) {
			if (e == "terminal") {
				this.showTabName = "terminal"
				this.$refs.terminal.active(true)
				this.$refs.logs.active(false)
				this.$messageBus('terminallogs_terminal')
			} else {
				this.showTabName = "logs"
				this.$refs.terminal.active(false)
				this.$refs.logs.active(true)
				this.$messageBus('terminallogs_logs')
			}
		},
		downloadSystemLog() {
			let parameters = {
				token: this.$store.state.access_token
			}
			window.open(`/v2/casaos/health/logs?${qs.stringify(parameters)}`, '_self');
		},
	},
	destroyed() {
		clearInterval(this.timer);
	}
}
</script>

<style lang="scss" scoped>
.cursor-pointer {
	cursor: pointer;
}

.terminal-panel-close {
	position: absolute;
	top: 1rem;
	right: 1rem;
	z-index: 20;
	cursor: pointer;
}

.terminal-panel-body {
	padding: 1rem 1.25rem 1.25rem;
	overflow: hidden !important;
	flex: 1;
	display: flex;
	min-height: 0;
}

.terminal-panel-shell {
	display: flex;
	flex-direction: column;
	width: 100%;
	height: 100%;
	min-height: 0;
}

.terminal-tabs-bar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 1rem;
	padding-bottom: 0.9rem;
	border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.terminal-tabs {
	display: flex;
	align-items: center;
	gap: 0.4rem;
}

.terminal-tab {
	height: 2.4rem;
	padding: 0 0.95rem;
	border: 1px solid transparent;
	border-radius: 999px;
	background: transparent;
	color: rgba(255, 255, 255, 0.68);
	cursor: pointer;
	transition: all 0.2s ease;

	&.active {
		background: rgba(255, 255, 255, 0.08);
		border-color: rgba(255, 255, 255, 0.08);
		color: #fff;
	}
}

.download-log-button {
	display: inline-flex;
	align-items: center;
	gap: 0.45rem;
	height: 2.2rem;
	padding: 0 0.85rem;
	border: 1px solid rgba(255, 255, 255, 0.08);
	border-radius: 999px;
	background: rgba(255, 255, 255, 0.06);
	color: rgba(255, 255, 255, 0.88);
	cursor: pointer;
}

.terminal-tab-panels {
	flex: 1;
	min-height: 0;
	padding-top: 1rem;
	overflow: hidden;
}

.terminal-tab-panel {
	display: flex;
	height: 100%;
	min-height: 0;
}

.custom2-terminal-panel {
	width: 100%;
	height: 100%;
	background:
		radial-gradient(circle at top left, rgba(28, 89, 146, 0.14), transparent 34%),
		linear-gradient(180deg, rgba(8, 11, 15, 0.98), rgba(8, 11, 15, 0.94));
	border: 1px solid rgba(255, 255, 255, 0.08);
	border-radius: 24px;
	box-shadow: 0 28px 80px rgba(0, 0, 0, 0.46);
	display: flex;
	flex-direction: column;
	min-height: 0;

	::v-deep .modal-card-head,
	::v-deep .modal-card-body {
		background: transparent;
		border-color: rgba(255, 255, 255, 0.06);
	}

	&.embedded-panel-mode {
		height: 100%;
	}

	::v-deep .title,
	::v-deep .icon {
		color: rgba(255, 255, 255, 0.86);
	}
}
</style>
