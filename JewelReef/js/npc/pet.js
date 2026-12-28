import Animation from '../base/animation';
import { SCREEN_WIDTH, SCREEN_HEIGHT, STATUS_BAR_HEIGHT } from '../render.js';

// 宠物的初始速度
const PET_MOVE_SPEED = 2;
// 宠物状态变化速率 (每帧减少的数值)
const HUNGER_DECREASE_RATE = 0.02;
const HAPPINESS_DECREASE_RATE = 0.01;
const CLEANLINESS_DECREASE_RATE = 0.015;
// 升级所需经验基数
const BASE_EXP_REQUIRED = 100;

// 宠物类型配置
const PET_CONFIG = {
  fish: {
    width: 60,
    height: 40,
    frames: 4,
    color: '#FF9900',
    speedMultiplier: 1.0
  },
  shark: {
    width: 80,
    height: 50,
    frames: 4,
    color: '#6699CC',
    speedMultiplier: 1.2
  },
  jellyfish: {
    width: 50,
    height: 70,
    frames: 3,
    color: '#FF66CC',
    speedMultiplier: 0.8
  },
  starfish: {
    width: 45,
    height: 45,
    frames: 2,
    color: '#FFCC00',
    speedMultiplier: 0.5
  },
  seal: {
    width: 70,
    height: 60,
    frames: 4,
    color: '#99CCFF',
    speedMultiplier: 1.1
  }
};

// 宠物类型
export const PET_TYPES = {
  FISH: 'fish',
  SHARK: 'shark',
  JELLY: 'jellyfish',
  TURTLE: 'turtle',
  OCTOPUS: 'octopus'
}

// 宠物属性初始值
const PET_INIT_PROPS = {
  hunger: 80,      // 饥饿度，最大100
  happiness: 80,   // 开心度，最大100
  cleanliness: 80, // 清洁度，最大100
  health: 100      // 健康度，最大100
}

// 宠物状态更新间隔 (帧)
const STATUS_UPDATE_INTERVAL = 100

/**
 * 宠物类，继承自Animation
 */
export default class Pet extends Animation {
  constructor(ctx, type = PET_TYPES.FISH, name = '小鱼') {
    super();
    this.ctx = ctx;
    this.type = type;
    this.name = name;
    
    // 初始化宠物属性
    this.hunger = PET_INIT_PROPS.hunger;
    this.happiness = PET_INIT_PROPS.happiness;
    this.cleanliness = PET_INIT_PROPS.cleanliness;
    this.health = PET_INIT_PROPS.health;
    this.level = 1;
    this.experience = 0;
    
    // 宠物位置和大小
    this.x = SCREEN_WIDTH / 2;
    this.y = SCREEN_HEIGHT / 2;
    this.scale = 1.0;
    this.baseSize = 30 * this.scale; // 基础大小
    
    // 宠物运动相关变量
    this.speedX = 0.5 + Math.random() * 1;
    this.speedY = 0.2 + Math.random() * 0.5;
    this.directionX = Math.random() > 0.5 ? 1 : -1;
    this.directionY = Math.random() > 0.5 ? 1 : -1;
    this.swimAngle = 0;
    this.swimSpeed = 0.05;
    
    // 动画帧计数器
    this.frame = 0;
    
    console.log(`宠物 ${this.name} (${this.type}) 创建成功`);
  }
  
  /**
   * 初始化宠物
   * @param {Object} data 宠物初始化数据
   */
  init(data = {}) {
    if (!data) return;
    
    // 设置宠物类型和名称
    if (data.type) this.type = data.type;
    if (data.name) this.name = data.name;
    
    // 根据类型设置宽高
    const config = PET_CONFIG[this.type];
    if (config) {
      this.width = config.width * this.scale;
      this.height = config.height * this.scale;
    } else {
      this.width = this.baseSize * 2;
      this.height = this.baseSize;
    }
    
    // 重新初始化宠物位置
    this.x = SCREEN_WIDTH / 2 + (Math.random() * 200 - 100);
    this.y = SCREEN_HEIGHT / 2 + (Math.random() * 200 - 100);
    
    // 重新设置运动参数
    this.speedX = 0.5 + Math.random() * 1;
    this.speedY = 0.2 + Math.random() * 0.5;
    this.directionX = Math.random() > 0.5 ? 1 : -1;
    this.directionY = Math.random() > 0.5 ? 1 : -1;
    
    console.log(`宠物 ${this.name} (${this.type}) 初始化完成`);
    return this;
  }

