<template>
	<div id="login-page" :class="{ 'page-visible': fadeIn }">
		<!-- Background -->
		<div class="bg-layer" :style="bgLayerStyle"></div>
		<div class="gradient-overlay"></div>

		<!-- LOCK SCREEN -->
		<div v-if="screen === 'lock'" class="screen lock-screen anim-fade-slide" @click="goToLogin">
			<div class="lock-clock">
				<span class="lock-time">{{ timeH }}:{{ timeM }}</span><span class="lock-ampm">{{ ampm }}</span>
			</div>
			<div class="lock-date">{{ dateDisplay }}</div>
			<div class="lock-hint">
				<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
					<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
				</svg>
				<span>Click anywhere to unlock</span>
			</div>
		</div>

		<!-- LOGIN SCREEN -->
		<div v-if="screen === 'login'" class="screen login-screen anim-fade-slide">
			<!-- Mini clock -->
			<div class="mini-clock">
				<div class="mini-time">{{ timeH }}:{{ timeM }}<span class="mini-ampm">{{ ampm }}</span></div>
				<div class="mini-date">{{ dateDisplay }}</div>
			</div>

			<!-- Form area -->
			<div class="login-form-area" :class="{ shake: shakeForm }">
				<!-- Avatar -->
				<div class="avatar-ring">
					<img
						:src="avatarSrc"
						@error="avatarSrc = require('@/assets/img/account/default-avatar.svg')"
						class="avatar-img"
						alt="User avatar"
					/>
				</div>

				<!-- Greeting -->
				<div class="greeting-area">
					<div class="greeting-line1">{{ greetingText }}{{ username ? ',' : '' }}</div>
					<div class="greeting-line2">{{ username || '&nbsp;' }}<span v-if="!username">&nbsp;</span></div>
				</div>

				<!-- Username input -->
				<div class="input-wrap">
					<input
						ref="usernameInput"
						v-model="username"
						type="text"
						class="ls-input"
						placeholder="Username"
						autocomplete="username"
						@keyup.enter="$refs.passwordInput.focus()"
						:style="usernameInputStyle"
						@focus="focusedField = 'username'"
						@blur="focusedField = null"
					/>
				</div>

				<!-- Password input -->
				<div class="input-wrap">
					<input
						ref="passwordInput"
						v-model="password"
						:type="showPassword ? 'text' : 'password'"
						class="ls-input ls-input--password"
						placeholder="Password"
						autocomplete="current-password"
						@keyup.enter="attemptLogin"
						:style="passwordInputStyle"
						@focus="focusedField = 'password'"
						@blur="focusedField = null"
					/>
					<button class="eye-toggle" @click.stop="showPassword = !showPassword" tabindex="-1" type="button">
						<!-- Eye open -->
						<svg v-if="!showPassword" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
							<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
						</svg>
						<!-- Eye off -->
						<svg v-else xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2">
							<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
							<line x1="1" y1="1" x2="23" y2="23"/>
						</svg>
					</button>
				</div>

				<!-- Error message — always reserves height -->
				<div class="error-msg" :style="{ opacity: error ? 1 : 0 }">
					Incorrect password. Try again.
				</div>

				<!-- Login circle button -->
				<button class="login-circle-btn" @click="attemptLogin" type="button">
					<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
						<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
					</svg>
				</button>

				<!-- Back link -->
				<button class="back-link" @click="screen = 'lock'" type="button">
					← Back to lock screen
				</button>
			</div>
		</div>

		<!-- SUCCESS SCREEN -->
		<div v-if="screen === 'success'" class="screen success-screen anim-fade-slide">
			<div class="success-circle">
				<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
					<polyline points="20 6 9 17 4 12"/>
				</svg>
			</div>
			<div class="welcome-text">Welcome, {{ username }}</div>
			<div class="signing-in-text">Signing you in…</div>
			<button class="lock-reset-btn" @click="resetToLock" type="button">Lock screen</button>
		</div>

		<!-- Status bar — lock + login only -->
		<div v-if="screen !== 'success'" class="status-bar" :class="{ 'bar-visible': fadeIn }">
			<div class="bar-left">
				<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
					<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
				</svg>
				<span>Locked</span>
			</div>
			<div class="bar-right">
				<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
					<circle cx="12" cy="12" r="5"/>
					<line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>
					<line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
					<line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>
					<line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
				</svg>
			</div>
		</div>
	</div>
