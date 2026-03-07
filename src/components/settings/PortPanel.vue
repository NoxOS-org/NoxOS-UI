<template>
	<div class="modal-card" :class="{ 'custom2-dialog-panel': isCustom2Theme }">
		<!-- Modal-Card Header Start -->
		<header class="modal-card-head">
			<div class="is-flex-grow-1">
				<h3 class="title is-header">{{ $t('Edit Web UI port') }}</h3>
			</div>
			<b-icon class="close-button" icon="close-outline" pack="casa" @click.native="$emit('close');" />
		</header>
		<!-- Modal-Card Header End -->
		<!-- Modal-Card Body Start -->
		<section class="modal-card-body ">
			<b-field :message="errors" :type="errorType" class="has-text-light mb-0" expanded>
				<b-input ref="finput" v-model="port" type="number" v-on:keyup.enter.native="savePort" @input="checkPort"></b-input>
			</b-field>
		</section>
		<!-- Modal-Card Body End -->
		<!-- Modal-Card Footer Start-->
		<footer class="modal-card-foot is-flex is-align-items-center">
			<div class="is-flex-grow-1"></div>
			<div>
				<b-button :label="$t('Cancel')" rounded @click="$emit('close')" />
				<b-button :label="$t('Submit')" expaned rounded type="is-primary" @click="savePort" />
			</div>
		</footer>
		<!-- Modal-Card Footer End -->
		<b-loading v-model="isLoading" :is-full-page="false"></b-loading>
	</div>
</template>

<script>

export default {
	name: "port-panel",
	computed: {
		isCustom2Theme() {
			return ['custom2', 'custom3', 'custom4', 'custom5'].includes(this.$store.state.themeMode)
		}
	},
	data() {
		return {
			timer: 0,
			isLoading: false,
			confirmation: "",
			message: "",
			notificationShow: false,
			port: this.initPort,
			errorType: "is-success",
			errors: ""
		}
	},
	props: {
		initPort: {
			type: String,
			default: "0"
		},
	},

	mounted() {
		this.$nextTick(() => {
			this.$refs.finput.getElement().select();
		})
	},

	methods: {
		checkPort() { 
			if(this.port < 80 || this.port > 65535) {
				this.errorType = "is-danger"
				this.errors = this.$t('Port range is 80-65535')
				return false;
			}
			this.errorType = "is-success";
			this.errors = "";
			return true;
		},
		savePort() {
			this.isLoading = true;
			if (!this.checkPort()) {
				this.isLoading = false;
				return
			}
			this.$messageBus('dashboardsetting_webuiport', this.port.toString())
			this.$api.sys.editServerPort({ port: this.port }).then(res => {

				if (res.data.success == 200) {
					this.errorType = "is-success";
					this.errors = "";
					// this.$api.sys.stopCasaOS();
					this.checkUpdate();
				} else {
					this.isLoading = false;
					this.errorType = "is-danger"
					this.errors = res.data.message
				}
			}).catch(err => {
				this.isLoading = false;
				this.errorType = "is-danger"
				this.errors = err.response.data.message
			})
		},
		checkUpdate() {

			this.timer = setInterval(() => {
				const checkUrl = `${this.$protocol}//${this.$baseIp}:${this.port}`
				this.$api.sys.checkUiPort(checkUrl + '/v1/gateway/port').then(res => {
					if (res.data.success == 200) {
						clearInterval(this.timer);
						const url = `${this.$protocol}//${this.$baseIp}:${res.data.data}`
						window.open(url, '_self');
					}
				})
			}, 1000)
		},
	},
	destroyed() {
		clearInterval(this.timer);
	},
}
</script>

<style lang="scss" scoped>
.custom2-dialog-panel {
	background:
		radial-gradient(circle at top left, rgba(28, 89, 146, 0.14), transparent 36%),
		linear-gradient(180deg, rgba(8, 11, 15, 0.98), rgba(8, 11, 15, 0.94));
	border: 1px solid rgba(255, 255, 255, 0.08);
	border-radius: 24px;
	color: rgba(255, 255, 255, 0.88);

	::v-deep .modal-card-head,
	::v-deep .modal-card-body,
	::v-deep .modal-card-foot {
		background: transparent;
		border-color: rgba(255, 255, 255, 0.06);
	}

	::v-deep .title,
	::v-deep .icon {
		color: rgba(255, 255, 255, 0.9);
	}

	::v-deep .input {
		background: rgba(255, 255, 255, 0.04);
		border-color: rgba(255, 255, 255, 0.08);
		color: rgba(255, 255, 255, 0.94);
	}

	::v-deep .button {
		border-radius: 999px;
	}

	::v-deep .button.is-primary {
		background: rgba(255, 255, 255, 0.1);
		border-color: rgba(255, 255, 255, 0.1);
		color: rgba(255, 255, 255, 0.94);
	}
}
</style>
