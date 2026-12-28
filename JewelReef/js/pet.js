import Animation from '../base/animation';
import { SCREEN_WIDTH, SCREEN_HEIGHT } from '../render';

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

/**
 * 宠物类，继承自Animation
 */
export default class Pet extends Animation {
  constructor() {
    super();
    // 宠物的属性将在init方法中初始化
  }

  /**
   * 初始化宠物
   * @param {Object} options - 宠物初始化参数
   */
  init(options = {}) {
    this.type = options.type || 'fish';
    this.name = options.name || '小鱼';
    this.level = options.level || 1;
    this.hunger = options.hunger !== undefined ? options.hunger : 80;
    this.happiness = options.happiness !== undefined ? options.happiness : 70;
    this.cleanliness = options.cleanliness !== undefined ? options.cleanliness : 90;
    this.experience = options.experience || 0;

    // 获取宠物配置
    const config = PET_CONFIG[this.type];
    if (!config) {
      console.error('未知宠物类型:', this.type);
      return;
    }

    // 设置宠物尺寸和颜色
    this.width = config.width;
    this.height = config.height;
    this.color = config.color;

    // 设置动画帧
    this.frames = config.frames;
    this.interval = 10; // 动画帧间隔
    this.index = 0; // 当前帧索引
    this.count = 0; // 计数器，用于控制动画播放速度

    // 设置宠物位置和移动
    this.x = Math.random() * (SCREEN_WIDTH - this.width);
    this.y = Math.random() * (SCREEN_HEIGHT * 0.6) + SCREEN_HEIGHT * 0.2;
    this.visible = true;
    this.moveSpeed = PET_MOVE_SPEED * config.speedMultiplier;
    this.direction = Math.random() > 0.5 ? 1 : -1; // 1表示向右，-1表示向左
    this.facingRight = this.direction > 0;
    this.mood = 'normal'; // 心情状态：happy, normal, sad
    
    // 设置随机运动目标
    this.targetX = this.x;
    this.targetY = this.y;
    this.setNewTarget();
  }

  /**
   * 设置新的运动目标
   */
  setNewTarget() {
    // 设置新的目标位置
    this.targetX = Math.random() * (SCREEN_WIDTH - this.width);
    this.targetY = Math.random() * (SCREEN_HEIGHT * 0.6) + SCREEN_HEIGHT * 0.2;
    
    // 根据目标更新方向
    this.direction = this.targetX > this.x ? 1 : -1;
    this.facingRight = this.direction > 0;
  }

  /**
   * 喂食宠物
   * @param {Number} amount - 增加的饱食度
   */
  feed(amount = 20) {
    this.hunger = Math.min(100, this.hunger + amount);
    this.gainExperience(5);
    
    // 更新任务进度
    GameGlobal.databus.updateTaskProgress('feed_pet');
    
    // 设置为开心状态
    this.mood = 'happy';
    setTimeout(() => {
      if (this.mood === 'happy') this.mood = 'normal';
    }, 3000);
  }

  /**
   * 清洁宠物环境
   * @param {Number} amount - 增加的清洁度
   */
  clean(amount = 30) {
    this.cleanliness = Math.min(100, this.cleanliness + amount);
    this.gainExperience(3);
    
    // 更新任务进度
    GameGlobal.databus.updateTaskProgress('clean_tank');
    GameGlobal.databus.updateTaskProgress('clean_master');
  }

  /**
   * 与宠物互动
   * @param {Number} amount - 增加的心情值
   */
  interact(amount = 15) {
    this.happiness = Math.min(100, this.happiness + amount);
    this.gainExperience(4);
    
    // 更新任务进度
    GameGlobal.databus.updateTaskProgress('interact_pet');
    
    // 设置为开心状态
    this.mood = 'happy';
    setTimeout(() => {
      if (this.mood === 'happy') this.mood = 'normal';
    }, 3000);
    
    // 检查快乐饲养员成就
    if (this.happiness >= 100) {
      const happyPetsAchievement = GameGlobal.databus.achievements.find(
        a => a.id === 'happy_pets'
      );
      
      if (happyPetsAchievement && !happyPetsAchievement.completed) {
        const currentHappyPets = GameGlobal.databus.pets.filter(p => p.happiness >= 100).length;
        if (currentHappyPets > happyPetsAchievement.current) {
          GameGlobal.databus.updateTaskProgress('happy_pets', currentHappyPets - happyPetsAchievement.current);
        }
      }
    }
  }

  /**
   * 获得经验值
   * @param {Number} amount - 获得的经验值
   */
  gainExperience(amount) {
    this.experience += amount;
    
    // 检查是否可以升级
    const expRequired = this.getExpRequiredForNextLevel();
    if (this.experience >= expRequired) {
      this.levelUp();
    }
  }

  /**
   * 获取升级所需经验值
   * @returns {Number} - 升级所需经验值
   */
  getExpRequiredForNextLevel() {
    return BASE_EXP_REQUIRED * Math.pow(1.5, this.level - 1);
  }

