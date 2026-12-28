/**
 * 游戏渲染器配置
 * 处理屏幕适配和安全区域
 */

// 获取系统信息
const systemInfo = wx.getSystemInfoSync();
console.log('系统信息:', systemInfo);

// 屏幕尺寸
export const SCREEN_WIDTH = systemInfo.windowWidth;
export const SCREEN_HEIGHT = systemInfo.windowHeight;

// 状态栏高度，微信环境下可能为0
export const STATUS_BAR_HEIGHT = systemInfo.statusBarHeight || 0;

// 安全区域计算
const safeArea = systemInfo.safeArea || {
  top: 0,
  left: 0,
  right: systemInfo.windowWidth,
  bottom: systemInfo.windowHeight
};

export const SAFE_AREA = {
  top: safeArea.top,
  left: safeArea.left,
  width: safeArea.right - safeArea.left,
  height: safeArea.bottom - safeArea.top
};

// 实际可用游戏区域高度
export const GAME_AREA_HEIGHT = SCREEN_HEIGHT - STATUS_BAR_HEIGHT;

// 底部安全区域高度，兼容iPhone X等带有底部安全区域的设备
export const BOTTOM_SAFE_HEIGHT = 
  SCREEN_HEIGHT - safeArea.bottom > 0 ? (SCREEN_HEIGHT - safeArea.bottom) : 0;

console.log('屏幕适配信息:', {
  屏幕宽度: SCREEN_WIDTH,
  屏幕高度: SCREEN_HEIGHT,
  状态栏高度: STATUS_BAR_HEIGHT,
  底部安全区域高度: BOTTOM_SAFE_HEIGHT,
  安全区域: SAFE_AREA
});

// 最大帧率
export const FPS = 60;

// 设置渲染配置
export function setRenderConfig() {
  // 微信小游戏环境不需要特殊配置，使用默认画布大小
  // 如需适配不同屏幕大小，可以在这里添加自适应逻辑
}