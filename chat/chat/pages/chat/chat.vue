<template>
	<view class="container">
		<canvas 
			v-if="showFireworks" 
			canvas-id="fireworks" 
			class="fireworks-canvas"
		></canvas>

		<view class="nav-bar">
			<view class="status-bar-placeholder"></view>
			
			<view class="nav-content">
				<view class="nav-left btn-active" @click="goBack">
					<uni-icons type="arrow-left" size="24" color="#333"></uni-icons>
				</view>

				<view class="nav-center">
					<text class="nav-title">全员大厅 ({{ onlineCount }}人)</text>
					<view class="online-status" :class="connectionStatus">
						<view class="status-dot"></view>
						<text>{{ statusText }}</text>
					</view>
				</view>
				
				<view class="nav-right"></view>
			</view>
		</view>

		<scroll-view 
			class="chat-scroll" 
			scroll-y 
			:scroll-top="scrollTop" 
			scroll-with-animation="true"
		>
			<view class="scroll-content">
				<view v-if="msgList.length === 0" class="empty-state">
					<text class="empty-emoji">✨</text>
					<text class="empty-text">发送 "77" 召唤烟花~</text>
				</view>

				<view v-for="(msg, index) in msgList" :key="msg.id || index" 
					class="msg-row" 
					:class="isMyMessage(msg.sender_id) ? 'msg-right' : 'msg-left'">
					
					<template v-if="!isMyMessage(msg.sender_id)">
						<image class="avatar" :src="msg.avatar" mode="aspectFill"></image>
						<view class="msg-body">
							<text class="nickname">{{ msg.nickname }}</text>
							<view class="bubble left-bubble">
								<text v-if="msg.type === 'text'">{{ msg.content }}</text>
								<image v-if="msg.type === 'image'" :src="msg.content" mode="widthFix" class="chat-img" @click="previewImg(msg.content)"></image>
							</view>
							<text class="time-stamp">{{ formatTime(msg.create_time) }}</text>
						</view>
					</template>
					
					<template v-else>
						<view class="msg-body align-right">
							<view class="bubble right-bubble" :class="msg.type==='image'?'img-bubble':''">
								<text v-if="msg.type === 'text'">{{ msg.content }}</text>
								<image v-if="msg.type === 'image'" :src="msg.content" mode="widthFix" class="chat-img" @click="previewImg(msg.content)"></image>
							</view>
							<text class="time-stamp">{{ formatTime(msg.create_time) }}</text>
						</view>
						<image class="avatar" :src="myAvatar" mode="aspectFill"></image>
					</template>
				</view>
			</view>
		</scroll-view>

		<view class="footer-input" :class="{ 'disabled-input': connectionStatus !== 'connected' }">
			<view class="tool-btn btn-active" @click="chooseImage">📷</view>
			<input 
				class="input-box" 
				v-model="textMsg" 
				confirm-type="send" 
				@confirm="sendText"
				:disabled="connectionStatus !== 'connected'"
				:placeholder="connectionStatus === 'connected' ? '发送 77 有惊喜...' : '连接中...'" 
			/>
			<view 
				class="send-btn" 
				:class="{ 'can-send': textMsg.length > 0 && connectionStatus === 'connected' }"
				@click="sendText"
			>🚀</view>
		</view>
	</view>
</template>

<script setup>
import { ref, computed, onMounted, nextTick, getCurrentInstance } from 'vue';
import { onUnload } from '@dcloudio/uni-app';

// 引入接口 (注意：不再引入 io，改用 uni 原生 socket)
import { BASE_URL, apiGetMessages, apiUploadFile } from '@/common/api.js';

// --- 数据定义 ---
const textMsg = ref('');
const msgList = ref([]);
const scrollTop = ref(0);
const onlineCount = ref(0);
const connectionStatus = ref('connecting'); // connecting | connected | disconnected | error

// 获取组件实例 (用于 Canvas)
const instance = getCurrentInstance();

