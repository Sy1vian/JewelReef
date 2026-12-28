import Player from './player/index';
import Background from './runtime/background';
import GameInfo from './runtime/gameinfo';
import Music from './runtime/music';
import DataBus from './databus';
import Pet from './npc/pet';
import Bubble from './runtime/bubble';
import { SCREEN_WIDTH, SCREEN_HEIGHT } from './render';

/**
 * 游戏主函数
 */
export default class Main {
  constructor() {
    console.log('游戏初始化中...');
    
    try {
      // 获取canvas上下文
      const canvas = wx.createCanvas();
      this.ctx = canvas.getContext('2d');
      
      // 初始化数据总线
      this.databus = new DataBus();
      
      // 全局挂载数据总线
      GameGlobal.databus = this.databus;

      // 初始化背景
      this.bg = new Background(this.ctx);
      // 确保背景初始化完成
      this.bg.init().then(() => {
        console.log('背景初始化完成');
      }).catch(err => {
        console.error('背景初始化失败:', err);
      });
      
      // 初始化游戏信息
      this.gameinfo = new GameInfo();
      
      // 初始化玩家
      this.player = new Player();
      
      // 初始化音乐
      this.music = new Music();
      
      // 初始化气泡生成器
      this.bubble = new Bubble();
      
      // 当前游戏状态
      this.currentPage = 'main'; // main, petDetail, shop, tasks
      
      // 绑定事件监听
      this.bindGameInfoEvents();
      
      // 加载游戏数据（先尝试加载，如果没有则初始化）
      this.loadGameData();
      
      // 开始主循环
      this.loop();
      
      // 首次运行，尝试播放背景音乐
      try {
        if (this.music && this.music.playBgm) {
          this.music.playBgm();
        }
      } catch (error) {
        console.error('播放背景音乐失败:', error);
      }
      
      console.log('游戏初始化完成');
    } catch (error) {
      console.error('游戏初始化失败:', error);
    }
  }
  
  /**
   * 绑定游戏界面事件
   */
  bindGameInfoEvents() {
    // 按钮点击事件
    this.gameinfo.on('buttonClick', (buttonName) => {
      // 播放按钮音效
      this.music.playClick();
      
      // 根据按钮名称处理不同操作
      switch (buttonName) {
        case 'feed':
          if (this.currentPage === 'main') {
            this.feedActivePet();
          }
          break;
        case 'clean':
          if (this.currentPage === 'main') {
            this.cleanAquarium();
          }
          break;
        case 'interact':
          if (this.currentPage === 'main') {
            this.interactWithPet();
          }
          break;
        case 'petDetail':
          if (this.currentPage === 'main') {
            this.currentPage = 'petDetail';
          }
          break;
        case 'shop':
          if (this.currentPage === 'main') {
            this.currentPage = 'shop';
          }
          break;
        case 'tasks':
          if (this.currentPage === 'main') {
            this.currentPage = 'tasks';
          }
          break;
        case 'back':
          this.currentPage = 'main';
          break;
      }
    });
    
    // 宠物选择事件
    this.gameinfo.on('petSelect', (index) => {
      if (index >= 0 && index < this.databus.pets.length) {
        this.databus.activePet = index;
      }
    });
    
    // 商店类别选择事件
    this.gameinfo.on('categorySelect', (category) => {
      this.databus.activeCategory = category;
    });
  }
  
  /**
   * 喂食当前选中的宠物
   */
  feedActivePet() {
    const pet = this.databus.pets[this.databus.activePet];
    if (pet) {
      // 播放喂食音效
      this.music.playFeed();
      
      // 喂食宠物
      pet.feed();
      
      // 使用baseSize代替width
      const width = pet.width || pet.baseSize * 2 || 60;
      
      // 添加气泡效果
      this.bubble.addBubble(pet.x + width/2, pet.y - 10);
    }
  }
  
  /**
   * 清洁水族箱
   */
  cleanAquarium() {
    // 播放清洁音效
    this.music.playClean();
    
    // 给所有宠物增加清洁度
    this.databus.pets.forEach(pet => {
      pet.clean();
    });
    
    // 添加多个气泡效果
    for (let i = 0; i < 10; i++) {
      const x = Math.random() * SCREEN_WIDTH;
      const y = Math.random() * SCREEN_HEIGHT;
      this.bubble.addBubble(x, y);
    }
  }
  