  /**
   * 升级
   */
  levelUp() {
    this.level += 1;
    
    // 消耗经验值
    this.experience -= this.getExpRequiredForNextLevel();
    
    // 升级时所有属性小幅提升
    this.hunger = Math.min(100, this.hunger + 10);
    this.happiness = Math.min(100, this.happiness + 10);
    this.cleanliness = Math.min(100, this.cleanliness + 10);
  }

  /**
   * 更新宠物状态
   */
  update() {
    // 减少宠物状态值
    this.hunger = Math.max(0, this.hunger - HUNGER_DECREASE_RATE);
    this.happiness = Math.max(0, this.happiness - HAPPINESS_DECREASE_RATE);
    this.cleanliness = Math.max(0, this.cleanliness - CLEANLINESS_DECREASE_RATE);
    
    // 更新心情状态
    this.updateMood();
    
    // 更新宠物运动
    this.updateMovement();
    
    // 更新动画
    this.count++;
    if (this.count >= this.interval) {
      this.count = 0;
      this.index = (this.index + 1) % this.frames;
    }
  }

  /**
   * 更新宠物心情
   */
  updateMood() {
    // 根据宠物状态值更新心情
    const averageState = (this.hunger + this.happiness + this.cleanliness) / 3;
    
    if (this.mood !== 'happy') { // 如果不是由互动触发的开心状态
      if (averageState < 30) {
        this.mood = 'sad';
      } else if (averageState > 70) {
        this.mood = 'happy';
      } else {
        this.mood = 'normal';
      }
    }
  }

  /**
   * 更新宠物移动
   */
  updateMovement() {
    // 检查是否到达目标位置
    const distanceX = this.targetX - this.x;
    const distanceY = this.targetY - this.y;
    const distance = Math.sqrt(distanceX * distanceX + distanceY * distanceY);
    
    // 如果接近目标位置，设置新的目标
    if (distance < 10) {
      this.setNewTarget();
      return;
    }
    
    // 计算移动方向
    const dx = distanceX / distance;
    const dy = distanceY / distance;
    
    // 移动宠物
    this.x += dx * this.moveSpeed;
    this.y += dy * this.moveSpeed;
    
    // 如果宠物接近屏幕边缘，反向移动
    if (this.x < 0 || this.x > SCREEN_WIDTH - this.width) {
      this.direction *= -1;
      this.facingRight = this.direction > 0;
      this.setNewTarget();
    }
  }

  /**
   * 渲染宠物
   * @param {CanvasRenderingContext2D} ctx - Canvas上下文
   */
  render(ctx) {
    if (!this.visible) return;
    
    ctx.save();
    
    // 根据宠物朝向翻转绘制
    if (!this.facingRight) {
      ctx.translate(this.x + this.width, this.y);
      ctx.scale(-1, 1);
      this.drawPet(ctx, 0, 0);
    } else {
      this.drawPet(ctx, this.x, this.y);
    }
    
    // 绘制宠物名称
    ctx.fillStyle = '#ffffff';
    ctx.font = '14px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(this.name, this.x + this.width / 2, this.y - 10);
    
    // 绘制宠物等级
    ctx.fillStyle = '#ffcc00';
    ctx.font = '12px Arial';
    ctx.fillText(`Lv.${this.level}`, this.x + this.width / 2, this.y - 25);
    
    // 绘制宠物心情表情
    this.renderMoodEmoji(ctx);
    
    ctx.restore();
  }