</template>

<script>
export default {
	name: 'login-page',
	data() {
		return {
			screen: 'lock',
			username: '',
			password: '',
			showPassword: false,
			error: false,
			shakeForm: false,
			fadeIn: false,
			focusedField: null,
			now: new Date(),
			avatarSrc: '/v1/users/image?path=/var/lib/casaos/1/avatar.png',
			clockInterval: null,
		}
	},
	computed: {
		timeH() {
			return this.now.getHours() % 12 || 12
		},
		timeM() {
			return String(this.now.getMinutes()).padStart(2, '0')
		},
		ampm() {
			return this.now.getHours() < 12 ? 'AM' : 'PM'
		},
		dateDisplay() {
			return this.now
				.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })
				.toUpperCase()
		},
		greetingText() {
			const h = this.now.getHours()
			if (h < 5)  return 'Good night'
			if (h < 12) return 'Good morning'
			if (h < 17) return 'Good afternoon'
			if (h < 21) return 'Good evening'
			return 'Good night'
		},
		bgLayerStyle() {
			const stored = localStorage.getItem('wallpaper')
			let imageUrl
			if (stored) {
				imageUrl = stored
					.replace('SERVER_URL', `${window.location.protocol}//${window.location.host}`)
					.replace('/ui', '')
					.replace('/user/', '/users/')
			} else {
				// Same default as the dashboard
				imageUrl = this.$store.state.wallpaperObject.path
			}
			const isLogin = this.screen === 'login'
			return {
				backgroundImage: `url(${imageUrl})`,
				filter: isLogin ? 'blur(16px) brightness(0.72)' : 'blur(4px) brightness(0.85)',
				transition: 'filter 0.8s ease',
			}
		},
		usernameInputStyle() {
			if (this.focusedField === 'username') {
				return { background: 'rgba(255,255,255,0.14)', borderColor: 'rgba(255,255,255,0.38)' }
			}
			return {}
		},
		passwordInputStyle() {
			if (this.error) {
				return {
					background: 'rgba(220,53,69,0.15)',
					borderColor: 'rgba(220,53,69,0.75)',
					boxShadow: '0 0 0 3px rgba(220,53,69,0.18)',
				}
			}
			if (this.focusedField === 'password') {
				return { background: 'rgba(255,255,255,0.14)', borderColor: 'rgba(255,255,255,0.38)' }
			}
			return {}
		},
	},
	watch: {
		password() {
			if (this.error) this.error = false
		},
	},
	mounted() {
		const userString = localStorage.getItem('user')
		if (userString) {
			this.username = JSON.parse(userString).username || ''
		}
		document.querySelector('.modal.is-active')?.remove()
		setTimeout(() => { this.fadeIn = true }, 100)
		this.clockInterval = setInterval(() => { this.now = new Date() }, 1000)
	},
	beforeDestroy() {
		clearInterval(this.clockInterval)
	},
	methods: {
		goToLogin() {
			this.screen = 'login'
			this.$nextTick(() => {
				this.$refs.usernameInput?.focus()
			})
		},
		attemptLogin() {
			if (!this.password) {
				this.error = true
				this.triggerShake()
				return
			}
			this.doLogin()
		},
		async doLogin() {
			try {
				const userRes = await this.$api.users.login(this.username, this.password)
				localStorage.setItem('access_token', userRes.data.data.token.access_token)
				localStorage.setItem('refresh_token', userRes.data.data.token.refresh_token)
				localStorage.setItem('expires_at', userRes.data.data.token.expires_at)
				localStorage.setItem('user', JSON.stringify(userRes.data.data.user))
				this.$store.commit('SET_USER', userRes.data.data.user)
				this.$store.commit('SET_ACCESS_TOKEN', userRes.data.data.token.access_token)
				this.$store.commit('SET_REFRESH_TOKEN', userRes.data.data.token.refresh_token)
				const versionRes = await this.$api.sys.getVersion()
				if (versionRes.data.success === 200) {
					localStorage.setItem('version', versionRes.data.data.current_version)
				}
				this.screen = 'success'
				setTimeout(() => { this.$router.push('/') }, 2000)
			} catch {
				this.error = true
				this.triggerShake()
				this.password = ''
			}
		},
		triggerShake() {
			this.shakeForm = true
			setTimeout(() => { this.shakeForm = false }, 600)
		},
		resetToLock() {
			this.screen = 'lock'
			this.password = ''
			this.error = false
		},
	},
}
</script>

