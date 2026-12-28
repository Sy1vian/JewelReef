import Pet from './npc/pet';

/**
 * 全局数据管理器
 */
export default class DataBus {
  constructor() {
    this.reset();
  }

  /**
   * 重置游戏数据
   */
  reset() {
    this.coins = 100;
    this.playerLevel = 1;
    this.playerExp = 0;
    this.pets = [];
    this.activePet = 0;
    
    // 商店系统
    this.storeItems = [];
    this.activeCategory = '宠物';
    
    // 任务系统
    this.dailyTasks = [];
    this.achievements = [];
    this.activeTaskType = '每日任务';
    
    // 上次刷新日常任务的日期
    this.lastDailyRefresh = Date.now();
  }

  /**
   * 初始化商店物品
   */
  initStoreItems() {
    // 宠物商品
    this.storeItems = [
      {
        id: 'fish_basic',
        name: '普通小鱼',
        category: '宠物',
        price: 100,
        color: '#FF9900',
        description: '最基础的宠物鱼',
        type: 'fish'
      },
      {
        id: 'jellyfish_basic',
        name: '水母',
        category: '宠物',
        price: 300,
        color: '#FF66CC',
        description: '优雅的水母',
        type: 'jellyfish'
      },
      {
        id: 'shark_basic',
        name: '小鲨鱼',
        category: '宠物',
        price: 500,
        color: '#6699CC',
        description: '活泼的小鲨鱼',
        type: 'shark'
      },
      {
        id: 'starfish_basic',
        name: '海星',
        category: '宠物',
        price: 250,
        color: '#FFCC00', 
        description: '可爱的海星',
        type: 'starfish'
      },
      {
        id: 'seal_basic',
        name: '海豹',
        category: '宠物',
        price: 600,
        color: '#99CCFF',
        description: '聪明的海豹',
        type: 'seal'
      },
      // 食物商品
      {
        id: 'food_basic',
        name: '基础鱼食',
        category: '食物',
        price: 50,
        color: '#CCCC33',
        description: '基础饲料，增加20点饱食度',
        effect: { hunger: 20 }
      },
      {
        id: 'food_premium',
        name: '高级鱼食',
        category: '食物',
        price: 150,
        color: '#FF9933',
        description: '高级饲料，增加40点饱食度，提升5点心情',
        effect: { hunger: 40, happiness: 5 }
      },
      {
        id: 'food_deluxe',
        name: '豪华鱼食',
        category: '食物',
        price: 300,
        color: '#FF3366',
        description: '豪华饲料，全面提升宠物状态',
        effect: { hunger: 60, happiness: 20, cleanliness: 10 }
      },
      // 装饰品
      {
        id: 'decor_coral',
        name: '珊瑚装饰',
        category: '装饰',
        price: 200,
        color: '#FF6666',
        description: '增加水族箱美观度'
      },
      {
        id: 'decor_castle',
        name: '城堡装饰',
        category: '装饰',
        price: 350,
        color: '#CCCCCC',
        description: '宠物喜欢在城堡周围游玩'
      },
      {
        id: 'decor_plants',
        name: '水草装饰',
        category: '装饰',
        price: 180,
        color: '#66CC66',
        description: '增加水族箱自然感'
      }
    ];
  }

  /**
   * 初始化任务系统
   */
  initTasks() {
    // 每日任务
    this.refreshDailyTasks();
    
    // 成就系统
    this.achievements = [
      {
        id: 'pet_collector',
        name: '宠物收藏家',
        description: '收集5种不同的宠物',
        current: 0,
        required: 5,
        completed: false,
        claimed: false,
        rewards: { coins: 500 }
      },
      {
        id: 'feeding_master',
        name: '喂食大师',
        description: '累计喂食宠物100次',
        current: 0,
        required: 100,
        completed: false,
        claimed: false,
        rewards: { coins: 300 }
      },
      {
        id: 'clean_master',
        name: '清洁大师',
        description: '累计清洁水族箱50次',
        current: 0,
        required: 50,
        completed: false,
        claimed: false,
        rewards: { coins: 250 }
      },
      {
        id: 'happy_pets',
        name: '快乐饲养员',
        description: '让3只宠物同时保持100%的快乐度',
        current: 0,
        required: 3,
        completed: false,
        claimed: false,
        rewards: { coins: 400 }
      },
      {
        id: 'pet_leveler',
        name: '培养大师',
        description: '将任意宠物升级到10级',
        current: 0,
        required: 10,
        completed: false,
        claimed: false,
        rewards: { coins: 600 }
      }
    ];
  }

  /**
   * 刷新每日任务
   */
  refreshDailyTasks() {
    this.dailyTasks = [
      {
        id: 'daily_feed',
        name: '日常喂食',
        description: '喂食宠物5次',
        current: 0,
        required: 5,
        completed: false,
        claimed: false,
        rewards: { coins: 50 }
      },
      {
        id: 'daily_clean',
        name: '日常清洁',
        description: '清洁水族箱3次',
        current: 0,
        required: 3,
        completed: false,
        claimed: false,
        rewards: { coins: 30 }
      },
      {
        id: 'daily_interact',
        name: '日常互动',
        description: '与宠物互动10次',
        current: 0,
        required: 10,
        completed: false,
        claimed: false,
        rewards: { coins: 40 }
      }
    ];
    
    // 更新刷新时间
    this.lastDailyRefresh = Date.now();
  }