const statusText = computed(() => {
	switch (connectionStatus.value) {
		case 'connected': return 'Online';
		case 'disconnected': return '离线';
		case 'connecting': return '连接中...';
		case 'error': return '异常';
		default: return '...';
	}
});

const myId = ref(0);
const myAvatar = ref('');

// 烟花相关
const showFireworks = ref(false);
let fireworksCtx = null;
let particles = [];
let sysInfo = uni.getSystemInfoSync();

onMounted(() => {
	const user = uni.getStorageSync('userInfo');
	if (!user) return uni.redirectTo({ url: '/pages/login/login' });

	myId.value = user.id;
	myAvatar.value = user.avatar;

	initSocket();
	loadHistory();
});

onUnload(() => {
	uni.closeSocket(); // 退出时关闭连接
	particles = [];
	showFireworks.value = false;
});

const goBack = () => uni.reLaunch({ url: '/pages/index/index' });
const isMyMessage = (senderId) => String(senderId) === String(myId.value);
const formatTime = (timeStr) => {
	if (!timeStr) return '';
	const date = new Date(timeStr);
	return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
};

// --- 核心：Uni-app 原生 WebSocket 连接逻辑 ---
const initSocket = () => {
	// 1. 转换协议 http -> ws
	const socketUrl = BASE_URL.replace(/^http/, 'ws');
	console.log("正在连接 WebSocket:", socketUrl);

	// 2. 发起连接
	uni.connectSocket({
		url: socketUrl,
		success: () => console.log('WebSocket 连接请求发送成功'),
		fail: (err) => console.error('WebSocket 连接请求失败', err)
	});

	// 3. 监听打开
	uni.onSocketOpen(() => {
		console.log('✅ WebSocket 连接已打开');
		connectionStatus.value = 'connected';
	});

	// 4. 监听关闭
	uni.onSocketClose(() => {
		console.log('❌ WebSocket 连接已关闭');
		connectionStatus.value = 'disconnected';
	});

	// 5. 监听错误
	uni.onSocketError((err) => {
		console.error('⚠️ WebSocket 报错:', err);
		connectionStatus.value = 'error';
	});

	// 6. 监听消息 (核心)
	uni.onSocketMessage((res) => {
		try {
			// 后端 ws 发送的是 JSON 字符串，需要解析
			const msgObj = JSON.parse(res.data);
			
			// 根据后端定义的 type 字段分发逻辑
			if (msgObj.type === 'update_online_count') {
				onlineCount.value = msgObj.data;
			} 
			else if (msgObj.type === 'receive_group_msg') {
				const msg = msgObj.data;
				msgList.value.push(msg);
				
				// 触发烟花彩蛋
				if (msg.content === '77' && !isMyMessage(msg.sender_id)) {
					triggerFireworks();
				}
				scrollToBottom();
			}
		} catch (e) {
			console.error('消息解析失败:', e);
		}
	});
};

const loadHistory = async () => {
	try {
		const res = await apiGetMessages();
		if (res.code === 200) {
			msgList.value = res.data;
			scrollToBottom();
		}
	} catch (e) { console.error(e); }
};

// --- 发送消息 (适配 ws 后端格式) ---
const sendText = () => {
	if (connectionStatus.value !== 'connected') return uni.showToast({ title: '未连接', icon: 'none' });
	const content = textMsg.value.trim();
	if (!content) return;

	if (content === '77') triggerFireworks();

	// 构造符合后端 ws 要求的 JSON 对象
	const payload = {
		action: 'send_group_msg',
		data: {
			senderId: myId.value,
			msgType: 'text',
			content: content
		}
	};

	uni.sendSocketMessage({
		data: JSON.stringify(payload)
	});

	textMsg.value = '';
};

