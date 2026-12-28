/**
 * 开放数据域
 * 用于处理排行榜等需要开放数据的功能
 */

// 获取画布
const sharedCanvas = wx.getSharedCanvas();
const context = sharedCanvas.getContext('2d');

// 监听主域发来的消息
wx.onMessage(data => {
  if (!data) return;
  
  // 根据主域发来的消息类型执行不同操作
  switch (data.type) {
    case 'showRankList':
      // 显示排行榜
      drawRankList(data.data);
      break;
    case 'clearSharedCanvas':
      // 清空画布
      context.clearRect(0, 0, sharedCanvas.width, sharedCanvas.height);
      break;
    default:
      break;
  }
});

/**
 * 绘制排行榜
 * @param {Object} data - 排行榜数据
 */
function drawRankList(data) {
  // 清空画布
  context.clearRect(0, 0, sharedCanvas.width, sharedCanvas.height);
  
  // 设置背景
  context.fillStyle = 'rgba(0, 0, 0, 0.7)';
  context.fillRect(0, 0, sharedCanvas.width, sharedCanvas.height);
  
  // 绘制标题
  context.fillStyle = '#ffffff';
  context.font = '20px Arial';
  context.textAlign = 'center';
  context.fillText('排行榜', sharedCanvas.width / 2, 50);
  
  // 如果没有数据，显示提示信息
  if (!data || !data.list || data.list.length === 0) {
    context.fillText('暂无排行数据', sharedCanvas.width / 2, 120);
    return;
  }
  
  // 绘制排行数据
  const list = data.list;
  const startY = 100;
  const itemHeight = 60;
  
  list.forEach((item, index) => {
    const y = startY + index * itemHeight;
    
    // 绘制背景
    context.fillStyle = index % 2 === 0 ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.2)';
    context.fillRect(50, y, sharedCanvas.width - 100, itemHeight);
    
    // 绘制排名
    context.fillStyle = '#ffffff';
    context.textAlign = 'center';
    context.fillText(index + 1, 80, y + 35);
    
    // 绘制头像
    if (item.avatarUrl) {
      const avatarImg = wx.createImage();
      avatarImg.src = item.avatarUrl;
      avatarImg.onload = () => {
        context.drawImage(avatarImg, 120, y + 10, 40, 40);
      };
    }
    
    // 绘制昵称
    context.fillStyle = '#ffffff';
    context.textAlign = 'left';
    context.fillText(item.nickname || '未知玩家', 180, y + 35);
    
    // 绘制分数
    context.fillStyle = '#ffcc00';
    context.textAlign = 'right';
    context.fillText(item.score || 0, sharedCanvas.width - 80, y + 35);
  });
} 