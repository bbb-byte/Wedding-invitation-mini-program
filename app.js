// app.js
App({
  onLaunch(options) {
    // 初始化祝福留言数据
    if (!wx.getStorageSync('blessings')) {
      wx.setStorageSync('blessings', [])
    }

    // ===== 判断当前用户是否是请帖创建者 =====
    // 逻辑：
    //   1. 如果是通过分享链接（scene=1007/1008等）进入 → 宾客
    //   2. 如果本地已有创建者标记 → 创建者
    //   3. 如果是首次启动且非分享进入 → 标记为创建者
    const shareScenes = [
      1007, 1008, 1011, 1012, 1013, 1023, 1024, 1025,
      1035, 1036, 1037, 1038, 1042, 1043, 1044, 1045,
      1046, 1047, 1048, 1049, 1073, 1074, 1078, 1079, 1154
    ]
    const isFromShare = shareScenes.includes(options.scene)
    const creatorFlag = wx.getStorageSync('is_creator')

    if (creatorFlag === true) {
      // 本机已标记为创建者
      this.globalData.isCreator = true
    } else if (creatorFlag === false) {
      // 本机已标记为宾客
      this.globalData.isCreator = false
    } else {
      // 首次启动，未设置过标记
      if (isFromShare) {
        // 通过分享进入 → 宾客
        this.globalData.isCreator = false
        wx.setStorageSync('is_creator', false)
      } else {
        // 非分享进入（自己打开/开发工具/扫码等） → 创建者
        this.globalData.isCreator = true
        wx.setStorageSync('is_creator', true)
      }
    }
  },


  globalData: {
    // ============ 新人信息 ============
    groomName: '俊杰',
    brideName: '诗涵',
    groomFullName: '张俊杰',
    brideFullName: '李诗涵',

    // ============ 婚礼信息 ============
    weddingDate: '2026-06-06',
    weddingTime: '11:58',
    weddingLunarDate: '农历四月廿二',
    weddingVenue: '香格里拉大酒店',
    weddingHall: '三楼·牡丹厅',
    weddingAddress: '杭州市西湖区曙光路78号',
    latitude: 30.2598,
    longitude: 120.1304,
    contactPhone: '138xxxx8888',

    // ============ 邀请文案 ============
    invitationTitle: '我们结婚啦',
    invitationText: '谨定于公历二〇二六年六月六日（星期六）\n为我俩举行结婚典礼\n届时恭请光临\n',
    coupleMessage: '从相遇到相知，从相恋到相守\n感谢一路有你\n我们诚挚地邀请您\n共同见证这幸福时刻',

    // ============ 爱情时间线 ============
    loveStory: [
      {
        date: '2020年春',
        title: '初次相遇',
        desc: '在朋友的聚会上，目光第一次交汇',
        photoIndex: 0
      },
      {
        date: '2020年夏',
        title: '确定关系',
        desc: '在那个夏天的傍晚，我们牵起了彼此的手',
        photoIndex: 1
      },
      {
        date: '2023年冬',
        title: '浪漫求婚',
        desc: '在漫天飞雪中，单膝跪地许下永恒的承诺',
        photoIndex: 2
      },
      {
        date: '2026年夏',
        title: '携手一生',
        desc: '终于等到这一天，我们将在亲友的祝福中步入婚姻殿堂',
        photoIndex: 3
      }
    ],

    // ============ 照片列表（约10张）============
    // 用户可替换为自己的婚纱照路径
    photos: [
      '/images/photos/photo1.jpg',
      '/images/photos/photo2.jpg',
      '/images/photos/photo3.jpg',
      '/images/photos/photo4.jpg',
      '/images/photos/photo5.jpg',
      '/images/photos/photo6.jpg',
      '/images/photos/photo7.jpg',
      '/images/photos/photo8.jpg',
      '/images/photos/photo9.jpg',
      '/images/photos/photo10.jpg'
    ],

    // ============ 背景音乐 ============
    // 用户可自行替换音乐链接
    musicUrl: 'https://music.163.com/song/media/outer/url?id=27876900.mp3',
    musicTitle: '婚礼背景音乐',

    // ============ 提醒通知相关 ============
    // 订阅消息模板ID（需在微信公众平台配置）
    remindTemplateId: '',
    // 提前提醒天数
    remindDaysBefore: [1, 2],
  }
})
