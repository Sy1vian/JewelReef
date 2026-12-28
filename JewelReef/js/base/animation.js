/**
 * 动画基类
 */
export default class Animation {
    constructor() {
      this.visible = true;
      this.x = 0;
      this.y = 0;
      this.width = 0;
      this.height = 0;
      this.frames = 1;
      this.index = 0;
      this.count = 0;
      this.interval = 1;
    }
  
    /**
     * 绘制图像
     * @param {CanvasRenderingContext2D} ctx - Canvas上下文
     * @param {Number} x - X坐标
     * @param {Number} y - Y坐标
     */
    draw(ctx, x, y) {
      if (!this.visible) return;
      
      ctx.drawImage(
        this.img,
        x,
        y,
        this.width,
        this.height
      );
    }
  
    /**
     * 更新动画帧
     */
    update() {
      this.count++;
      
      if (this.count >= this.interval) {
        this.count = 0;
        this.index = (this.index + 1) % this.frames;
      }
    }
  }