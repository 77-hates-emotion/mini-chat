<template>
	<view class="container">
		<view class="card-wrapper" :class="{ 'is-flipped': isFlipped }">
			
			<view class="card-face card-front">
				<view class="header">
					<text class="title">Welcome 77聊天室</text>
					<text class="sub-title">登录你的云聊天</text>
				</view>
				
				<view class="form-item">
					<text class="label">账号</text>
					<input class="input" v-model="form.username" placeholder="请输入账号" placeholder-class="placeholder-style"/>
				</view>
				
				<view class="form-item">
					<text class="label">密码</text>
					<input class="input" v-model="form.password" type="password" placeholder="请输入密码" placeholder-class="placeholder-style"/>
				</view>

				<view class="btn btn-login btn-active" @click="handleLogin">
					<text>立即登录</text>
				</view>

				<view class="footer-link">
					<text @click="toggleFlip">还没有账号？<text class="highlight">去注册</text></text>
				</view>
			</view>

			<view class="card-face card-back">
				<view class="header">
					<text class="title">Join Us</text>
					<text class="sub-title">注册新用户</text>
				</view>
				
				<view class="form-item mb-20">
					<input class="input" v-model="regForm.username" placeholder="设置账号" placeholder-class="placeholder-style"/>
				</view>
				<view class="form-item mb-20">
					<input class="input" v-model="regForm.nickname" placeholder="你的昵称" placeholder-class="placeholder-style"/>
				</view>
				<view class="form-item mb-40">
					<input class="input" v-model="regForm.password" type="password" placeholder="设置密码" placeholder-class="placeholder-style"/>
				</view>
				
				<view class="btn btn-register btn-active" @click="handleRegister">
					<text>确认注册</text>
				</view>
				
				<view class="footer-link">
					<text @click="toggleFlip">已有账号？<text class="highlight">返回登录</text></text>
				</view>
			</view>
		</view>
	</view>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { apiLogin, apiRegister } from '@/common/api.js';

const isFlipped = ref(false);
const form = reactive({ username: '', password: '' });
const regForm = reactive({ username: '', password: '', nickname: '' });

const toggleFlip = () => isFlipped.value = !isFlipped.value;

const handleLogin = async () => {
	if(!form.username || !form.password) return uni.showToast({title:'请输入账号密码', icon:'none'});
	try {
		const res = await apiLogin(form);
		if (res.code === 200) {
			uni.showToast({ title: '登录成功', icon: 'success' });
			uni.setStorageSync('userInfo', res.data);
			setTimeout(() => uni.redirectTo({ url: '/pages/index/index' }), 1000);
		} else {
			uni.showToast({ title: res.msg, icon: 'none' });
		}
	} catch (e) { console.error(e); }
};

const handleRegister = async () => {
	if(!regForm.username || !regForm.password) return uni.showToast({title:'请填写完整', icon:'none'});
	try {
		const res = await apiRegister(regForm);
		if (res.code === 200) {
			uni.showToast({ title: '注册成功', icon: 'none' });
			toggleFlip(); 
		} else {
			uni.showToast({ title: res.msg, icon: 'none' });
		}
	} catch (e) { console.error(e); }
};
</script>

<style scoped>
.container {
	height: 100vh;
	display: flex;
	justify-content: center;
	align-items: center;
	perspective: 1500px;
	padding: 0 40rpx;
}

.card-wrapper {
	width: 100%;
	max-width: 650rpx;
	height: 900rpx;
	position: relative;
	transform-style: preserve-3d;
	transition: transform 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.is-flipped { transform: rotateY(180deg); }

/* --- 核心修复区域 开始 --- */
.card-face {
	position: absolute;
	width: 100%;
	height: 100%;
	/* backface-visibility 很多安卓机支持不好，需要配合 pointer-events */
	backface-visibility: hidden; 
	-webkit-backface-visibility: hidden;
	background: rgba(255, 255, 255, 0.95);
	border-radius: 40rpx;
	padding: 60rpx;
	box-sizing: border-box;
	box-shadow: 0 20rpx 50rpx rgba(0,0,0,0.15);
	display: flex;
	flex-direction: column;
	justify-content: center;
	
	/* 默认让所有面不可点击，单独控制 */
	transition: z-index 0s 0.4s; /* z-index 在动画中间切换 */
}

/* 默认状态：正面在上，可点击；背面在下，不可点击 */
.card-front {
	z-index: 2;
	pointer-events: auto;
}
.card-back {
	transform: rotateY(180deg);
	z-index: 1;
	pointer-events: none; /* 关键：防止背面看不见时还能被点击 */
}

/* 翻转状态：正面在下，不可点击；背面在上，可点击 */
.is-flipped .card-front {
	z-index: 1;
	pointer-events: none; /* 关键：翻转后，正面虽然看不见但还在那里，必须禁点 */
}
.is-flipped .card-back {
	z-index: 2;
	pointer-events: auto; /* 关键：翻转后，背面恢复可点击 */
}
/* --- 核心修复区域 结束 --- */


.header { margin-bottom: 50rpx; text-align: left; }
.title { font-size: 56rpx; font-weight: 800; color: #333; display: block; margin-bottom: 10rpx;}
.sub-title { font-size: 28rpx; color: #999; display: block; letter-spacing: 2rpx; }

.form-item { margin-bottom: 30rpx; width: 100%; }
.label { font-size: 26rpx; color: #666; margin-bottom: 12rpx; display: block; font-weight: bold; margin-left: 10rpx;}

/* 输入框优化 */
.input {
	background: #f0f2f5;
	width: 100%;
	height: 100rpx;
	/* 关键：设置行高与高度一致，防止文字垂直偏移导致看不见 */
	line-height: 100rpx; 
	border-radius: 20rpx;
	padding: 0 30rpx;
	font-size: 30rpx;
	color: #333;
	box-sizing: border-box;
	/* 防止某些浏览器下输入框自带背景色覆盖 */
	background-clip: padding-box;
}
.placeholder-style { color: #bbb; }

.mb-20 { margin-bottom: 20rpx; }
.mb-40 { margin-bottom: 40rpx; }

/* 按钮样式 */
.btn {
	width: 100%;
	height: 100rpx;
	border-radius: 50rpx;
	margin-top: 40rpx;
	display: flex;
	justify-content: center;
	align-items: center;
	font-size: 34rpx;
	font-weight: bold;
	color: #fff;
	letter-spacing: 4rpx;
	box-shadow: 0 10rpx 20rpx rgba(35, 166, 213, 0.3);
	flex-shrink: 0;
}

.btn-login {
	background: linear-gradient(135deg, #23a6d5 0%, #23d5ab 100%);
}

.btn-register {
	background: linear-gradient(135deg, #ff9a9e 0%, #fecfef 99%, #fecfef 100%);
	box-shadow: 0 10rpx 20rpx rgba(255, 154, 158, 0.3);
}

.btn-active:active {
	transform: scale(0.96);
	opacity: 0.9;
}

.footer-link {
	text-align: center;
	margin-top: 40rpx;
	font-size: 26rpx;
	color: #999;
}
.highlight {
	color: #23a6d5;
	font-weight: bold;
	margin-left: 10rpx;
}
</style>