  /**
   * 与当前选中的宠物互动
   */
  interactWithPet() {
    const pet = this.databus.pets[this.databus.activePet];
    if (pet) {
      // 播放互动音效
      this.music.playInteract();
      
      // 互动
      pet.interact();
      
      // 使用baseSize代替width和height
      const width = pet.width || pet.baseSize * 2 || 60;
      const height = pet.height || pet.baseSize * 2 || 60;
      
      // 添加气泡效果
      for (let i = 0; i < 5; i++) {
        this.bubble.addBubble(
          pet.x + Math.random() * width,
          pet.y + Math.random() * height
        );
      }
    }
  }
  
  /**
   * 加载游戏数据
   */
  loadGameData() {
    try {
      if (typeof wx === 'undefined' || !wx.getStorageSync) {
        console.warn('wx API不可用，无法加载游戏数据');
        this.initNewGame();
        return;
      }
      
      const savedData = wx.getStorageSync('aquarium_game_data');
      if (savedData) {
        this.databus.load(savedData);
        
        // 确保所有宠物都有正确的ctx引用
        if (this.databus.pets && this.databus.pets.length > 0) {
          this.databus.pets.forEach(pet => {
            if (pet) {
              pet.ctx = this.ctx;
            }
          });
        }
        
        console.log('成功加载游戏数据');
      } else {
        console.log('没有找到保存的游戏数据，初始化新游戏');
        this.initNewGame();
      }
    } catch (e) {
      console.error('加载游戏数据失败:', e);
      this.initNewGame();
    }
  }
  
  /**
   * 初始化新游戏
   */
  initNewGame() {
    // 创建默认宠物 - 确保传递ctx上下文参数
    const defaultPet = new Pet(this.ctx);
    defaultPet.init({ type: 'fish', name: '小鱼儿' });
    
    // 添加到数据总线
    this.databus.pets.push(defaultPet);
    this.databus.activePet = 0;
    
    // 初始化商店物品
    this.databus.initStoreItems();
    
    // 初始化任务系统
    this.databus.initTasks();
  }
  
  /**
   * 保存游戏数据
   */
  saveGameData() {
    try {
      if (typeof wx === 'undefined' || !wx.setStorageSync) {
        console.warn('wx API不可用，无法保存游戏数据');
        return;
      }
      
      wx.setStorageSync('aquarium_game_data', this.databus.export());
      console.log('游戏数据保存成功');
    } catch (e) {
      console.error('保存游戏数据失败:', e);
    }
  }
  
  /**
   * 游戏主循环
   */
  loop() {
    // 更新背景 - 修复方法调用，改用render而不是update
    // this.bg.update();
    
    // 更新气泡
    this.bubble.update();
    
    // 更新宠物
    this.databus.pets.forEach(pet => {
      pet.update();
    });
    
    // 更新任务进度
    this.databus.updateTasks();
    
    // 绘制场景
    this.render();
    
    // 每分钟保存一次游戏数据
    const now = Date.now();
    if (!this.lastSaveTime || now - this.lastSaveTime > 60000) {
      this.saveGameData();
      this.lastSaveTime = now;
    }
    
    // 循环调用
    this.aniId = window.requestAnimationFrame(
      this.loop.bind(this)
    );
  }
  
  /**
   * 游戏渲染函数
   */
  render() {
    // 清空画布
    this.ctx.clearRect(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT);
    
    // 绘制背景
    this.bg.render(this.ctx);
    
    // 根据当前页面绘制不同内容
    switch (this.currentPage) {
      case 'main':
        // 绘制宠物
        this.databus.pets.forEach(pet => {
          pet.render(this.ctx);
        });
        
        // 绘制气泡
        this.bubble.render(this.ctx);
        
        // 绘制主界面UI
        this.gameinfo.renderMainUI(this.ctx, {
          coins: this.databus.coins,
          playerLevel: this.databus.playerLevel,
          pets: this.databus.pets,
          activePet: this.databus.activePet
        });
        break;
        
      case 'petDetail':
        // 绘制宠物详情页面
        const pet = this.databus.pets[this.databus.activePet];
        if (pet) {
          this.gameinfo.renderPetDetailPage(this.ctx, pet);
        }
        break;
        
      case 'shop':
        // 绘制商店页面
        this.gameinfo.renderShopPage(this.ctx, {
          coins: this.databus.coins,
          items: this.databus.storeItems,
          activeCategory: this.databus.activeCategory
        });
        break;
        
      case 'tasks':
        // 绘制任务页面
        this.gameinfo.renderTaskPage(this.ctx, {
          dailyTasks: this.databus.dailyTasks,
          achievements: this.databus.achievements,
          activeTaskType: this.databus.activeTaskType
        });
        break;
    }
  }
} 