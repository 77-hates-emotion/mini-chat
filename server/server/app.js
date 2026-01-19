const express = require('express');
const http = require('http');
const WebSocket = require('ws'); // 改用标准 ws 库
const bodyParser = require('body-parser');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('./db'); 

const app = express();
const server = http.createServer(app);

// --- 中间件 ---
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
if (!fs.existsSync('uploads')) fs.mkdirSync('uploads');

// ============================
//       HTTP 接口部分 (保持不变)
// ============================
// 1. 注册
app.post('/api/register', async (req, res) => {
  const { username, password, nickname } = req.body;
  try {
    const avatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`;
    await db.query('INSERT INTO users (username, password, nickname, avatar) VALUES (?, ?, ?, ?)', [username, password, nickname || username, avatar]);
    res.json({ code: 200, msg: '注册成功' });
  } catch (err) { res.json({ code: 500, msg: '账号已存在' }); }
});

// 2. 登录
app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  try {
    const [rows] = await db.query('SELECT * FROM users WHERE username = ? AND password = ?', [username, password]);
    if (rows.length > 0) res.json({ code: 200, msg: '登录成功', data: rows[0] });
    else res.json({ code: 401, msg: '账号或密码错误' });
  } catch (err) { res.json({ code: 500 }); }
});

// 3. 获取历史消息
app.get('/api/messages', async (req, res) => {
  try {
    const sql = `SELECT m.*, u.nickname, u.avatar FROM messages m LEFT JOIN users u ON m.sender_id = u.id ORDER BY m.create_time ASC LIMIT 100`;
    const [rows] = await db.query(sql);
    res.json({ code: 200, data: rows });
  } catch (err) { res.json({ code: 500 }); }
});

// 4. 获取用户列表
app.get('/api/users', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT id, nickname, avatar FROM users ORDER BY id DESC');
    res.json({ code: 200, data: rows });
  } catch (err) { res.json({ code: 500 }); }
});

// 5. 上传
const upload = multer({ storage: multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
}) });

app.post('/api/upload', upload.single('file'), (req, res) => {
  if (!req.file) return res.json({ code: 400 });
  // 注意：这里IP要和你实际的电脑IP一致
  const url = `http://192.168.31.229:7777/uploads/${req.file.filename}`;
  res.json({ code: 200, url: url });
});


// ============================
//    标准 WebSocket 逻辑
// ============================

// 创建 WebSocket 服务器，绑定到同一个 HTTP 端口
const wss = new WebSocket.Server({ server });

// 广播函数：给所有人发消息
const broadcast = (data) => {
  const msgStr = JSON.stringify(data);
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(msgStr);
    }
  });
};

wss.on('connection', (ws) => {
  console.log('⚡ 新的 WebSocket 连接');
  
  // 1. 连接时发送在线人数
  broadcast({
    type: 'update_online_count',
    data: wss.clients.size
  });

  // 2. 监听前端发来的消息
  ws.on('message', async (message) => {
    try {
      const parsed = JSON.parse(message);
      console.log('收到消息:', parsed);

      // 如果是群消息
      if (parsed.action === 'send_group_msg') {
        const { senderId, msgType, content } = parsed.data;

        // 存库
        const insertSql = 'INSERT INTO messages (sender_id, receiver_id, type, content) VALUES (?, 0, ?, ?)';
        const [result] = await db.query(insertSql, [senderId, msgType, content]);

        // 查用户信息
        const [userRows] = await db.query('SELECT nickname, avatar FROM users WHERE id = ?', [senderId]);
        const senderInfo = userRows[0] || { nickname: '未知', avatar: '' };

        // 广播给所有人
        broadcast({
          type: 'receive_group_msg',
          data: {
            id: result.insertId,
            sender_id: senderId,
            nickname: senderInfo.nickname,
            avatar: senderInfo.avatar,
            type: msgType,
            content: content,
            create_time: new Date()
          }
        });
      }

    } catch (e) {
      console.error('消息处理出错', e);
    }
  });

  // 3. 断开连接
  ws.on('close', () => {
    console.log('❌ 连接断开');
    broadcast({ type: 'update_online_count', data: wss.clients.size });
  });
});

// --- 启动服务 ---
server.listen(7777, '0.0.0.0', () => {
  console.log('服务运行在: http://192.168.31.229:7777');
});