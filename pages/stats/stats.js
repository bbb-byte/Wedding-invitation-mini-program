const app = getApp()

Page({
  data: {
    // 宾客列表
    guestList: [],
    // 统计数据
    totalGuests: 0,
    sentCount: 0,
    readCount: 0,
    repliedCount: 0,

    // 新增宾客
    showAddPanel: false,
    newGuestName: '',
    newGuestPhone: '',
    newGuestGroup: '亲友',
    newGuestNote: '',

    // 分组
    groups: ['全部', '亲友', '同事', '同学', '朋友', '其他'],
    activeGroup: '全部',
    filteredGuests: [],

    // 编辑模式
    editMode: false,

    // 搜索
    searchKey: '',

    // 是否是创建者
    isCreator: false,
  },

  onLoad() {
    // 直接检查创建者身份
    const isCreator = app.globalData.isCreator
    if (!isCreator) {
      wx.showToast({ title: '无权限访问', icon: 'none' })
      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
      return
    }

    this.setData({ isCreator: true })
    this.loadGuests()
  },

  // ===== 加载宾客数据 =====
  loadGuests() {
    const guestList = wx.getStorageSync('guest_list') || []
    const blessings = wx.getStorageSync('blessings') || []

    // 根据祝福留言自动标记"已回复"
    guestList.forEach(guest => {
      const hasReply = blessings.some(b =>
        b.name === guest.name || b.name === guest.nickname
      )
      if (hasReply && guest.status !== 'replied') {
        guest.status = 'replied'
      }
    })

    this.setData({ guestList })
    this.saveGuests()
    this.updateStats()
    this.filterGuests()
  },

  // ===== 保存宾客数据 =====
  saveGuests() {
    wx.setStorageSync('guest_list', this.data.guestList)
  },

  // ===== 更新统计 =====
  updateStats() {
    const list = this.data.guestList
    this.setData({
      totalGuests: list.length,
      sentCount: list.filter(g => g.status !== 'pending').length,
      readCount: list.filter(g => g.status === 'read' || g.status === 'replied').length,
      repliedCount: list.filter(g => g.status === 'replied').length
    })
  },

  // ===== 筛选宾客 =====
  filterGuests() {
    let list = this.data.guestList
    const group = this.data.activeGroup
    const key = this.data.searchKey.trim()

    if (group !== '全部') {
      list = list.filter(g => g.group === group)
    }

    if (key) {
      list = list.filter(g =>
        g.name.includes(key) ||
        (g.phone && g.phone.includes(key)) ||
        (g.note && g.note.includes(key))
      )
    }

    this.setData({ filteredGuests: list })
  },

  // ===== 切换分组 =====
  switchGroup(e) {
    const group = e.currentTarget.dataset.group
    this.setData({ activeGroup: group })
    this.filterGuests()
  },

  // ===== 搜索 =====
  onSearchInput(e) {
    this.setData({ searchKey: e.detail.value })
    this.filterGuests()
  },

  // ===== 新增宾客 =====
  showAddGuest() {
    this.setData({
      showAddPanel: true,
      newGuestName: '',
      newGuestPhone: '',
      newGuestGroup: '亲友',
      newGuestNote: ''
    })
  },

  hideAddPanel() {
    this.setData({ showAddPanel: false })
  },

  preventClose() {},

  onNewNameInput(e) {
    this.setData({ newGuestName: e.detail.value })
  },

  onNewPhoneInput(e) {
    this.setData({ newGuestPhone: e.detail.value })
  },

  onNewNoteInput(e) {
    this.setData({ newGuestNote: e.detail.value })
  },

  selectGroup(e) {
    this.setData({ newGuestGroup: e.currentTarget.dataset.group })
  },

  addGuest() {
    const name = this.data.newGuestName.trim()
    if (!name) {
      wx.showToast({ title: '请输入宾客姓名', icon: 'none' })
      return
    }

    // 检查重名
    const exists = this.data.guestList.some(g => g.name === name)
    if (exists) {
      wx.showToast({ title: '该宾客已存在', icon: 'none' })
      return
    }

    const newGuest = {
      id: Date.now().toString(36) + Math.random().toString(36).substr(2, 4),
      name: name,
      phone: this.data.newGuestPhone.trim(),
      group: this.data.newGuestGroup,
      note: this.data.newGuestNote.trim(),
      status: 'pending',  // pending/sent/read/replied
      addTime: new Date().toLocaleDateString(),
      sentTime: ''
    }

    const guestList = [...this.data.guestList, newGuest]
    this.setData({
      guestList,
      showAddPanel: false
    })
    this.saveGuests()
    this.updateStats()
    this.filterGuests()

    wx.showToast({ title: '添加成功', icon: 'success' })
  },

  // ===== 批量添加 =====
  batchAdd() {
    wx.showModal({
      title: '批量添加宾客',
      content: '',
      editable: true,
      placeholderText: '每行一个姓名，如：\n张三\n李四\n王五',
      success: (res) => {
        if (res.confirm && res.content) {
          const names = res.content.split('\n').map(n => n.trim()).filter(n => n)
          let addCount = 0

          names.forEach(name => {
            const exists = this.data.guestList.some(g => g.name === name)
            if (!exists) {
              this.data.guestList.push({
                id: Date.now().toString(36) + Math.random().toString(36).substr(2, 4),
                name: name,
                phone: '',
                group: '亲友',
                note: '',
                status: 'pending',
                addTime: new Date().toLocaleDateString(),
                sentTime: ''
              })
              addCount++
            }
          })

          this.setData({ guestList: this.data.guestList })
          this.saveGuests()
          this.updateStats()
          this.filterGuests()
          wx.showToast({ title: `成功添加 ${addCount} 位宾客`, icon: 'none' })
        }
      }
    })
  },

  // ===== 修改宾客状态 =====
  changeStatus(e) {
    const id = e.currentTarget.dataset.id
    const statusFlow = ['pending', 'sent', 'read', 'replied']
    const statusNames = { pending: '待发送', sent: '已发送', read: '已查看', replied: '已回复' }

    const guestList = this.data.guestList.map(g => {
      if (g.id === id) {
        const currentIdx = statusFlow.indexOf(g.status)
        const nextIdx = (currentIdx + 1) % statusFlow.length
        const nextStatus = statusFlow[nextIdx]
        wx.showToast({
          title: `状态: ${statusNames[nextStatus]}`,
          icon: 'none'
        })
        return {
          ...g,
          status: nextStatus,
          sentTime: nextStatus === 'sent' && !g.sentTime
            ? new Date().toLocaleDateString()
            : g.sentTime
        }
      }
      return g
    })

    this.setData({ guestList })
    this.saveGuests()
    this.updateStats()
    this.filterGuests()
  },

  // ===== 标记已发送 =====
  markSent(e) {
    const id = e.currentTarget.dataset.id
    const guestList = this.data.guestList.map(g => {
      if (g.id === id && g.status === 'pending') {
        return {
          ...g,
          status: 'sent',
          sentTime: new Date().toLocaleDateString()
        }
      }
      return g
    })

    this.setData({ guestList })
    this.saveGuests()
    this.updateStats()
    this.filterGuests()
    wx.showToast({ title: '已标记发送', icon: 'success' })
  },

  // ===== 删除宾客 =====
  deleteGuest(e) {
    const id = e.currentTarget.dataset.id
    const guest = this.data.guestList.find(g => g.id === id)

    wx.showModal({
      title: '确认删除',
      content: `确定要删除宾客"${guest.name}"吗？`,
      confirmColor: '#D4A574',
      success: (res) => {
        if (res.confirm) {
          const guestList = this.data.guestList.filter(g => g.id !== id)
          this.setData({ guestList })
          this.saveGuests()
          this.updateStats()
          this.filterGuests()
          wx.showToast({ title: '已删除', icon: 'success' })
        }
      }
    })
  },

  // ===== 切换编辑模式 =====
  toggleEditMode() {
    this.setData({ editMode: !this.data.editMode })
  },

  // ===== 导出数据 =====
  exportData() {
    const list = this.data.guestList
    const statusNames = { pending: '待发送', sent: '已发送', read: '已查看', replied: '已回复' }
    let text = '婚礼请帖发送统计\n'
    text += `总计: ${this.data.totalGuests} 人\n`
    text += `已发送: ${this.data.sentCount} 人\n`
    text += `已查看: ${this.data.readCount} 人\n`
    text += `已回复: ${this.data.repliedCount} 人\n\n`
    text += '--- 详细名单 ---\n'
    list.forEach((g, i) => {
      text += `${i + 1}. ${g.name} [${g.group}] - ${statusNames[g.status]}`
      if (g.phone) text += ` 电话:${g.phone}`
      if (g.note) text += ` 备注:${g.note}`
      text += '\n'
    })

    wx.setClipboardData({
      data: text,
      success: () => {
        wx.showToast({ title: '已复制到剪贴板', icon: 'success' })
      }
    })
  },

  // ===== 返回请帖首页 =====
  goBack() {
    wx.navigateBack()
  },

  // ===== 分享 =====
  onShareAppMessage() {
    const g = app.globalData
    return {
      title: `诚邀您参加 ${g.groomName} & ${g.brideName} 的婚礼 💕`,
      path: '/pages/index/index'
    }
  }
})
