/**
 * 轻量级事件发射器
 */
export default class Emitter {
    constructor() {
      this.events = {};
    }
  
    /**
     * 添加事件监听器
     * @param {String} event - 事件名称
     * @param {Function} callback - 回调函数
     * @param {Object} ctx - 上下文对象
     * @returns {Object} - 当前实例，用于链式调用
     */
    on(event, callback, ctx) {
      if (typeof callback !== 'function') {
        console.error('事件回调必须是函数');
        return this;
      }
      
      this.events[event] = this.events[event] || [];
      this.events[event].push({
        callback,
        ctx: ctx || this
      });
      
      return this;
    }
  
    /**
     * 移除事件监听器
     * @param {String} event - 事件名称
     * @param {Function} callback - 回调函数
     * @returns {Object} - 当前实例，用于链式调用
     */
    off(event, callback) {
      if (!this.events[event]) return this;
      
      // 如果没有提供回调，移除所有该事件的监听器
      if (!callback) {
        delete this.events[event];
        return this;
      }
      
      // 移除特定回调的监听器
      this.events[event] = this.events[event].filter(
        item => item.callback !== callback
      );
      
      return this;
    }
  
    /**
     * 触发事件
     * @param {String} event - 事件名称
     * @param {...any} args - 传递给回调的参数
     * @returns {Object} - 当前实例，用于链式调用
     */
    emit(event, ...args) {
      if (!this.events[event]) return this;
      
      const listeners = this.events[event].slice();
      
      for (const listener of listeners) {
        listener.callback.apply(listener.ctx, args);
      }
      
      return this;
    }
  
    /**
     * 添加一次性事件监听器
     * @param {String} event - 事件名称
     * @param {Function} callback - 回调函数
     * @param {Object} ctx - 上下文对象
     * @returns {Object} - 当前实例，用于链式调用
     */
    once(event, callback, ctx) {
      const onceCallback = (...args) => {
        this.off(event, onceCallback);
        callback.apply(ctx || this, args);
      };
      
      return this.on(event, onceCallback, ctx);
    }
  }