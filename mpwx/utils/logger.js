/**
 * Logger utility for consistent error handling and logging across the app.
 */

const logger = {
  info(tag, message, ...data) {
    console.log(`[INFO][${tag}] ${message}`, ...data);
  },

  warn(tag, message, ...data) {
    console.warn(`[WARN][${tag}] ${message}`, ...data);
  },

  /**
   * Logs an error and provides feedback to the user if requested.
   * @param {string} tag - Context identifier (e.g., '3D_LOADER')
   * @param {string} message - Internal error message
   * @param {Error|Object} err - Original error object
   * @param {boolean} showToast - Whether to alert the user
   */
  error(tag, message, err, showToast = true) {
    console.error(`[ERROR][${tag}] ${message}`, err);
    
    if (showToast) {
      wx.showToast({
        title: '发生错误，请稍后重试',
        icon: 'none',
        duration: 3000
      });
    }
    
    // In a real production app, we would send this to a remote monitoring service here.
    // e.g., wx.reportEvent('error', { tag, message, err: String(err) });
  }
};

module.exports = logger;