  /**
   * 获取宠物根据类型的颜色
   * @returns {string} CSS颜色值
   */
  getPetColor() {
    switch(this.type) {
      case PET_TYPES.FISH:
        return '#FF9800'; // 橙色金鱼
      case PET_TYPES.SHARK:
        return '#607D8B'; // 灰蓝色鲨鱼
      case PET_TYPES.JELLY:
        return '#E91E63'; // 粉色水母
      case PET_TYPES.TURTLE:
        return '#4CAF50'; // 绿色乌龟
      case PET_TYPES.OCTOPUS:
        return '#9C27B0'; // 紫色章鱼
      default:
        return '#2196F3'; // 默认蓝色
    }
  }
  
  /**
   * 获取宠物的次要颜色
   * @returns {string} CSS颜色值
   */
  getPetSecondaryColor() {
    switch(this.type) {
      case PET_TYPES.FISH:
        return '#FFD54F'; // 金鱼花纹
      case PET_TYPES.SHARK:
        return '#455A64'; // 鲨鱼暗色
      case PET_TYPES.JELLY:
        return '#F8BBD0'; // 水母透明部分
      case PET_TYPES.TURTLE:
        return '#388E3C'; // 乌龟壳色
      case PET_TYPES.OCTOPUS:
        return '#7B1FA2'; // 章鱼暗色
      default:
        return '#1976D2'; // 默认暗蓝色
    }
  }
  
  /**
   * 绘制金鱼形状
   */
  drawFish(ctx) {
    if (!ctx && this.ctx) {
      ctx = this.ctx;
    }
    
    if (!ctx) {
      console.error('绘制金鱼失败：缺少上下文对象');
      return;
    }
    
    const size = this.baseSize;
    
    ctx.save();
    ctx.translate(this.x, this.y);
    // 根据游动方向翻转
    ctx.scale(this.directionX, 1);
    
    // 鱼身
    ctx.beginPath();
    ctx.ellipse(0, 0, size, size / 2, 0, 0, Math.PI * 2);
    ctx.fillStyle = this.getPetColor();
    ctx.fill();
    
    // 鱼尾
    ctx.beginPath();
    ctx.moveTo(-size, 0);
    ctx.lineTo(-size * 1.5, -size / 2);
    ctx.lineTo(-size * 1.5, size / 2);
    ctx.closePath();
    ctx.fillStyle = this.getPetColor();
    ctx.fill();
    
    // 鱼鳍
    ctx.beginPath();
    ctx.ellipse(0, -size / 2, size / 4, size / 6, 0, 0, Math.PI);
    ctx.fillStyle = this.getPetSecondaryColor();
    ctx.fill();
    
    // 眼睛
    ctx.beginPath();
    ctx.arc(size / 2, 0, size / 6, 0, Math.PI * 2);
    ctx.fillStyle = 'white';
    ctx.fill();
    
    ctx.beginPath();
    ctx.arc(size / 2 + size / 12, 0, size / 12, 0, Math.PI * 2);
    ctx.fillStyle = 'black';
    ctx.fill();
    
    ctx.restore();
  }
  