  /**
   * 绘制宠物图形
   * @param {CanvasRenderingContext2D} ctx - Canvas上下文
   * @param {Number} x - X坐标
   * @param {Number} y - Y坐标
   */
  drawPet(ctx, x, y) {
    const animOffset = Math.sin(this.index * Math.PI / 2) * 3;
    
    ctx.fillStyle = this.color;
    
    // 绘制主体
    if (this.type === 'fish' || this.type === 'shark') {
      // 鱼身
      ctx.beginPath();
      ctx.ellipse(
        x + this.width * 0.4,
        y + this.height * 0.5,
        this.width * 0.4,
        this.height * 0.4,
        0, 0, Math.PI * 2
      );
      ctx.fill();
      
      // 尾巴
      ctx.beginPath();
      ctx.moveTo(x + this.width * 0.8, y + this.height * 0.5);
      ctx.lineTo(x + this.width, y + this.height * 0.2 + animOffset);
      ctx.lineTo(x + this.width, y + this.height * 0.8 - animOffset);
      ctx.closePath();
      ctx.fill();
      
      // 眼睛
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(
        x + this.width * 0.2,
        y + this.height * 0.3,
        this.width * 0.06,
        0, Math.PI * 2
      );
      ctx.fill();
      
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.arc(
        x + this.width * 0.2,
        y + this.height * 0.3,
        this.width * 0.03,
        0, Math.PI * 2
      );
      ctx.fill();
    } 
    else if (this.type === 'jellyfish') {
      // 水母头部
      ctx.beginPath();
      ctx.arc(
        x + this.width * 0.5,
        y + this.height * 0.3,
        this.width * 0.4,
        0, Math.PI * 2
      );
      ctx.fill();
      
      // 水母触手
      for (let i = 0; i < 5; i++) {
        const offset = (i - 2) * this.width * 0.15;
        const waveOffset = Math.sin(this.index * Math.PI / 2 + i) * 5;
        
        ctx.beginPath();
        ctx.moveTo(x + this.width * 0.5 + offset, y + this.height * 0.5);
        ctx.quadraticCurveTo(
          x + this.width * 0.5 + offset + waveOffset,
          y + this.height * 0.7,
          x + this.width * 0.5 + offset,
          y + this.height
        );
        ctx.lineWidth = this.width * 0.05;
        ctx.stroke();
      }
    }
    else if (this.type === 'starfish') {
      // 海星
      ctx.beginPath();
      const centerX = x + this.width * 0.5;
      const centerY = y + this.height * 0.5;
      const outerRadius = this.width * 0.4;
      const innerRadius = this.width * 0.2;
      
      ctx.moveTo(centerX, centerY - outerRadius);
      
      for (let i = 0; i < 10; i++) {
        const radius = i % 2 === 0 ? outerRadius : innerRadius;
        const angle = Math.PI / 5 * (i + 1);
        
        ctx.lineTo(
          centerX + radius * Math.sin(angle),
          centerY - radius * Math.cos(angle)
        );
      }
      
      ctx.closePath();
      ctx.fill();
      
      // 眼睛
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(
        centerX - this.width * 0.1,
        centerY - this.height * 0.1,
        this.width * 0.06,
        0, Math.PI * 2
      );
      ctx.fill();
      
      ctx.beginPath();
      ctx.arc(
        centerX + this.width * 0.1,
        centerY - this.height * 0.1,
        this.width * 0.06,
        0, Math.PI * 2
      );
      ctx.fill();
    }
    else if (this.type === 'seal') {
      // 海豹身体
      ctx.beginPath();
      ctx.ellipse(
        x + this.width * 0.5,
        y + this.height * 0.6,
        this.width * 0.4,
        this.height * 0.3,
        0, 0, Math.PI * 2
      );
      ctx.fill();
      
      // 海豹头
      ctx.beginPath();
      ctx.arc(
        x + this.width * 0.5,
        y + this.height * 0.3,
        this.width * 0.3,
        0, Math.PI * 2
      );
      ctx.fill();
      
      // 海豹鳍
      ctx.beginPath();
      ctx.ellipse(
        x + this.width * 0.2,
        y + this.height * 0.6,
        this.width * 0.15,
        this.height * 0.1,
        Math.PI / 4, 0, Math.PI * 2
      );
      ctx.fill();
      
      // 眼睛
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(
        x + this.width * 0.4,
        y + this.height * 0.25,
        this.width * 0.06,
        0, Math.PI * 2
      );
      ctx.fill();
      
      ctx.beginPath();
      ctx.arc(
        x + this.width * 0.6,
        y + this.height * 0.25,
        this.width * 0.06,
        0, Math.PI * 2
      );
      ctx.fill();
      
      // 眼球
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.arc(
        x + this.width * 0.4,
        y + this.height * 0.25,
        this.width * 0.03,
        0, Math.PI * 2
      );
      ctx.fill();
      
      ctx.beginPath();
      ctx.arc(
        x + this.width * 0.6,
        y + this.height * 0.25,
        this.width * 0.03,
        0, Math.PI * 2
      );
      ctx.fill();
      
      // 鼻子
      ctx.beginPath();
      ctx.arc(
        x + this.width * 0.5,
        y + this.height * 0.35,
        this.width * 0.05,
        0, Math.PI * 2
      );
      ctx.fill();
    }
    else {
      // 默认绘制椭圆
      ctx.beginPath();
      ctx.ellipse(
        x + this.width/2,
        y + this.height/2,
        this.width/2,
        this.height/2,
        0, 0, Math.PI * 2
      );
      ctx.fill();
      
      // 眼睛
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(
        x + this.width * 0.3,
        y + this.height * 0.3,
        this.width * 0.1,
        0, Math.PI * 2
      );
      ctx.fill();
      
      ctx.fillStyle = '#000000';
      ctx.beginPath();
      ctx.arc(
        x + this.width * 0.3,
        y + this.height * 0.3,
        this.width * 0.05,
        0, Math.PI * 2
      );
      ctx.fill();
    }
  }

  /**
   * 渲染宠物心情表情
   * @param {CanvasRenderingContext2D} ctx - Canvas上下文
   */
  renderMoodEmoji(ctx) {
    ctx.font = '20px Arial';
    ctx.textAlign = 'center';
    
    let emoji = '';
    switch (this.mood) {
      case 'happy':
        emoji = '😊';
        break;
      case 'normal':
        emoji = '😐';
        break;
      case 'sad':
        emoji = '😢';
        break;
    }
    
    ctx.fillText(emoji, this.x + this.width / 2, this.y - 40);
  }
}