<style lang="scss" scoped>
/* ── Page ─────────────────────────────────────────── */
#login-page {
	height: 100vh;
	width: 100vw;
	overflow: hidden;
	position: relative;
	opacity: 0;
	transition: opacity 0.6s ease;

	&.page-visible { opacity: 1; }
}

/* ── Background ───────────────────────────────────── */
.bg-layer {
	position: absolute;
	inset: 0;
	background: #111 center center / cover no-repeat;
	z-index: 0;
}

.gradient-overlay {
	position: absolute;
	inset: 0;
	background: linear-gradient(to bottom, transparent 0%, rgba(0, 0, 0, 0.35) 100%);
	z-index: 1;
	pointer-events: none;
}

/* ── Shared screen ────────────────────────────────── */
.screen {
	position: absolute;
	inset: 0;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	z-index: 10;
}

/* ── Animations ───────────────────────────────────── */
.anim-fade-slide {
	animation: fadeSlideUp 0.5s ease both;
}

@keyframes fadeSlideUp {
	from { opacity: 0; transform: translateY(20px); }
	to   { opacity: 1; transform: translateY(0); }
}

@keyframes shake {
	0%   { transform: translateX(0); }
	15%  { transform: translateX(-8px); }
	30%  { transform: translateX(8px); }
	45%  { transform: translateX(-6px); }
	60%  { transform: translateX(6px); }
	75%  { transform: translateX(-4px); }
	90%  { transform: translateX(4px); }
	100% { transform: translateX(0); }
}

/* ── Lock Screen ──────────────────────────────────── */
.lock-screen {
	cursor: pointer;
	user-select: none;

	.lock-clock {
		font-size: clamp(72px, 10vw, 120px);
		font-weight: 200;
		color: #fff;
		line-height: 1;
		text-shadow: 0 2px 24px rgba(0, 0, 0, 0.45);

		.lock-ampm {
			font-size: 0.4em;
			opacity: 0.65;
			margin-left: 0.12em;
		}
	}

	.lock-date {
		margin-top: 0.7rem;
		font-size: 0.85rem;
		font-weight: 300;
		color: rgba(255, 255, 255, 0.7);
		letter-spacing: 0.25em;
		text-transform: uppercase;
	}

	.lock-hint {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		margin-top: 2.5rem;
		color: rgba(255, 255, 255, 0.35);
		font-size: 0.75rem;

		svg { flex-shrink: 0; }
	}
}