  /**
   * 绘制鲨鱼形状
   */
  drawShark(ctx) {
    if (!ctx && this.ctx) {
      ctx = this.ctx;
    }
    
    if (!ctx) {
      console.error('绘制鲨鱼失败：缺少上下文对象');
      return;
    }
    
    const size = this.baseSize * 1.5;
    
    ctx.save();
    ctx.translate(this.x, this.y);
    // 根据游动方向翻转
    ctx.scale(this.directionX, 1);
    
    // 鲨鱼身体
    ctx.beginPath();
    ctx.ellipse(0, 0, size, size / 2.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = this.getPetColor();
    ctx.fill();
    
    // 鲨鱼尾巴
    ctx.beginPath();
    ctx.moveTo(-size, 0);
    ctx.lineTo(-size * 1.7, -size / 2);
    ctx.lineTo(-size * 1.7, size / 2);
    ctx.closePath();
    ctx.fillStyle = this.getPetColor();
    ctx.fill();
    
    // 鲨鱼背鳍
    ctx.beginPath();
    ctx.moveTo(0, -size / 2.5);
    ctx.lineTo(size / 4, -size);
    ctx.lineTo(size / 2, -size / 2.5);
    ctx.closePath();
    ctx.fillStyle = this.getPetSecondaryColor();
    ctx.fill();
    
    // 鲨鱼眼睛
    ctx.beginPath();
    ctx.arc(size / 2, -size / 8, size / 8, 0, Math.PI * 2);
    ctx.fillStyle = 'white';
    ctx.fill();
    
    ctx.beginPath();
    ctx.arc(size / 2 + size / 16, -size / 8, size / 16, 0, Math.PI * 2);
    ctx.fillStyle = 'black';
    ctx.fill();
    
    // 鲨鱼嘴
    ctx.beginPath();
    ctx.moveTo(size / 1.5, size / 10);
    ctx.lineTo(size / 1.1, 0);
    ctx.lineTo(size / 1.5, -size / 10);
    ctx.strokeStyle = 'black';
    ctx.lineWidth = 2;
    ctx.stroke();
    
    ctx.restore();
  }
  
  /**
   * 绘制水母形状
   */
  drawJellyfish(ctx) {
    if (!ctx && this.ctx) {
      ctx = this.ctx;
    }
    
    if (!ctx) {
      console.error('绘制水母失败：缺少上下文对象');
      return;
    }
    
    const size = this.baseSize;
    
    ctx.save();
    ctx.translate(this.x, this.y);
    
    // 水母头部
    ctx.beginPath();
    ctx.arc(0, 0, size, 0, Math.PI);
    ctx.closePath();
    ctx.fillStyle = this.getPetColor();
    ctx.fill();
    
    // 水母触手
    const tentacleCount = 5;
    for (let i = 0; i < tentacleCount; i++) {
      const waveOffset = Math.sin(this.frame * 0.1 + i) * 5;
      
      ctx.beginPath();
      ctx.moveTo(-size + (i * size * 2 / tentacleCount), 0);
      
      // 波浪触手
      ctx.quadraticCurveTo(
        -size + (i * size * 2 / tentacleCount) + waveOffset,
        size,
        -size + (i * size * 2 / tentacleCount),
        size * 1.5
      );
      
      ctx.lineWidth = 2;
      ctx.strokeStyle = this.getPetSecondaryColor();
      ctx.stroke();
    }
    
    // 水母透明内部
    ctx.beginPath();
    ctx.arc(0, 0, size * 0.7, 0, Math.PI);
    ctx.closePath();
    ctx.fillStyle = this.getPetSecondaryColor();
    ctx.globalAlpha = 0.5;
    ctx.fill();
    ctx.globalAlpha = 1.0;
    
    ctx.restore();
  }
  
  /**
   * 绘制乌龟形状
   */
  drawTurtle(ctx) {
    if (!ctx && this.ctx) {
      ctx = this.ctx;
    }
    
    if (!ctx) {
      console.error('绘制乌龟失败：缺少上下文对象');
      return;
    }
    
    const size = this.baseSize;
    
    ctx.save();
    ctx.translate(this.x, this.y);
    // 根据游动方向翻转
    ctx.scale(this.directionX, 1);
    
    // 乌龟壳
    ctx.beginPath();
    ctx.ellipse(0, 0, size, size * 0.8, 0, 0, Math.PI * 2);
    ctx.fillStyle = this.getPetColor();
    ctx.fill();
    
    // 壳纹路
    ctx.beginPath();
    ctx.ellipse(0, 0, size * 0.7, size * 0.5, 0, 0, Math.PI * 2);
    ctx.strokeStyle = this.getPetSecondaryColor();
    ctx.lineWidth = 3;
    ctx.stroke();
    
    // 头
    ctx.beginPath();
    ctx.ellipse(size * 0.8, 0, size * 0.3, size * 0.25, 0, 0, Math.PI * 2);
    ctx.fillStyle = this.getPetSecondaryColor();
    ctx.fill();
    
    // 眼睛
    ctx.beginPath();
    ctx.arc(size * 1, -size * 0.1, size * 0.1, 0, Math.PI * 2);
    ctx.fillStyle = 'black';
    ctx.fill();
    
    // 四肢
    const limbs = [
      { x: size * 0.3, y: -size * 0.7, rotation: -0.5 },
      { x: -size * 0.3, y: -size * 0.7, rotation: -2.5 },
      { x: size * 0.3, y: size * 0.7, rotation: 0.5 },
      { x: -size * 0.3, y: size * 0.7, rotation: 2.5 }
    ];
    
    for (const limb of limbs) {
      ctx.save();
      ctx.translate(limb.x, limb.y);
      ctx.rotate(limb.rotation);
      
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 0.25, size * 0.15, 0, 0, Math.PI * 2);
      ctx.fillStyle = this.getPetSecondaryColor();
      ctx.fill();
      
      ctx.restore();
    }
    
    ctx.restore();
  }
  
