const app = getApp()
const util = require('../../utils/util.js')

Page({
  data: {
    // 新人信息
    groomName: '',
    brideName: '',
    groomFullName: '',
    brideFullName: '',

    // 婚礼信息
    weddingDate: '',
    weddingTime: '',
    weddingLunarDate: '',
    weddingVenue: '',
    weddingHall: '',
    weddingAddress: '',
    weddingWeekDay: '',

    // 文案
    invitationTitle: '',
    invitationText: '',
    coupleMessage: '',

    // 时间线
    loveStory: [],

    // 照片
    photos: [],
    galleryPhotos: [],

    // 音乐
    musicUrl: '',
    musicTitle: '',

    // 祝福留言
    blessings: [],
    blessingName: '',
    blessingContent: '',

    // 动画控制
    coverVisible: true,
    section1Visible: false,
    section2Visible: false,
    section3Visible: false,
    section4Visible: false,
    section5Visible: false,
    section6Visible: false,

    // 花瓣动画
    petals: [],

    // 提醒功能
    reminderSet: false,
    reminderSupported: true,

    // 快捷祝福语
    quickBlessings: [
      '新婚快乐，百年好合！💕',
      '白头偕老，甜甜蜜蜜！✨',
      '早生贵子，幸福美满！👶',
      '愿所有的美好都如期而至！🌸'
    ],

    // 是否是创建者
    isCreator: false,

    // 滚动
    scrollTop: 0,
  },

  onLoad() {
    this.initData()
    this.initPetals()
    this.loadBlessings()

    // 读取创建者身份
    this.setData({ isCreator: app.globalData.isCreator || false })

    // 检查是否已设置提醒
    const reminderSet = wx.getStorageSync('wedding_reminder_set')
    if (reminderSet) {
      this.setData({ reminderSet: true })
    }
  },

  onReady() {
    // 延迟显示封面动画
    setTimeout(() => {
      this.setData({ coverVisible: true })
    }, 300)

    // 使用 IntersectionObserver 监听各板块进入可视区域
    this.observeSections()
  },

  onShow() {
    // 每次显示页面时检查是否有提醒需要触发
    this.checkReminder()
  },

  // ===== 检查本地提醒 =====
  checkReminder() {
    const reminderInfo = wx.getStorageSync('reminder_info')
    if (!reminderInfo) return

    const now = new Date()
    const weddingDate = new Date(reminderInfo.date)
    const diffDays = Math.ceil((weddingDate - now) / (1000 * 60 * 60 * 24))

    // 婚礼前1-2天打开小程序时弹出提醒
    if (diffDays > 0 && diffDays <= 2) {
      const shown = wx.getStorageSync('reminder_shown_' + reminderInfo.date)
      if (!shown) {
        wx.showModal({
          title: '💒 婚礼提醒',
          content: `亲爱的，${reminderInfo.venue}的婚礼将在${diffDays}天后举行！\n\n日期：${reminderInfo.date}\n时间：${reminderInfo.time}\n地点：${reminderInfo.venue}\n\n期待您的到来 💕`,
          showCancel: false,
          confirmText: '我知道啦',
          confirmColor: '#D4A574'
        })
        wx.setStorageSync('reminder_shown_' + reminderInfo.date, true)
      }
    }
  },

  // ===== 使用 IntersectionObserver 监听板块可见性 =====
  observeSections() {
    const sectionMap = {
      '.section-invitation': 'section1Visible',
      '.section-timeline': 'section2Visible',
      '.section-gallery': 'section3Visible',
      '.section-info': 'section4Visible',
      '.section-blessings': 'section5Visible',
      '.section-footer': 'section6Visible'
    }

    Object.keys(sectionMap).forEach(selector => {
      const observer = this.createIntersectionObserver()
      observer.relativeToViewport({ bottom: 0, top: 0 }).observe(selector, (res) => {
        if (res.intersectionRatio > 0) {
          this.setData({ [sectionMap[selector]]: true })
          // 一旦可见，停止观察
          observer.disconnect()
        }
      })
    })
  },

  // ===== 初始化数据 =====
  initData() {
    const g = app.globalData
    const weekDay = util.getWeekDay(g.weddingDate)

    this.setData({
      groomName: g.groomName,
      brideName: g.brideName,
      groomFullName: g.groomFullName,
      brideFullName: g.brideFullName,
      weddingDate: g.weddingDate,
      weddingTime: g.weddingTime,
      weddingLunarDate: g.weddingLunarDate,
      weddingVenue: g.weddingVenue,
      weddingHall: g.weddingHall,
      weddingAddress: g.weddingAddress,
      weddingWeekDay: weekDay,
      invitationTitle: g.invitationTitle,
      invitationText: g.invitationText,
      coupleMessage: g.coupleMessage,
      loveStory: g.loveStory,
      photos: g.photos,
      galleryPhotos: g.photos.slice(4), // 时间线用前4张,画廊用后6张
      musicUrl: g.musicUrl,
      musicTitle: g.musicTitle,
    })
  },

  // ===== 花瓣动画 =====
  initPetals() {
    const petals = []
    for (let i = 0; i < 12; i++) {
      petals.push({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 8,
        duration: 6 + Math.random() * 6,
        size: 20 + Math.random() * 20,
        opacity: 0.3 + Math.random() * 0.5,
        rotate: Math.random() * 360,
        type: Math.floor(Math.random() * 3) // 0:花瓣 1:心 2:星
      })
    }
    this.setData({ petals })
  },




  // ===== 祝福留言 =====
  loadBlessings() {
    const blessings = wx.getStorageSync('blessings') || []
    this.setData({ blessings })
  },

  onBlessingNameInput(e) {
    this.setData({ blessingName: e.detail.value })
  },

  onBlessingContentInput(e) {
    this.setData({ blessingContent: e.detail.value })
  },

  submitBlessing() {
    const { blessingName, blessingContent } = this.data

    if (!blessingName.trim()) {
      wx.showToast({ title: '请输入您的姓名', icon: 'none' })
      return
    }
    if (!blessingContent.trim()) {
      wx.showToast({ title: '请输入祝福语', icon: 'none' })
      return
    }

    const newBlessing = {
      id: util.generateId(),
      name: blessingName.trim(),
      content: blessingContent.trim(),
      time: util.formatDate(new Date()),
      likes: 0,
      liked: false
    }

    const blessings = [newBlessing, ...this.data.blessings]
    this.setData({
      blessings,
      blessingName: '',
      blessingContent: ''
    })

    wx.setStorageSync('blessings', blessings)
    wx.showToast({ title: '祝福已送达 💕', icon: 'none' })
  },

  // ===== 快捷祝福 =====
  useQuickBlessing(e) {
    const text = e.currentTarget.dataset.text
    this.setData({ blessingContent: text })
  },

  likeBlessing(e) {
    const { id } = e.currentTarget.dataset
    const blessings = this.data.blessings.map(item => {
      if (item.id === id && !item.liked) {
        return { ...item, likes: item.likes + 1, liked: true }
      }
      return item
    })
    this.setData({ blessings })
    wx.setStorageSync('blessings', blessings)
  },

  // ===== 地图导航 =====
  openMap() {
    const g = app.globalData
    wx.openLocation({
      latitude: g.latitude,
      longitude: g.longitude,
      name: g.weddingVenue,
      address: g.weddingAddress,
      scale: 18
    })
  },

  // ===== 拨打电话 =====
  callPhone() {
    wx.makePhoneCall({
      phoneNumber: app.globalData.contactPhone
    })
  },

  // ===== 婚礼提醒通知 =====
  setReminder() {
    const templateId = app.globalData.remindTemplateId

    if (!templateId) {
      // 没有配置模板ID时，使用本地提醒方案
      this.setLocalReminder()
      return
    }

    // 请求订阅消息授权
    wx.requestSubscribeMessage({
      tmplIds: [templateId],
      success: (res) => {
        if (res[templateId] === 'accept') {
          this.setData({ reminderSet: true })
          wx.setStorageSync('wedding_reminder_set', true)
          wx.showToast({ title: '提醒已开启 🔔', icon: 'none' })

          // 保存提醒信息到存储
          wx.setStorageSync('reminder_info', {
            date: app.globalData.weddingDate,
            time: app.globalData.weddingTime,
            venue: app.globalData.weddingVenue,
            templateId: templateId
          })
        } else {
          wx.showToast({ title: '需要授权才能提醒哦', icon: 'none' })
        }
      },
      fail: (err) => {
        console.log('订阅消息失败:', err)
        // 降级为本地提醒
        this.setLocalReminder()
      }
    })
  },

  // 本地提醒方案（不依赖订阅消息模板）
  setLocalReminder() {
    this.setData({ reminderSet: true })
    wx.setStorageSync('wedding_reminder_set', true)
    wx.setStorageSync('reminder_info', {
      date: app.globalData.weddingDate,
      time: app.globalData.weddingTime,
      venue: app.globalData.weddingVenue
    })
    wx.showModal({
      title: '提醒已设置 🔔',
      content: `我们会在婚礼前提醒您！\n\n婚礼日期：${app.globalData.weddingDate}\n婚礼地点：${app.globalData.weddingVenue}\n\n温馨提示：请在婚礼前再次打开小程序查看详情`,
      showCancel: false,
      confirmText: '好的',
      confirmColor: '#D4A574'
    })
  },

  cancelReminder() {
    this.setData({ reminderSet: false })
    wx.removeStorageSync('wedding_reminder_set')
    wx.removeStorageSync('reminder_info')
    wx.showToast({ title: '已取消提醒', icon: 'none' })
  },

  // ===== 音乐切换回调 =====
  onMusicChange(e) {
    this.setData({
      musicUrl: e.detail.url,
      musicTitle: e.detail.title
    })
  },

  // ===== 分享 =====
  onShareAppMessage() {
    const g = app.globalData
    return {
      title: `诚邀您参加 ${g.groomName} & ${g.brideName} 的婚礼 💕`,
      path: '/pages/index/index',
      imageUrl: g.photos[0] || ''
    }
  },

  onShareTimeline() {
    const g = app.globalData
    return {
      title: `${g.groomName} & ${g.brideName} 的婚礼邀请函 💒`,
      query: '',
      imageUrl: g.photos[0] || ''
    }
  },

  // ===== 进入管理后台 =====
  goToStats() {
    wx.navigateTo({
      url: '/pages/stats/stats'
    })
  }
})
