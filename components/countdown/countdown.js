const util = require('../../utils/util.js')

Component({
  properties: {
    targetDate: {
      type: String,
      value: ''
    },
    targetTime: {
      type: String,
      value: '12:00'
    }
  },

  data: {
    days: '00',
    hours: '00',
    minutes: '00',
    seconds: '00',
    expired: false
  },

  lifetimes: {
    attached() {
      this.startCountdown()
    },
    detached() {
      if (this.timer) {
        clearInterval(this.timer)
      }
    }
  },

  methods: {
    startCountdown() {
      this.updateCountdown()
      this.timer = setInterval(() => {
        this.updateCountdown()
      }, 1000)
    },

    updateCountdown() {
      const dateStr = `${this.properties.targetDate} ${this.properties.targetTime}`
      const countdown = util.getCountdown(dateStr)

      this.setData({
        days: util.padZero(countdown.days),
        hours: util.padZero(countdown.hours),
        minutes: util.padZero(countdown.minutes),
        seconds: util.padZero(countdown.seconds),
        expired: countdown.expired
      })
    }
  }
})
