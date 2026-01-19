// db.js
const mysql = require('mysql2');

// 创建连接池，比单一连接性能更好
const pool = mysql.createPool({
  host: '119.3.174.168',
  user: 'mini_chats', 
  password: 'eTBAXFF58DMHZAGF', // 【注意】请修改这里的密码！
  database: 'mini_chats',   // 数据库名，需与sql_init.sql一致
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  timezone: '+08:00' // 设置时区为北京时间
});

// 导出 promise 版本的 pool，方便在 app.js 中使用 await
module.exports = pool.promise();