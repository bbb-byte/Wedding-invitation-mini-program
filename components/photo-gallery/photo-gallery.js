Component({
  properties: {
    photos: {
      type: Array,
      value: []
    }
  },

  data: {
    currentIndex: 0
  },

  methods: {
    onSwiperChange(e) {
      this.setData({
        currentIndex: e.detail.current
      })
    },

    previewImage(e) {
      const { index } = e.currentTarget.dataset
      const urls = this.properties.photos
      wx.previewImage({
        current: urls[index],
        urls: urls
      })
    }
  }
})
