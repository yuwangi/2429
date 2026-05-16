const logger = require('../../utils/logger');
const villageData = require('../../data/villages');

Page({
  data: {
    villages: [],
    searchQuery: '',
    category: ''
  },

  onLoad(options) {
    logger.info('LIST', 'Village list loaded');
    if (options.query || options.category) {
      this.setData({ 
        searchQuery: options.query || '',
        category: options.category || ''
      });
      this.doSearch(options.query || '', options.category || '');
    } else {
      this.clearFilter();
    }
  },

  onShow() {
    // Automatically clear filters when returning to the list page
    // Using wx.nextTick to ensure it happens after search/category from home is applied if any
    wx.nextTick(() => {
      this.clearFilter();
    });
  },

  onTabItemTap() {
    wx.nextTick(() => {
      this.clearFilter();
    });
  },

  onSearchInput(e) {
    const query = e.detail.value;
    this.setData({ searchQuery: query });
    this.doSearch(query, this.data.category);
  },

  doSearch(query, category) {
    const filtered = villageData.searchVillages(query, category);
    this.setData({ villages: filtered });
  },

  clearFilter() {
    this.setData({
      searchQuery: '',
      category: ''
    });
    this.doSearch('', '');
  },

  goToDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/index/index?id=${id}`,
      success: () => logger.info('NAV', `Navigating to detail: ${id}`),
      fail: (err) => logger.error('NAV', 'Navigation failed', err)
    });
  }
});