  /**
   * 绘制章鱼形状
   */
  drawOctopus(ctx) {
    if (!ctx && this.ctx) {
      ctx = this.ctx;
    }
    
    if (!ctx) {
      console.error('绘制章鱼失败：缺少上下文对象');
      return;
    }
    
    const size = this.baseSize;
    
    ctx.save();
    ctx.translate(this.x, this.y);
    
    // 章鱼头部
    ctx.beginPath();
    ctx.arc(0, 0, size, 0, Math.PI * 2);
    ctx.fillStyle = this.getPetColor();
    ctx.fill();
    
    // 章鱼眼睛
    const eyeOffset = size / 2;
    // 左眼
    ctx.beginPath();
    ctx.arc(-eyeOffset, -eyeOffset / 2, size / 4, 0, Math.PI * 2);
    ctx.fillStyle = 'white';
    ctx.fill();
    
    ctx.beginPath();
    ctx.arc(-eyeOffset, -eyeOffset / 2, size / 8, 0, Math.PI * 2);
    ctx.fillStyle = 'black';
    ctx.fill();
    
    // 右眼
    ctx.beginPath();
    ctx.arc(eyeOffset, -eyeOffset / 2, size / 4, 0, Math.PI * 2);
    ctx.fillStyle = 'white';
    ctx.fill();
    
    ctx.beginPath();
    ctx.arc(eyeOffset, -eyeOffset / 2, size / 8, 0, Math.PI * 2);
    ctx.fillStyle = 'black';
    ctx.fill();
    
    // 触手
    const tentacleCount = 8;
    for (let i = 0; i < tentacleCount; i++) {
      const angle = (i / tentacleCount) * Math.PI * 2;
      const waveOffset = Math.sin(this.frame * 0.05 + i) * 10;
      
      ctx.beginPath();
      ctx.moveTo(
        Math.cos(angle) * size,
        Math.sin(angle) * size
      );
      
      // 中间控制点
      const cpX = Math.cos(angle) * (size * 2 + waveOffset);
      const cpY = Math.sin(angle) * (size * 2 + waveOffset);
      
      // 终点
      const endX = Math.cos(angle) * (size * 3);
      const endY = Math.sin(angle) * (size * 3); 
      
      ctx.quadraticCurveTo(cpX, cpY, endX, endY);
      
      ctx.lineWidth = size / 4;
      ctx.lineCap = 'round';
      ctx.strokeStyle = this.getPetSecondaryColor();
      ctx.stroke();
    }
    
    ctx.restore();
  }

  /**
   * 更新宠物状态
   */
  update() {
    this.frame++;
    
    // 定期降低宠物属性值
    if (this.frame % STATUS_UPDATE_INTERVAL === 0) {
      this.hunger = Math.max(0, this.hunger - 1);
      this.happiness = Math.max(0, this.happiness - 1);
      this.cleanliness = Math.max(0, this.cleanliness - 1);
      
      // 当饥饿度、开心度或清洁度过低时，降低健康度
      if (this.hunger < 20 || this.happiness < 20 || this.cleanliness < 20) {
        this.health = Math.max(0, this.health - 1);
      }
    }
    
    // 更新宠物游动动画
    this.swimAngle += this.swimSpeed;
    this.x += this.speedX * this.directionX;
    this.y += Math.sin(this.swimAngle) * this.speedY;
    
    // 宠物在水族馆范围内移动
    const statusBar = STATUS_BAR_HEIGHT || 0;
    const margin = this.baseSize * 1.5; // 避免宠物游到屏幕边缘
    
    // 碰到边界时改变方向
    if (this.x < margin || this.x > SCREEN_WIDTH - margin) {
      this.directionX *= -1;
      this.x = this.x < margin ? margin : SCREEN_WIDTH - margin;
    }
    
    // 限制垂直移动范围，考虑状态栏
    const minY = statusBar + margin;
    const maxY = SCREEN_HEIGHT - margin;
    
    if (this.y < minY || this.y > maxY) {
      this.directionY *= -1;
      this.y = this.y < minY ? minY : maxY;
    }
  }

