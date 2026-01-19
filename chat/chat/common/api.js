// common/api.js

// 🟢【重要】以后只需要改这里的一个 IP 即可全局生效！
// 电脑的局域网 IP (请确保手机和电脑在同一 WiFi 下)
export const BASE_URL = 'http://192.168.31.229:7777';

// 封装基础请求函数 (简化版，支持 Promise)
const request = (url, method, data) => {
	return new Promise((resolve, reject) => {
		uni.request({
			url: BASE_URL + url,
			method: method,
			data: data,
			success: (res) => {
				resolve(res.data);
			},
			fail: (err) => {
				uni.showToast({
					title: '网络请求失败',
					icon: 'none'
				});
				reject(err);
			}
		});
	});
};

// --- 下面是具体的业务接口 ---

// 1. 注册
export const apiRegister = (data) => request('/api/register', 'POST', data);

// 2. 登录
export const apiLogin = (data) => request('/api/login', 'POST', data);

// 3. 获取所有用户列表 (首页用)
export const apiGetUsers = () => request('/api/users', 'GET');

// 4. 获取聊天记录 (聊天页用)
export const apiGetMessages = () => request('/api/messages', 'GET');

// 5. 图片上传 (uni.uploadFile 比较特殊，单独封装一下)
export const apiUploadFile = (filePath) => {
	return new Promise((resolve, reject) => {
		uni.uploadFile({
			url: BASE_URL + '/api/upload',
			filePath: filePath,
			name: 'file',
			success: (uploadRes) => {
				// uploadFile 返回的 data 是字符串，需要 JSON.parse
				const data = JSON.parse(uploadRes.data);
				resolve(data);
			},
			fail: (err) => {
				reject(err);
			}
		});
	});
};