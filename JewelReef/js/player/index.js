/**
 * 玩家类
 * 管理玩家属性、等级和经验值
 */
export default class Player {
    constructor() {
      // 玩家等级
      this.level = 1;
      
      // 玩家经验值
      this.experience = 0;
      
      // 玩家金币
      this.coins = 100;
    }
  
    /**
     * 获取升级所需经验
     * @returns {Number} - 升级所需经验值
     */
    getExpRequired() {
      return 100 * Math.pow(1.5, this.level - 1);
    }
  
    /**
     * 获得经验值
     * @param {Number} amount - 获得的经验值
     */
    gainExp(amount) {
      this.experience += amount;
      
      // 检查是否可以升级
      this.checkLevelUp();
    }
  
    /**
     * 检查并处理升级
     */
    checkLevelUp() {
      const expRequired = this.getExpRequired();
      
      if (this.experience >= expRequired) {
        // 升级
        this.level++;
        
        // 扣除经验值
        this.experience -= expRequired;
        
        // 奖励升级金币
        this.coins += 50 * this.level;
        
        // 递归检查是否可以再次升级
        this.checkLevelUp();
      }
    }
  
    /**
     * 获得金币
     * @param {Number} amount - 获得的金币数量
     */
    gainCoins(amount) {
      this.coins += amount;
    }
  
    /**
     * 消费金币
     * @param {Number} amount - 消费的金币数量
     * @returns {Boolean} - 是否消费成功
     */
    spendCoins(amount) {
      if (this.coins >= amount) {
        this.coins -= amount;
        return true;
      }
      return false;
    }
  }