/* ── Login Screen ─────────────────────────────────── */
.login-screen {
	justify-content: center;

	.mini-clock {
		text-align: center;
		margin-bottom: 40px;

		.mini-time {
			font-size: clamp(28px, 4vw, 38px);
			font-weight: 200;
			color: #fff;
			line-height: 1;
			text-shadow: 0 1px 10px rgba(0, 0, 0, 0.4);

			.mini-ampm {
				font-size: 0.45em;
				opacity: 0.65;
				margin-left: 0.1em;
			}
		}

		.mini-date {
			margin-top: 0.3rem;
			font-size: 0.68rem;
			font-weight: 300;
			color: rgba(255, 255, 255, 0.45);
			letter-spacing: 0.22em;
			text-transform: uppercase;
		}
	}

	.login-form-area {
		display: flex;
		flex-direction: column;
		align-items: center;
		width: 320px;
		gap: 0.7rem;

		&.shake {
			animation: shake 0.6s ease both;
		}
	}

	.avatar-ring {
		width: 80px;
		height: 80px;
		border-radius: 50%;
		overflow: hidden;
		border: 2px solid rgba(255, 255, 255, 0.2);
		box-shadow: 0 4px 22px rgba(0, 0, 0, 0.5);
		margin-bottom: 0.4rem;
		flex-shrink: 0;

		.avatar-img {
			width: 100%;
			height: 100%;
			object-fit: cover;
		}
	}

	.greeting-area {
		text-align: center;
		margin-bottom: 0.2rem;

		.greeting-line1 {
			font-size: 12px;
			letter-spacing: 0.15em;
			text-transform: uppercase;
			color: rgba(255, 255, 255, 0.5);
			min-height: 1.3em;
			line-height: 1.3;
		}

		.greeting-line2 {
			font-size: 22px;
			font-weight: 300;
			color: #fff;
			min-height: 1.5em;
			line-height: 1.5;
		}
	}

	.input-wrap {
		width: 100%;
		position: relative;
		display: flex;
		align-items: center;
	}

	.ls-input {
		width: 100%;
		background: rgba(255, 255, 255, 0.08);
		border: 1px solid rgba(255, 255, 255, 0.12);
		border-radius: 12px;
		padding: 12px 16px;
		color: #fff;
		font-size: 0.95rem;
		outline: none;
		transition: background 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;

		&::placeholder {
			color: rgba(255, 255, 255, 0.3);
		}

		&--password {
			padding-right: 44px;
		}
	}

	.eye-toggle {
		position: absolute;
		right: 12px;
		background: none;
		border: none;
		cursor: pointer;
		opacity: 0.55;
		padding: 4px;
		display: flex;
		align-items: center;
		transition: opacity 0.2s ease;

		&:hover { opacity: 1; }
	}

	.error-msg {
		font-size: 0.78rem;
		color: rgba(255, 100, 100, 1);
		text-align: center;
		height: 16px;
		line-height: 16px;
		margin-top: -0.2rem;
		transition: opacity 0.2s ease;
	}

	.login-circle-btn {
		width: 52px;
		height: 52px;
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.15);
		border: 1px solid rgba(255, 255, 255, 0.3);
		display: flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
		transition: all 0.2s ease;
		margin-top: 0.3rem;

		&:hover {
			background: rgba(255, 255, 255, 0.28);
			border-color: rgba(255, 255, 255, 0.5);
			transform: scale(1.08);
		}

		&:active {
			transform: scale(0.95);
		}
	}

	.back-link {
		background: none;
		border: none;
		color: rgba(255, 255, 255, 0.38);
		font-size: 0.78rem;
		cursor: pointer;
		transition: color 0.2s ease;
		padding: 4px 0;

		&:hover { color: rgba(255, 255, 255, 0.8); }
	}
}

/* ── Success Screen ───────────────────────────────── */
.success-screen {
	.success-circle {
		width: 72px;
		height: 72px;
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.18);
		border: 1px solid rgba(255, 255, 255, 0.25);
		display: flex;
		align-items: center;
		justify-content: center;
		box-shadow: 0 4px 28px rgba(0, 0, 0, 0.35);
		margin-bottom: 1.25rem;
	}

	.welcome-text {
		font-size: 22px;
		font-weight: 300;
		color: #fff;
		margin-bottom: 0.4rem;
	}

	.signing-in-text {
		font-size: 0.8rem;
		color: rgba(255, 255, 255, 0.45);
		margin-bottom: 2rem;
	}

	.lock-reset-btn {
		background: none;
		border: none;
		color: rgba(255, 255, 255, 0.38);
		font-size: 0.8rem;
		cursor: pointer;
		transition: color 0.2s ease;

		&:hover { color: rgba(255, 255, 255, 0.8); }
	}
}

/* ── Status Bar ───────────────────────────────────── */
.status-bar {
	position: fixed;
	bottom: 0;
	left: 0;
	right: 0;
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 0.75rem 1.5rem;
	color: rgba(255, 255, 255, 0.4);
	font-size: 0.72rem;
	z-index: 20;
	opacity: 0;
	transition: opacity 0.5s ease 0.3s;

	&.bar-visible { opacity: 1; }

	.bar-left,
	.bar-right {
		display: flex;
		align-items: center;
		gap: 0.45rem;
	}


}

/* ── Responsive ───────────────────────────────────── */
@media screen and (max-width: 480px) {
	.login-screen .login-form-area {
		width: calc(100vw - 3rem);
	}
}
</style>
