import { SCREEN_WIDTH, SCREEN_HEIGHT } from '../render';

// 气泡配置
const BUBBLE_MAX_COUNT = 50;
const BUBBLE_COLORS = ['rgba(255,255,255,0.3)', 'rgba(255,255,255,0.5)', 'rgba(255,255,255,0.7)'];

/**
 * 气泡效果类
 */
export default class Bubble {
  constructor() {
    this.bubbles = [];
    
    // 初始化一些随机气泡
    this.initBubbles();
  }

  /**
   * 初始化随机气泡
   */
  initBubbles() {
    // 初始创建10个随机气泡
    for (let i = 0; i < 10; i++) {
      this.addRandomBubble();
    }
  }

  /**
   * 添加随机气泡
   */
  addRandomBubble() {
    const x = Math.random() * SCREEN_WIDTH;
    const y = SCREEN_HEIGHT + Math.random() * 50;
    this.addBubble(x, y);
  }

  /**
   * 添加气泡
   * @param {Number} x - X坐标
   * @param {Number} y - Y坐标
   */
  addBubble(x, y) {
    // 如果气泡数量已达上限，不再添加
    if (this.bubbles.length >= BUBBLE_MAX_COUNT) return;
    
    // 创建气泡对象
    const bubble = {
      x,
      y,
      radius: 3 + Math.random() * 8,
      speed: 0.5 + Math.random() * 2,
      color: BUBBLE_COLORS[Math.floor(Math.random() * BUBBLE_COLORS.length)],
      opacity: 0.3 + Math.random() * 0.5,
      wobble: {
        amplitude: 0.5 + Math.random() * 1.5,
        frequency: 0.01 + Math.random() * 0.03,
        offset: Math.random() * Math.PI * 2
      }
    };
    
    // 添加到气泡列表
    this.bubbles.push(bubble);
  }

  /**
   * 更新气泡状态
   */
  update() {
    // 移动气泡
    this.bubbles.forEach(bubble => {
      // 上升
      bubble.y -= bubble.speed;
      
      // 左右摆动
      bubble.x += Math.sin(bubble.y * bubble.wobble.frequency + bubble.wobble.offset) * bubble.wobble.amplitude;
    });
    
    // 移除超出屏幕的气泡
    this.bubbles = this.bubbles.filter(bubble => bubble.y + bubble.radius > 0);
    
    // 随机添加新气泡
    if (Math.random() < 0.05 && this.bubbles.length < BUBBLE_MAX_COUNT) {
      this.addRandomBubble();
    }
  }

  /**
   * 渲染气泡
   * @param {CanvasRenderingContext2D} ctx - Canvas上下文
   */
  render(ctx) {
    this.bubbles.forEach(bubble => {
      ctx.beginPath();
      ctx.arc(bubble.x, bubble.y, bubble.radius, 0, Math.PI * 2);
      ctx.fillStyle = bubble.color;
      ctx.fill();
      
      // 添加高光效果
      ctx.beginPath();
      ctx.arc(
        bubble.x - bubble.radius * 0.3,
        bubble.y - bubble.radius * 0.3,
        bubble.radius * 0.3,
        0, Math.PI * 2
      );
      ctx.fillStyle = 'rgba(255,255,255,0.8)';
      ctx.fill();
    });
  }
}