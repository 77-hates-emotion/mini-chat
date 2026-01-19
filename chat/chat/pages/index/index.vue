<template>
	<view class="container">
		<view class="header">
			<view>
				<text class="welcome">Hello,</text>
				<text class="username">{{ myNickname }}</text>
			</view>
			<view class="user-action btn-active" @click="handleLogout">
				<image :src="myAvatar" class="my-avatar"></image>
				<text class="logout-tip">退出登录</text>
			</view>
		</view>

		<view class="lobby-card btn-active" @click="goChat">
			<view class="card-content">
				<text class="card-title">公共聊天大厅 🚀</text>
				<text class="card-desc">点击立即加入全员热聊</text>
				<view class="online-tag">
					<view class="dot"></view> Live
				</view>
			</view>
			<view class="card-bg-circle"></view>
		</view>

		<view class="section-title">
			<text>社区成员</text>
			<text class="count-badge">{{ userList.length }}人</text>
		</view>

		<scroll-view scroll-y class="user-grid-scroll">
			<view class="user-grid">
				<view class="user-item" v-for="(user, index) in userList" :key="user.id"
					:style="{ animationDelay: index * 0.05 + 's' }">
					<image :src="user.avatar" class="u-avatar"></image>
					<text class="u-name">{{ user.nickname }}</text>
				</view>
			</view>
		</scroll-view>
	</view>
</template>

<script setup>
import { ref, onMounted } from 'vue';
// 引入接口
import { apiGetUsers } from '@/common/api.js';

const myNickname = ref('');
const myAvatar = ref('');
const userList = ref([]);

onMounted(() => {
	const user = uni.getStorageSync('userInfo');
	if (!user) return uni.redirectTo({ url: '/pages/login/login' });
	myNickname.value = user.nickname;
	myAvatar.value = user.avatar;

	fetchUsers();
});

// 使用封装后的函数获取列表
const fetchUsers = async () => {
	try {
		const res = await apiGetUsers();
		if (res.code === 200) {
			userList.value = res.data;
		}
	} catch (e) {
		console.error(e);
	}
};

const goChat = () => {
	uni.navigateTo({ url: '/pages/chat/chat' });
};

const handleLogout = () => {
	uni.showModal({
		title: '提示',
		content: '确定要退出当前账号吗？',
		success: function (res) {
			if (res.confirm) {
				uni.removeStorageSync('userInfo');
				uni.reLaunch({ url: '/pages/login/login' });
			}
		}
	});
};
</script>
<style scoped>
.container {
	padding: 40rpx;
	padding-top: 120rpx;
	min-height: 100vh;
	background: #f8f9fd;
	display: flex; flex-direction: column;
}

/* 顶部个人信息 */
.header {
	display: flex; justify-content: space-between; align-items: center;
	margin-bottom: 60rpx;
}
.welcome { font-size: 32rpx; color: #999; display: block; }
.username { font-size: 56rpx; font-weight: 800; color: #333; }

/* 修改了头像区域样式，使其包含退出文字 */
.user-action {
	display: flex;
	flex-direction: column;
	align-items: center;
}
.my-avatar { 
	width: 100rpx; height: 100rpx; 
	border-radius: 50%; 
	border: 4rpx solid #fff; 
	box-shadow: 0 10rpx 20rpx rgba(0,0,0,0.1); 
}
.logout-tip {
	font-size: 22rpx;
	color: #999;
	margin-top: 10rpx;
	text-decoration: underline; /* 加下划线提示可点击 */
}

/* 大厅入口卡片 */
.lobby-card {
	height: 240rpx;
	background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
	border-radius: 40rpx;
	padding: 50rpx;
	position: relative;
	overflow: hidden;
	box-shadow: 0 20rpx 40rpx rgba(118, 75, 162, 0.3);
	margin-bottom: 60rpx;
	display: flex; align-items: center;
}
.card-title { font-size: 44rpx; font-weight: bold; color: #fff; display: block; margin-bottom: 10rpx; z-index: 2; }
.card-desc { font-size: 26rpx; color: rgba(255,255,255,0.8); z-index: 2; }
.online-tag {
	position: absolute; right: 40rpx; top: 40rpx;
	background: rgba(0,0,0,0.2); padding: 10rpx 20rpx; border-radius: 30rpx;
	color: #fff; font-size: 24rpx; display: flex; align-items: center;
}
.dot { width: 12rpx; height: 12rpx; background: #00ff88; border-radius: 50%; margin-right: 10rpx; box-shadow: 0 0 10rpx #00ff88;}

/* 装饰圆圈 */
.card-bg-circle {
	position: absolute; width: 300rpx; height: 300rpx; background: rgba(255,255,255,0.1);
	border-radius: 50%; right: -50rpx; bottom: -100rpx; pointer-events: none;
}

/* 用户列表标题 */
.section-title { display: flex; align-items: center; margin-bottom: 30rpx; }
.section-title text:first-child { font-size: 36rpx; font-weight: bold; color: #333; margin-right: 20rpx; }
.count-badge { background: #e0e5ec; padding: 4rpx 16rpx; border-radius: 20rpx; font-size: 24rpx; color: #666; font-weight: bold; }

/* 用户网格 */
.user-grid-scroll { flex: 1; height: 0; /* 必须设置height:0让flex生效 */ }
.user-grid {
	display: flex; flex-wrap: wrap; justify-content: space-between;
}
.user-item {
	width: 31%; /* 一行3个 */
	background: #fff;
	border-radius: 24rpx;
	padding: 30rpx 0;
	display: flex; flex-direction: column; align-items: center;
	margin-bottom: 25rpx;
	box-shadow: 0 5rpx 15rpx rgba(0,0,0,0.03);
	
	/* 进场动画 */
	opacity: 0;
	animation: popUp 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
}
.u-avatar { width: 80rpx; height: 80rpx; border-radius: 50%; margin-bottom: 16rpx; background: #f0f0f0; }
.u-name { font-size: 26rpx; color: #666; max-width: 80%; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }

@keyframes popUp {
	from { opacity: 0; transform: scale(0.8) translateY(20rpx); }
	to { opacity: 1; transform: scale(1) translateY(0); }
}

.btn-active:active { transform: scale(0.98); }
</style>