const chooseImage = () => {
	uni.chooseImage({
		count: 1,
		success: async (res) => {
			uni.showLoading({ title: '发送中' });
			try {
				const data = await apiUploadFile(res.tempFilePaths[0]);
				uni.hideLoading();
				if (data.code === 200) {
					// 图片上传成功后，通过 WebSocket 广播
					const payload = {
						action: 'send_group_msg',
						data: {
							senderId: myId.value,
							msgType: 'image',
							content: data.url
						}
					};
					uni.sendSocketMessage({ data: JSON.stringify(payload) });
				}
			} catch (e) {
				uni.hideLoading();
				uni.showToast({ title: '上传失败', icon: 'none' });
			}
		}
	});
};

const scrollToBottom = () => {
	nextTick(() => { scrollTop.value = 9999999 + Math.random(); });
};
const previewImg = (url) => uni.previewImage({ urls: [url] });

// --- 🎆 烟花特效引擎 ---
const triggerFireworks = () => {
	showFireworks.value = true;
	
	nextTick(() => {
		if (!fireworksCtx) fireworksCtx = uni.createCanvasContext('fireworks', instance);
		
		particles = [];
		for (let i = 0; i < 80; i++) {
			particles.push({
				x: sysInfo.windowWidth / 2, 
				y: sysInfo.windowHeight / 2,
				vx: (Math.random() - 0.5) * 12,
				vy: (Math.random() - 0.5) * 12,
				life: 100,
				color: ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00e5ff'][Math.floor(Math.random() * 6)]
			});
		}
		
		loopFireworks();
		
		// 3秒后停止并隐藏 Canvas
		setTimeout(() => {
			showFireworks.value = false;
			particles = [];
			fireworksCtx = null;
		}, 3000);
	});
};

const loopFireworks = () => {
	if (!showFireworks.value || !fireworksCtx) return;
	
	// 清空画布 (兼容写法: 覆盖透明)
	// fireworksCtx.clearRect(0, 0, sysInfo.windowWidth, sysInfo.windowHeight); 
	
	particles.forEach((p, index) => {
		p.x += p.vx; p.y += p.vy; p.vy += 0.2; p.life--; p.alpha = p.life / 100;
		if (p.life > 0) {
			fireworksCtx.beginPath();
			fireworksCtx.arc(p.x, p.y, 4, 0, 2 * Math.PI);
			fireworksCtx.setFillStyle(p.color);
			fireworksCtx.setGlobalAlpha(p.alpha);
			fireworksCtx.fill();
		} else { particles.splice(index, 1); }
	});
	
	fireworksCtx.draw();
	if (particles.length > 0) setTimeout(loopFireworks, 20);
};
</script>

<style scoped>
/* 全局容器 */
.container {
	height: 100vh;
	background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
	display: flex; flex-direction: column; position: relative;
}

/* 0. 烟花层 (z-index 10, 不遮挡导航) */
.fireworks-canvas {
	position: fixed; top: 0; left: 0; width: 100%; height: 100%;
	z-index: 10; 
	pointer-events: none; /* 确保点击穿透 */
}

/* 1. 顶部导航 (z-index 999) */
.nav-bar {
	position: fixed; top: 0; left: 0; width: 100%;
	z-index: 999;
	background: rgba(255, 255, 255, 0.75);
	backdrop-filter: blur(10px);
	box-shadow: 0 1px 0 rgba(0, 0, 0, 0.05);
}

/* 状态栏占位条 (系统状态栏高度) */
.status-bar-placeholder {
	width: 100%;
	height: var(--status-bar-height);
}

/* 导航内容区 (固定高度 100rpx) */
.nav-content {
	height: 100rpx;
	display: flex; justify-content: space-between; align-items: center;
	padding: 0 20rpx;
}

.nav-left { width: 60rpx; display: flex; align-items: center; }
.nav-right { width: 60rpx; }

