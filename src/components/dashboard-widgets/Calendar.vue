<template>
	<div class="calendar-dashboard-widget">
		<!-- Month Header -->
		<div class="cal-month-bar">
			<b-icon icon="left-outline" pack="casa" size="is-small" @click.native="previousMonth" />
			<span class="cal-month-name">{{ monthShort }}</span>
			<b-icon icon="right-outline" pack="casa" size="is-small" @click.native="nextMonth" />
		</div>

		<!-- Mini calendar grid -->
		<div class="cal-grid">
			<!-- Day-of-week headers -->
			<span v-for="d in ['S','M','T','W','T','F','S']" :key="'h'+d" class="cal-head">{{ d }}</span>

			<!-- Date cells -->
			<span
				v-for="(date, i) in calendarDates"
				:key="'d'+i"
				:class="['cal-cell', {
					'is-today': date.isToday,
					'is-other': !date.isCurrentMonth
				}]"
			>{{ date.day }}</span>
		</div>
	</div>
</template>

<script>
export default {
	name: 'CalendarDashboardWidget',

	widgetMeta: {
		id: 'calendar',
		name: 'Calendar',
		icon: 'calendar-outline',
		description: 'Monthly calendar view',
		gridSize: { cols: 1, rows: 1 }
	},

	data() {
		return { currentDate: new Date() }
	},

	computed: {
		monthShort() {
			const locale = this.$i18n.locale.replace('_', '-')
			return this.currentDate.toLocaleDateString(locale, { month: 'short', year: 'numeric' })
		},

		calendarDates() {
			const year = this.currentDate.getFullYear()
			const month = this.currentDate.getMonth()
			const firstDayOfWeek = new Date(year, month, 1).getDay()
			const daysInMonth = new Date(year, month + 1, 0).getDate()
			const prevMonthDays = new Date(year, month, 0).getDate()
			const today = new Date()
			const dates = []

			for (let i = firstDayOfWeek - 1; i >= 0; i--) {
				dates.push({ day: prevMonthDays - i, isCurrentMonth: false, isToday: false })
			}

			for (let day = 1; day <= daysInMonth; day++) {
				const isToday =
					day === today.getDate() &&
					month === today.getMonth() &&
					year === today.getFullYear()
				dates.push({ day, isCurrentMonth: true, isToday })
			}

			const remaining = 42 - dates.length
			for (let day = 1; day <= remaining; day++) {
				dates.push({ day, isCurrentMonth: false, isToday: false })
			}

			return dates
		}
	},

	methods: {
		previousMonth() {
			this.currentDate = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() - 1, 1)
		},
		nextMonth() {
			this.currentDate = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() + 1, 1)
		}
	}
}
</script>

<style lang="scss" scoped>
.calendar-dashboard-widget {
	height: 100%;
	display: flex;
	flex-direction: column;
	color: $white;
	padding: 0.3rem 0.25rem 0.2rem;
	overflow: hidden;

	.cal-month-bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		flex-shrink: 0;
		margin-bottom: 0.15rem;
		padding: 0 0.1rem;

		.cal-month-name {
			font-size: 0.55rem;
			font-weight: 700;
			color: $grey-100;
			text-transform: uppercase;
			letter-spacing: 0.02em;
			white-space: nowrap;
		}

		.icon {
			cursor: pointer;
			width: 0.75rem !important;
			height: 0.75rem !important;
			transition: color 0.15s;
			flex-shrink: 0;

			&:hover { color: $primary; }

			:deep(i) { font-size: 0.55rem !important; }
		}
	}

	.cal-grid {
		display: grid;
		grid-template-columns: repeat(7, 1fr);
		grid-template-rows: repeat(7, 1fr); // 1 header row + 6 week rows
		flex: 1;
		min-height: 0;

		.cal-head,
		.cal-cell {
			display: flex;
			align-items: center;
			justify-content: center;
			line-height: 1;
			font-size: 0.5rem;
		}

		.cal-head {
			font-weight: 700;
			color: $grey-400;
		}

		.cal-cell {
			&.is-other {
				color: $grey-600;
				opacity: 0.35;
			}

			&.is-today {
				background-color: $primary;
				color: $white;
				font-weight: 800;
				border-radius: 50%;
				width: 80%;
				height: 80%;
				margin: auto;
			}
		}
	}
}
</style>