  /**
   * 更新任务进度
   * @param {String} taskId - 任务ID
   * @param {Number} progress - 进度增量，默认为1
   */
  updateTaskProgress(taskId, progress = 1) {
    // 检查每日任务
    const dailyTask = this.dailyTasks.find(task => task.id === taskId || task.id === `daily_${taskId}`);
    if (dailyTask && !dailyTask.completed) {
      dailyTask.current += progress;
      
      if (dailyTask.current >= dailyTask.required) {
        dailyTask.completed = true;
      }
    }
    
    // 检查成就
    const achievement = this.achievements.find(ach => ach.id === taskId);
    if (achievement && !achievement.completed) {
      achievement.current += progress;
      
      if (achievement.current >= achievement.required) {
        achievement.completed = true;
      }
    }
  }

  /**
   * 更新任务状态
   * 每帧调用，检查是否需要刷新每日任务
   */
  updateTasks() {
    // 检查是否需要刷新每日任务（每24小时刷新）
    const now = Date.now();
    if (now - this.lastDailyRefresh > 24 * 60 * 60 * 1000) {
      this.refreshDailyTasks();
    }
  }

  /**
   * 购买商店物品
   * @param {String} itemId - 物品ID
   * @returns {Boolean} - 购买是否成功
   */
  buyItem(itemId) {
    // 找到要购买的物品
    const item = this.storeItems.find(item => item.id === itemId);
    if (!item) {
      console.error('购买失败：物品不存在', itemId);
      return false;
    }
    
    // 检查金币是否足够
    if (this.coins < item.price) {
      console.log('购买失败：金币不足');
      return false;
    }
    
    // 扣除金币
    this.coins -= item.price;
    
    // 处理不同类型的物品
    if (item.category === '宠物') {
      // 创建新宠物
      const pet = new Pet();
      pet.init({
        type: item.type,
        name: item.name
      });
      
      // 添加宠物到列表
      this.pets.push(pet);
      
      // 更新收集宠物成就
      const petTypes = new Set(this.pets.map(p => p.type));
      const collectorAchievement = this.achievements.find(a => a.id === 'pet_collector');
      if (collectorAchievement) {
        collectorAchievement.current = petTypes.size;
        if (collectorAchievement.current >= collectorAchievement.required) {
          collectorAchievement.completed = true;
        }
      }
    } 
    else if (item.category === '食物') {
      // 喂食当前选中的宠物
      const pet = this.pets[this.activePet];
      if (pet && item.effect) {
        if (item.effect.hunger) {
          pet.hunger = Math.min(100, pet.hunger + item.effect.hunger);
        }
        if (item.effect.happiness) {
          pet.happiness = Math.min(100, pet.happiness + item.effect.happiness);
        }
        if (item.effect.cleanliness) {
          pet.cleanliness = Math.min(100, pet.cleanliness + item.effect.cleanliness);
        }
        
        // 更新喂食任务进度
        this.updateTaskProgress('feed_pet');
      }
    }
    else if (item.category === '装饰') {
      // TODO: 实现装饰品功能
      console.log(`购买了装饰品: ${item.name}`);
    }
    
    return true;
  }

  /**
   * 领取任务奖励
   * @param {String} taskId - 任务ID
   * @param {String} type - 任务类型（'daily' 或 'achievement'）
   * @returns {Boolean} - 领取是否成功
   */
  claimTaskReward(taskId, type) {
    let task;
    
    if (type === 'daily') {
      task = this.dailyTasks.find(t => t.id === taskId);
    } else {
      task = this.achievements.find(t => t.id === taskId);
    }
    
    if (!task) {
      console.error('领取奖励失败：任务不存在', taskId);
      return false;
    }
    
    if (!task.completed || task.claimed) {
      console.log('领取奖励失败：任务未完成或已领取');
      return false;
    }
    
    // 发放奖励
    if (task.rewards) {
      if (task.rewards.coins) {
        this.coins += task.rewards.coins;
      }
    }
    
    // 标记为已领取
    task.claimed = true;
    
    return true;
  }

  /**
   * 导出游戏数据（用于保存）
   * @returns {Object} - 游戏数据对象
   */
  export() {
    // 转换宠物数据为可序列化格式
    const petsData = this.pets.map(pet => ({
      type: pet.type,
      name: pet.name,
      level: pet.level,
      hunger: pet.hunger,
      happiness: pet.happiness,
      cleanliness: pet.cleanliness,
      experience: pet.experience
    }));
    
    return {
      coins: this.coins,
      playerLevel: this.playerLevel,
      playerExp: this.playerExp,
      pets: petsData,
      activePet: this.activePet,
      dailyTasks: this.dailyTasks,
      achievements: this.achievements,
      lastDailyRefresh: this.lastDailyRefresh
    };
  }

  /**
   * 加载游戏数据
   * @param {Object} data - 游戏数据对象
   */
  load(data) {
    this.coins = data.coins || 100;
    this.playerLevel = data.playerLevel || 1;
    this.playerExp = data.playerExp || 0;
    this.activePet = data.activePet || 0;
    this.dailyTasks = data.dailyTasks || [];
    this.achievements = data.achievements || [];
    this.lastDailyRefresh = data.lastDailyRefresh || Date.now();
    
    // 初始化商店物品
    this.initStoreItems();
    
    // 如果没有任务数据，初始化任务系统
    if (!this.dailyTasks.length || !this.achievements.length) {
      this.initTasks();
    }
    
    // 加载宠物数据
    this.pets = [];
    if (data.pets && data.pets.length) {
      data.pets.forEach(petData => {
        // 不传递ctx，这个会在main.js中设置
        const pet = new Pet();
        pet.setData(petData); // 使用setData代替init以保留宠物的所有属性
        this.pets.push(pet);
      });
    } else {
      // 如果没有宠物数据，创建默认宠物
      const defaultPet = new Pet();
      defaultPet.init({ type: 'fish', name: '小鱼儿' });
      this.pets.push(defaultPet);
    }
  }
}