.nav-center { display: flex; flex-direction: column; align-items: center; }
.nav-title { font-size: 30rpx; font-weight: bold; color: #333; }

.online-status { font-size: 20rpx; display: flex; align-items: center; margin-top: 4rpx; }
.status-dot { width: 12rpx; height: 12rpx; border-radius: 50%; margin-right: 8rpx; transition: background 0.3s; }
.online-status.connected { color: #00b894; } .online-status.connected .status-dot { background: #00b894; box-shadow: 0 0 10rpx #00b894; }
.online-status.disconnected { color: #ff7675; } .online-status.disconnected .status-dot { background: #ff7675; }
.online-status.connecting { color: #fdcb6e; } .online-status.connecting .status-dot { background: #fdcb6e; animation: pulse 1s infinite; }
.online-status.error { color: #ff7675; } .online-status.error .status-dot { background: #ff7675; }

@keyframes pulse { 0% { opacity: 1; transform: scale(1); } 50% { opacity: 0.5; transform: scale(1.3); } 100% { opacity: 1; transform: scale(1); } }

/* 2. 聊天滚动区 */
.chat-scroll {
	flex: 1; height: 100vh;
	/* 上内边距 = 状态栏 + 导航内容(100rpx) */
	padding-top: calc(100rpx + var(--status-bar-height));
	padding-bottom: 140rpx; 
	box-sizing: border-box;
}
.scroll-content { padding: 30rpx; }

/* 消息样式 */
.msg-row { display: flex; margin-bottom: 40rpx; width: 100%; align-items: flex-start; }
.msg-left { flex-direction: row; justify-content: flex-start; }
.msg-right { flex-direction: row; justify-content: flex-end; }
.avatar { width: 80rpx; height: 80rpx; border-radius: 50%; flex-shrink: 0; background: #ddd; box-shadow: 0 5rpx 10rpx rgba(0, 0, 0, 0.1); }
.msg-body { max-width: 70%; margin: 0 20rpx; display: flex; flex-direction: column; }
.align-right { align-items: flex-end; }
.nickname { font-size: 22rpx; color: #888; margin-bottom: 8rpx; margin-left: 10rpx; }
.time-stamp { font-size: 20rpx; color: #ccc; margin-top: 8rpx; text-align: right; }
.bubble { padding: 22rpx 30rpx; font-size: 30rpx; line-height: 1.5; border-radius: 24rpx; position: relative; word-break: break-all; box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05); }
.left-bubble { background: #fff; color: #333; border-top-left-radius: 4rpx; }
.right-bubble { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: #fff; border-top-right-radius: 4rpx; }
.chat-img { width: 260rpx; border-radius: 12rpx; display: block; }
.empty-state { width: 100%; text-align: center; margin-top: 200rpx; opacity: 0.6; }

/* 3. 底部输入框 (z-index 999) */
.footer-input {
	position: fixed; bottom: 0; left: 0; width: 100%;
	z-index: 999;
	background: rgba(255, 255, 255, 0.85);
	backdrop-filter: blur(15px);
	border-top: 1rpx solid rgba(0, 0, 0, 0.05);
	padding: 20rpx;
	padding-bottom: calc(20rpx + constant(safe-area-inset-bottom));
	padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
	display: flex; align-items: center; box-sizing: border-box;
}

.disabled-input { filter: grayscale(1); opacity: 0.7; pointer-events: none; }
.tool-btn { width: 70rpx; height: 70rpx; display: flex; align-items: center; justify-content: center; font-size: 40rpx; margin-right: 20rpx; }
.input-box { flex: 1; height: 80rpx; background: #fff; border-radius: 40rpx; padding: 0 30rpx; font-size: 30rpx; border: 1rpx solid #eee; }
.send-btn { width: 70rpx; height: 70rpx; margin-left: 20rpx; display: flex; align-items: center; justify-content: center; font-size: 34rpx; background: #eee; border-radius: 50%; color: #999; transition: all 0.3s; }
.can-send { background: #764ba2; color: #fff; box-shadow: 0 5rpx 15rpx rgba(118, 75, 162, 0.3); }
.btn-active:active { transform: scale(0.9); }
</style>