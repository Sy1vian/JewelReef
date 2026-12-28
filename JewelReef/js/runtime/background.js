import { SCREEN_WIDTH, SCREEN_HEIGHT, STATUS_BAR_HEIGHT, BOTTOM_SAFE_HEIGHT } from '../render.js'

/**
 * 游戏背景类
 * 提供游戏背景绘制功能
 */
export default class Background {
  constructor(ctx) {
    this.ctx = ctx
    this.width = SCREEN_WIDTH
    this.height = SCREEN_HEIGHT
    this.statusBarHeight = STATUS_BAR_HEIGHT
    this.bottomSafeHeight = BOTTOM_SAFE_HEIGHT
    
    // 不再加载图片
    // this.bgImg = new Image()
    // this.groundImg = new Image()
    // 水波动画参数
    this.waveOffset = 0
    this.waveSpeed = 0.2
    // 气泡数组
    this.bubbles = []
    // 最大气泡数量
    this.maxBubbles = 15
    // 初始化气泡
    this.initBubbles()

    console.log('背景初始化完成')
  }

  /**
   * 初始化背景资源
   * 返回Promise以便于加载完成后再执行其他操作
   */
  init() {
    return new Promise((resolve) => {
      // 不再加载图片，直接完成初始化
      console.log('使用纯色背景替代图片')
      resolve()
    })
  }

  /**
   * 初始化气泡效果
   */
  initBubbles() {
    for (let i = 0; i < this.maxBubbles; i++) {
      this.createBubble()
    }
  }

  /**
   * 创建一个气泡对象
   */
  createBubble() {
    const bubble = {
      x: Math.random() * this.width,
      y: this.height + Math.random() * 20,
      radius: 2 + Math.random() * 8,
      speed: 0.5 + Math.random() * 2,
      opacity: 0.3 + Math.random() * 0.7
    }
    this.bubbles.push(bubble)
  }

  /**
   * 更新气泡位置
   */
  updateBubbles() {
    for (let i = 0; i < this.bubbles.length; i++) {
      const bubble = this.bubbles[i]
      bubble.y -= bubble.speed
      // 如果气泡超出屏幕，则重新创建
      if (bubble.y < -bubble.radius) {
        this.bubbles[i] = {
          x: Math.random() * this.width,
          y: this.height + Math.random() * 20,
          radius: 2 + Math.random() * 8,
          speed: 0.5 + Math.random() * 2,
          opacity: 0.3 + Math.random() * 0.7
        }
      }
    }
    // 更新水波动画
    this.waveOffset += this.waveSpeed
    if (this.waveOffset > 100) {
      this.waveOffset = 0
    }
  }

  /**
   * 绘制气泡
   */
  renderBubbles() {
    const ctx = this.ctx
    this.bubbles.forEach(bubble => {
      ctx.beginPath()
      ctx.arc(bubble.x, bubble.y, bubble.radius, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(255, 255, 255, ${bubble.opacity})`
      ctx.fill()
      // 添加气泡高光效果
      ctx.beginPath()
      ctx.arc(
        bubble.x - bubble.radius * 0.3,
        bubble.y - bubble.radius * 0.3,
        bubble.radius * 0.2,
        0,
        Math.PI * 2
      )
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'
      ctx.fill()
    })
  }

  /**
   * 绘制水波纹效果
   */
  renderWaterWaves() {
    const ctx = this.ctx
    const gradient = ctx.createLinearGradient(0, this.height * 0.7, 0, this.height)
    gradient.addColorStop(0, 'rgba(0, 120, 215, 0)')
    gradient.addColorStop(1, 'rgba(0, 120, 215, 0.1)')
    
    ctx.fillStyle = gradient
    ctx.beginPath()
    ctx.moveTo(0, this.height * 0.8)
    
    // 创建波浪效果
    for (let x = 0; x <= this.width; x += 20) {
      const y = this.height * 0.8 + Math.sin(x * 0.01 + this.waveOffset * 0.1) * 5
      ctx.lineTo(x, y)
    }
    
    ctx.lineTo(this.width, this.height)
    ctx.lineTo(0, this.height)
    ctx.closePath()
    ctx.fill()
  }

  /**
   * 绘制水族馆底部装饰
   */
  renderGround() {
    const ctx = this.ctx
    // 使用渐变色代替底部图片
    const groundHeight = this.height * 0.12
    const gradient = ctx.createLinearGradient(0, this.height - groundHeight, 0, this.height)
    gradient.addColorStop(0, '#1a6293')
    gradient.addColorStop(1, '#0a3050')
    
    ctx.fillStyle = gradient
    ctx.fillRect(0, this.height - groundHeight, this.width, groundHeight)
    
    // 绘制一些装饰性的小石头和水草
    this.renderDecorations()
  }

  /**
   * 绘制水族馆底部装饰物
   */
  renderDecorations() {
    const ctx = this.ctx
    const groundY = this.height * 0.88
    
    // 绘制几块小石头
    ctx.fillStyle = '#7a8995'
    for (let i = 0; i < 5; i++) {
      ctx.beginPath()
      const rockX = this.width * (0.1 + i * 0.2)
      const rockWidth = this.width * 0.05 + Math.random() * this.width * 0.05
      const rockHeight = this.height * 0.03 + Math.random() * this.height * 0.03
      ctx.ellipse(
        rockX, 
        groundY, 
        rockWidth, 
        rockHeight, 
        0, 
        0, 
        Math.PI * 2
      )
      ctx.fill()
    }
    
    // 绘制几株水草
    for (let i = 0; i < 7; i++) {
      const plantX = this.width * (0.05 + i * 0.15)
      const plantHeight = this.height * (0.08 + Math.random() * 0.06)
      
      // 水草主体
      ctx.beginPath()
      ctx.moveTo(plantX, groundY)
      
      // 随机波浪水草形状
      for (let j = 1; j <= 10; j++) {
        const segmentHeight = plantHeight / 10
        const waveAmount = 5 * Math.sin(j + this.waveOffset * 0.05)
        const xOffset = (j % 2 === 0) ? waveAmount : -waveAmount
        
        ctx.lineTo(
          plantX + xOffset, 
          groundY - j * segmentHeight
        )
      }
      
      ctx.strokeStyle = `rgba(18, 214, 143, ${0.6 + Math.random() * 0.4})`
      ctx.lineWidth = 2 + Math.random() * 3
      ctx.stroke()
    }
  }

  /**
   * 渲染背景
   */
  render() {
    this.updateBubbles()
    
    const ctx = this.ctx
    
    // 清空画布
    ctx.clearRect(0, 0, this.width, this.height)
    
    // 绘制水族馆背景渐变
    const gradient = ctx.createLinearGradient(0, 0, 0, this.height * 0.7)
    gradient.addColorStop(0, '#01579B')  // 深蓝色顶部
    gradient.addColorStop(0.7, '#039BE5') // 中部蓝色
    gradient.addColorStop(1, '#03A9F4')   // 较浅的蓝色底部
    
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, this.width, this.height)
    
    // 绘制水波纹效果
    this.renderWaterWaves()
    
    // 绘制地面
    this.renderGround()
    
    // 绘制气泡
    this.renderBubbles()
    
    // 考虑状态栏显示
    if (this.statusBarHeight > 0) {
      // 在状态栏区域绘制半透明黑色背景
      ctx.fillStyle = 'rgba(0, 0, 0, 0.4)'
      ctx.fillRect(0, 0, this.width, this.statusBarHeight)
    }
  }
} 