  /**
   * 渲染宠物
   */
  render(ctx) {
    // 如果没有传入ctx，则使用实例的ctx
    if (!ctx) {
      if (!this.ctx) {
        console.error('无法渲染宠物，缺少上下文对象');
        return;
      }
      ctx = this.ctx;
    }
    
    try {
      switch(this.type) {
        case PET_TYPES.FISH:
          this.drawFish(ctx);
          break;
        case PET_TYPES.SHARK:
          this.drawShark(ctx);
          break;
        case PET_TYPES.JELLY:
          this.drawJellyfish(ctx);
          break;
        case PET_TYPES.TURTLE:
          this.drawTurtle(ctx);
          break;
        case PET_TYPES.OCTOPUS:
          this.drawOctopus(ctx);
          break;
        default:
          this.drawFish(ctx); // 默认绘制鱼类
      }
      
      // 绘制宠物名称
      ctx.font = '14px Arial';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'white';
      ctx.strokeStyle = 'black';
      ctx.lineWidth = 3;
      ctx.strokeText(this.name, this.x, this.y - this.baseSize - 10);
      ctx.fillText(this.name, this.x, this.y - this.baseSize - 10);
    } catch (error) {
      console.error('渲染宠物时发生错误:', error);
    }
  }

  /**
   * 喂食宠物
   * @returns {boolean} 是否喂食成功
   */
  feed() {
    if (this.hunger >= 100) return false;
    
    this.hunger = Math.min(100, this.hunger + 20);
    this.experience += 5;
    
    return true;
  }

  /**
   * 与宠物互动，提高开心度
   * @returns {boolean} 是否互动成功
   */
  interact() {
    return this.play(); // 使用已有的play方法作为互动
  }

  /**
   * 与宠物互动，提高开心度
   * @returns {boolean} 是否互动成功
   */
  play() {
    if (this.happiness >= 100) return false;
    
    this.happiness = Math.min(100, this.happiness + 20);
    this.experience += 5;
    
    return true;
  }

  /**
   * 清洁宠物
   * @returns {boolean} 是否清洁成功
   */
  clean() {
    if (this.cleanliness >= 100) return false;
    
    this.cleanliness = Math.min(100, this.cleanliness + 20);
    this.experience += 5;
    
    return true;
  }

  /**
   * 检查宠物是否可以升级
   * @returns {boolean} 是否可以升级
   */
  canLevelUp() {
    return this.experience >= this.level * 100;
  }

  /**
   * 升级宠物
   * @returns {boolean} 是否升级成功
   */
  levelUp() {
    if (!this.canLevelUp()) return false;
    
    this.level += 1;
    this.experience -= (this.level - 1) * 100;
    
    // 升级时增加基础大小
    this.baseSize += 5;
    
    return true;
  }

  /**
   * 获取宠物状态数据
   * @returns {Object} 宠物状态数据
   */
  getStatus() {
    return {
      name: this.name,
      type: this.type,
      hunger: this.hunger,
      happiness: this.happiness,
      cleanliness: this.cleanliness,
      health: this.health,
      level: this.level,
      experience: this.experience
    };
  }

  /**
   * 设置宠物数据
   * @param {Object} data 宠物数据
   */
  setData(data) {
    if (!data) return;
    
    this.name = data.name || this.name;
    this.type = data.type || this.type;
    this.hunger = data.hunger ?? this.hunger;
    this.happiness = data.happiness ?? this.happiness;
    this.cleanliness = data.cleanliness ?? this.cleanliness;
    this.health = data.health ?? this.health;
    this.level = data.level || this.level;
    this.experience = data.experience || this.experience;
    
    // 更新大小
    this.baseSize = 30 + (this.level - 1) * 5;
    
    // 根据类型设置宽高
    const config = PET_CONFIG[this.type];
    if (config) {
      this.width = config.width * this.scale;
      this.height = config.height * this.scale;
    } else {
      this.width = this.baseSize * 2;
      this.height = this.baseSize;
    }
  }

  /**
   * 获取下一级所需经验
   * @returns {number} 下一级所需经验
   */
  getExpRequiredForNextLevel() {
    return BASE_EXP_REQUIRED * Math.pow(1.5, this.level - 1);
  }
} 