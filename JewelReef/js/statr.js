import { SCREEN_WIDTH, SCREEN_HEIGHT } from '../render';

// 背景配置常量
const BUBBLE_LAYER_INTERVAL = 3; // 每3帧更新一次背景水泡效果

/**
 * 游戏背景类
 * 提供 update 和 render 函数实现水族馆背景效果
 */
export default class BackGround {
  constructor(ctx) {
    // 初始化渐变背景
    this.initGradient(ctx);
    
    // 初始化光线效果
    this.initLightRays();
    
    // 初始化水波效果
    this.initWaterWaves();
    
    // 用于背景动画的状态变量
    this.frame = 0;
    this.lightRayOffset = 0;
    this.waveTick = 0;
  }

  /**
   * 初始化渐变背景
   * @param {CanvasRenderingContext2D} ctx - Canvas上下文
   */
  initGradient(ctx) {
    // 创建渐变背景
    this.gradient = ctx.createLinearGradient(0, 0, 0, SCREEN_HEIGHT);
    this.gradient.addColorStop(0, '#1E90FF'); // 上部深蓝色
    this.gradient.addColorStop(0.7, '#87CEEB'); // 中部天蓝色
    this.gradient.addColorStop(1, '#4682B4'); // 底部蓝色
  }

  /**
   * 初始化光线效果
   */
  initLightRays() {
    // 光线参数
    this.lightRays = [];
    const rayCount = 5;
    
    for (let i = 0; i < rayCount; i++) {
      this.lightRays.push({
        x: Math.random() * SCREEN_WIDTH,
        width: 30 + Math.random() * 50,
        speed: 0.2 + Math.random() * 0.3,
        alpha: 0.1 + Math.random() * 0.2
      });
    }
  }

  /**
   * 初始化水波效果
   */
  initWaterWaves() {
    // 水波参数
    this.waterWaves = {
      amplitude: 5, // 振幅
      frequency: 0.02, // 频率
      speed: 0.05, // 速度
      phase: 0 // 相位
    };
  }

  /**
   * 更新背景状态
   */
  update() {
    this.frame++;
    
    // 更新光线位置
    this.updateLightRays();
    
    // 更新水波相位
    this.updateWaterWaves();
  }

  /**
   * 更新光线效果
   */
  updateLightRays() {
    this.lightRayOffset += 0.01;
    
    this.lightRays.forEach(ray => {
      ray.x += ray.speed;
      if (ray.x > SCREEN_WIDTH + ray.width) {
        ray.x = -ray.width;
        ray.width = 30 + Math.random() * 50;
        ray.speed = 0.2 + Math.random() * 0.3;
        ray.alpha = 0.1 + Math.random() * 0.2;
      }
    });
  }

  /**
   * 更新水波效果
   */
  updateWaterWaves() {
    this.waterWaves.phase += this.waterWaves.speed;
    if (this.waterWaves.phase > Math.PI * 2) {
      this.waterWaves.phase = 0;
    }
  }

  /**
   * 渲染背景
   * @param {CanvasRenderingContext2D} ctx - Canvas上下文
   */
  render(ctx) {
    // 绘制渐变背景
    ctx.fillStyle = this.gradient;
    ctx.fillRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
    
    // 绘制光线效果
    this.renderLightRays(ctx);

    // 绘制底部沙地
    ctx.fillStyle = '#D2B48C'; // 沙色
    const groundHeight = SCREEN_HEIGHT * 0.15;
    ctx.fillRect(0, SCREEN_HEIGHT - groundHeight, SCREEN_WIDTH, groundHeight);
    
    // 绘制水草装饰
    this.renderSeaweed(ctx);
    
    // 绘制水波效果
    this.renderWaterWaves(ctx);
  }

  /**
   * 渲染水草装饰
   * @param {CanvasRenderingContext2D} ctx - Canvas上下文
   */
  renderSeaweed(ctx) {
    const groundHeight = SCREEN_HEIGHT * 0.15;
    const seaweedCount = 8;
    
    ctx.fillStyle = '#3A5F0B'; // 深绿色水草
    
    for (let i = 0; i < seaweedCount; i++) {
      const x = SCREEN_WIDTH * (i + 0.5) / (seaweedCount + 1);
      const height = groundHeight + 40 + Math.random() * 60;
      const width = 15 + Math.random() * 10;
      const waveOffset = Math.sin(this.frame * 0.02 + i) * 5;
      
      ctx.beginPath();
      ctx.moveTo(x - width/2, SCREEN_HEIGHT - groundHeight);
      ctx.quadraticCurveTo(
        x + waveOffset, 
        SCREEN_HEIGHT - groundHeight - height/2,
        x - width/3, 
        SCREEN_HEIGHT - groundHeight - height
      );
      ctx.quadraticCurveTo(
        x + width/3, 
        SCREEN_HEIGHT - groundHeight - height - 5,
        x + width/2, 
        SCREEN_HEIGHT - groundHeight - height
      );
      ctx.quadraticCurveTo(
        x - waveOffset, 
        SCREEN_HEIGHT - groundHeight - height/2,
        x + width/3, 
        SCREEN_HEIGHT - groundHeight
      );
      ctx.closePath();
      ctx.fill();
    }
  }

  /**
   * 渲染光线效果
   * @param {CanvasRenderingContext2D} ctx - Canvas上下文
   */
  renderLightRays(ctx) {
    ctx.save();
    
    this.lightRays.forEach(ray => {
      const gradient = ctx.createLinearGradient(
        ray.x, 0,
        ray.x + ray.width, 0
      );
      
      gradient.addColorStop(0, `rgba(255, 255, 255, 0)`);
      gradient.addColorStop(0.5, `rgba(255, 255, 255, ${ray.alpha})`);
      gradient.addColorStop(1, `rgba(255, 255, 255, 0)`);
      
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.moveTo(ray.x, 0);
      ctx.lineTo(ray.x + ray.width, 0);
      ctx.lineTo(ray.x + ray.width / 2, SCREEN_HEIGHT);
      ctx.lineTo(ray.x, SCREEN_HEIGHT);
      ctx.closePath();
      ctx.fill();
    });
    
    ctx.restore();
  }

  /**
   * 渲染水波效果
   * @param {CanvasRenderingContext2D} ctx - Canvas上下文
   */
  renderWaterWaves(ctx) {
    // 在一定帧数间隔绘制水波效果，以节省性能
    if (this.frame % BUBBLE_LAYER_INTERVAL !== 0) return;
    
    ctx.save();
    
    // 半透明水面效果
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.beginPath();
    
    ctx.moveTo(0, 0);
    
    // 绘制波浪线
    for (let x = 0; x < SCREEN_WIDTH; x += 10) {
      const y = Math.sin(x * this.waterWaves.frequency + this.waterWaves.phase) * this.waterWaves.amplitude;
      ctx.lineTo(x, y + 20);
    }
    
    ctx.lineTo(SCREEN_WIDTH, 0);
    ctx.closePath();
    ctx.fill();
    
    ctx.restore();
  }
}