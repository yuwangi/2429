// pages/home/home.js
const logger = require('../../utils/logger');
const villageData = require('../../data/villages');

Page({
  data: {
    stats: {
      villageCount: '0',
      provinceCount: '0',
      activeUsers: '0'
    }
  },
  
  onLoad() {
    logger.info('HOME', 'Home page loaded');
    const stats = villageData.getStats();
    this.setData({ stats });
  },

  goToDetail(e) {
    const id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/index/index?id=${id}`,
      success: () => logger.info('NAV', `Navigating to detail: ${id}`),
      fail: (err) => logger.error('NAV', 'Navigation failed', err)
    });
  },

  onCategoryTap(e) {
    const category = e.currentTarget.dataset.category;
    wx.switchTab({
      url: '/pages/list/list',
      success: () => {
        const pages = getCurrentPages();
        const listPage = pages.find(p => p.route === 'pages/list/list');
        if (listPage) {
          listPage.setData({ searchQuery: '', category: category });
          listPage.doSearch('', category);
        }
      }
    });
  },

  onViewAllTap() {
    wx.switchTab({
      url: '/pages/list/list',
      success: () => {
        const pages = getCurrentPages();
        const listPage = pages.find(p => p.route === 'pages/list/list');
        if (listPage) {
          listPage.setData({ searchQuery: '', category: '' });
          listPage.doSearch('', '');
        }
      }
    });
  },

  onSearch(e) {
    const query = e.detail.value;
    wx.switchTab({
      url: '/pages/list/list',
      success: () => {
        const page = getCurrentPages().find(p => p.route === 'pages/list/list');
        if (page) {
          page.setData({ searchQuery: query, category: '' });
          page.doSearch(query, '');
        }
      }
    });
  },

  onShareAppMessage() {
    return {
      title: '发现最美乡村 - 乡村图录',
      path: '/pages/home/home'
    };
  }
});
