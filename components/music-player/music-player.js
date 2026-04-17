Component({
  properties: {
    musicUrl: {
      type: String,
      value: ''
    },
    musicTitle: {
      type: String,
      value: '婚礼背景音乐'
    },
    autoplay: {
      type: Boolean,
      value: true
    }
  },

  data: {
    isPlaying: false,
    rotating: false,
    showMusicPanel: false,
    customUrl: '',
    currentSongIndex: -1,

    // 精选婚礼歌曲库
    songList: [
      {
        name: '今天你要嫁给我',
        artist: '蔡依林 / 陶喆',
        url: 'https://music.163.com/song/media/outer/url?id=25638306.mp3',
        category: 'hot'
      },
      {
        name: '给你们',
        artist: '张宇',
        url: 'https://music.163.com/song/media/outer/url?id=167975.mp3',
        category: 'hot'
      },
      {
        name: '最浪漫的事',
        artist: '赵咏华',
        url: 'https://music.163.com/song/media/outer/url?id=276735.mp3',
        category: 'hot'
      },
      {
        name: '爱很简单',
        artist: '陶喆',
        url: 'https://music.163.com/song/media/outer/url?id=27876900.mp3',
        category: 'romantic'
      },
      {
        name: '小幸运',
        artist: '田馥甄',
        url: 'https://music.163.com/song/media/outer/url?id=33166147.mp3',
        category: 'romantic'
      },
      {
        name: '告白气球',
        artist: '周杰伦',
        url: 'https://music.163.com/song/media/outer/url?id=418603077.mp3',
        category: 'romantic'
      },
      {
        name: '明天你好',
        artist: '牛奶咖啡',
        url: 'https://music.163.com/song/media/outer/url?id=5271002.mp3',
        category: 'warm'
      },
      {
        name: 'Can You Feel The Love Tonight',
        artist: 'Elton John',
        url: 'https://music.163.com/song/media/outer/url?id=3950764.mp3',
        category: 'english'
      },
      {
        name: 'A Thousand Years',
        artist: 'Christina Perri',
        url: 'https://music.163.com/song/media/outer/url?id=19292984.mp3',
        category: 'english'
      },
      {
        name: 'Marry Me',
        artist: 'Train',
        url: 'https://music.163.com/song/media/outer/url?id=3406015.mp3',
        category: 'english'
      },
      {
        name: 'Perfect',
        artist: 'Ed Sheeran',
        url: 'https://music.163.com/song/media/outer/url?id=476592630.mp3',
        category: 'english'
      },
      {
        name: 'Here Comes The Sun',
        artist: 'The Beatles',
        url: 'https://music.163.com/song/media/outer/url?id=1295610.mp3',
        category: 'english'
      },
      {
        name: '你最珍贵',
        artist: '张学友 / 高慧君',
        url: 'https://music.163.com/song/media/outer/url?id=5271001.mp3',
        category: 'classic'
      },
      {
        name: '我愿意',
        artist: '王菲',
        url: 'https://music.163.com/song/media/outer/url?id=276904.mp3',
        category: 'classic'
      },
      {
        name: '甜蜜蜜',
        artist: '邓丽君',
        url: 'https://music.163.com/song/media/outer/url?id=286959.mp3',
        category: 'classic'
      }
    ],

    // 分类标签
    categories: [
      { key: 'all', name: '全部' },
      { key: 'hot', name: '🔥 热门' },
      { key: 'romantic', name: '💕 浪漫' },
      { key: 'english', name: '🌍 英文' },
      { key: 'classic', name: '🎵 经典' }
    ],
    activeCategory: 'all',
    filteredSongs: []
  },

  lifetimes: {
    attached() {
      this.initMusic()
      this.filterSongs('all')
    },
    detached() {
      if (this.bgAudioManager) {
        this.bgAudioManager.stop()
      }
    }
  },

  methods: {
    initMusic() {
      const bgAudioManager = wx.getBackgroundAudioManager()
      this.bgAudioManager = bgAudioManager

      bgAudioManager.onPlay(() => {
        this.setData({ isPlaying: true, rotating: true })
      })

      bgAudioManager.onPause(() => {
        this.setData({ isPlaying: false, rotating: false })
      })

      bgAudioManager.onStop(() => {
        this.setData({ isPlaying: false, rotating: false })
      })

      bgAudioManager.onEnded(() => {
        // 循环播放
        this.playMusic()
      })

      bgAudioManager.onError((err) => {
        console.error('音乐播放错误:', err)
        this.setData({ isPlaying: false, rotating: false })
        wx.showToast({ title: '该歌曲暂不可用，请换一首', icon: 'none' })
      })

      if (this.properties.autoplay && this.properties.musicUrl) {
        setTimeout(() => {
          this.playMusic()
        }, 1000)
      }
    },

    playMusic() {
      if (!this.properties.musicUrl) {
        wx.showToast({ title: '请先选择一首歌曲', icon: 'none' })
        return
      }
      this.bgAudioManager.title = this.properties.musicTitle || '婚礼背景音乐'
      this.bgAudioManager.src = this.properties.musicUrl
    },

    toggleMusic() {
      if (this.data.isPlaying) {
        this.bgAudioManager.pause()
      } else {
        if (this.bgAudioManager.paused) {
          this.bgAudioManager.play()
        } else {
          this.playMusic()
        }
      }
    },

    // 打开音乐选择面板
    openMusicPanel() {
      this.setData({ showMusicPanel: true })
    },

    // 关闭面板
    closeMusicPanel() {
      this.setData({ showMusicPanel: false })
    },

    // 阻止冒泡
    preventClose() {},

    // 切换分类
    switchCategory(e) {
      const key = e.currentTarget.dataset.key
      this.setData({ activeCategory: key })
      this.filterSongs(key)
    },

    // 筛选歌曲
    filterSongs(category) {
      if (category === 'all') {
        this.setData({ filteredSongs: this.data.songList })
      } else {
        const filtered = this.data.songList.filter(s => s.category === category)
        this.setData({ filteredSongs: filtered })
      }
    },

    // 选择歌曲
    selectSong(e) {
      const index = e.currentTarget.dataset.index
      const song = this.data.filteredSongs[index]

      // 找到在 songList 中的真实 index
      const realIndex = this.data.songList.findIndex(s => s.url === song.url)

      this.setData({
        currentSongIndex: realIndex,
        showMusicPanel: false
      })

      // 通知父组件
      this.triggerEvent('musicChange', {
        url: song.url,
        title: song.name + ' - ' + song.artist
      })

      // 立即播放
      this.bgAudioManager.title = song.name + ' - ' + song.artist
      this.bgAudioManager.src = song.url

      wx.showToast({ title: `正在播放: ${song.name}`, icon: 'none' })
    },

    // 自定义链接输入
    onCustomUrlInput(e) {
      this.setData({ customUrl: e.detail.value })
    },

    // 使用自定义链接
    useCustomUrl() {
      const url = this.data.customUrl.trim()
      if (!url) {
        wx.showToast({ title: '请输入音乐链接', icon: 'none' })
        return
      }

      this.setData({
        currentSongIndex: -1,
        showMusicPanel: false
      })

      this.triggerEvent('musicChange', {
        url: url,
        title: '自定义音乐'
      })

      this.bgAudioManager.title = '自定义音乐'
      this.bgAudioManager.src = url
    }
  }
})
