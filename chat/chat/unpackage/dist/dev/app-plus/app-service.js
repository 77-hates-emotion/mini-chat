if (typeof Promise !== "undefined" && !Promise.prototype.finally) {
  Promise.prototype.finally = function(callback) {
    const promise = this.constructor;
    return this.then(
      (value) => promise.resolve(callback()).then(() => value),
      (reason) => promise.resolve(callback()).then(() => {
        throw reason;
      })
    );
  };
}
;
if (typeof uni !== "undefined" && uni && uni.requireGlobal) {
  const global = uni.requireGlobal();
  ArrayBuffer = global.ArrayBuffer;
  Int8Array = global.Int8Array;
  Uint8Array = global.Uint8Array;
  Uint8ClampedArray = global.Uint8ClampedArray;
  Int16Array = global.Int16Array;
  Uint16Array = global.Uint16Array;
  Int32Array = global.Int32Array;
  Uint32Array = global.Uint32Array;
  Float32Array = global.Float32Array;
  Float64Array = global.Float64Array;
  BigInt64Array = global.BigInt64Array;
  BigUint64Array = global.BigUint64Array;
}
;
if (uni.restoreGlobal) {
  uni.restoreGlobal(Vue, weex, plus, setTimeout, clearTimeout, setInterval, clearInterval);
}
(function(vue) {
  "use strict";
  const ON_UNLOAD = "onUnload";
  function formatAppLog(type, filename, ...args) {
    if (uni.__log__) {
      uni.__log__(type, filename, ...args);
    } else {
      console[type].apply(console, [...args, filename]);
    }
  }
  function resolveEasycom(component, easycom) {
    return typeof component === "string" ? easycom : component;
  }
  const createLifeCycleHook = (lifecycle, flag = 0) => (hook, target = vue.getCurrentInstance()) => {
    !vue.isInSSRComponentSetup && vue.injectHook(lifecycle, hook, target);
  };
  const onUnload = /* @__PURE__ */ createLifeCycleHook(
    ON_UNLOAD,
    2
    /* HookFlags.PAGE */
  );
  const BASE_URL = "http://192.168.31.229:7777";
  const request = (url, method, data) => {
    return new Promise((resolve, reject) => {
      uni.request({
        url: BASE_URL + url,
        method,
        data,
        success: (res) => {
          resolve(res.data);
        },
        fail: (err) => {
          uni.showToast({
            title: "网络请求失败",
            icon: "none"
          });
          reject(err);
        }
      });
    });
  };
  const apiRegister = (data) => request("/api/register", "POST", data);
  const apiLogin = (data) => request("/api/login", "POST", data);
  const apiGetUsers = () => request("/api/users", "GET");
  const apiGetMessages = () => request("/api/messages", "GET");
  const apiUploadFile = (filePath) => {
    return new Promise((resolve, reject) => {
      uni.uploadFile({
        url: BASE_URL + "/api/upload",
        filePath,
        name: "file",
        success: (uploadRes) => {
          const data = JSON.parse(uploadRes.data);
          resolve(data);
        },
        fail: (err) => {
          reject(err);
        }
      });
    });
  };
  const _export_sfc = (sfc, props) => {
    const target = sfc.__vccOpts || sfc;
    for (const [key, val] of props) {
      target[key] = val;
    }
    return target;
  };
  const _sfc_main$4 = {
    __name: "index",
    setup(__props, { expose: __expose }) {
      __expose();
      const myNickname = vue.ref("");
      const myAvatar = vue.ref("");
      const userList = vue.ref([]);
      vue.onMounted(() => {
        const user = uni.getStorageSync("userInfo");
        if (!user)
          return uni.redirectTo({ url: "/pages/login/login" });
        myNickname.value = user.nickname;
        myAvatar.value = user.avatar;
        fetchUsers();
      });
      const fetchUsers = async () => {
        try {
          const res = await apiGetUsers();
          if (res.code === 200) {
            userList.value = res.data;
          }
        } catch (e) {
          formatAppLog("error", "at pages/index/index.vue:68", e);
        }
      };
      const goChat = () => {
        uni.navigateTo({ url: "/pages/chat/chat" });
      };
      const handleLogout = () => {
        uni.showModal({
          title: "提示",
          content: "确定要退出当前账号吗？",
          success: function(res) {
            if (res.confirm) {
              uni.removeStorageSync("userInfo");
              uni.reLaunch({ url: "/pages/login/login" });
            }
          }
        });
      };
      const __returned__ = { myNickname, myAvatar, userList, fetchUsers, goChat, handleLogout, ref: vue.ref, onMounted: vue.onMounted, get apiGetUsers() {
        return apiGetUsers;
      } };
      Object.defineProperty(__returned__, "__isScriptSetup", { enumerable: false, value: true });
      return __returned__;
    }
  };
  function _sfc_render$3(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "container" }, [
      vue.createElementVNode("view", { class: "header" }, [
        vue.createElementVNode("view", null, [
          vue.createElementVNode("text", { class: "welcome" }, "Hello,"),
          vue.createElementVNode(
            "text",
            { class: "username" },
            vue.toDisplayString($setup.myNickname),
            1
            /* TEXT */
          )
        ]),
        vue.createElementVNode("view", {
          class: "user-action btn-active",
          onClick: $setup.handleLogout
        }, [
          vue.createElementVNode("image", {
            src: $setup.myAvatar,
            class: "my-avatar"
          }, null, 8, ["src"]),
          vue.createElementVNode("text", { class: "logout-tip" }, "退出登录")
        ])
      ]),
      vue.createElementVNode("view", {
        class: "lobby-card btn-active",
        onClick: $setup.goChat
      }, [
        vue.createElementVNode("view", { class: "card-content" }, [
          vue.createElementVNode("text", { class: "card-title" }, "公共聊天大厅 🚀"),
          vue.createElementVNode("text", { class: "card-desc" }, "点击立即加入全员热聊"),
          vue.createElementVNode("view", { class: "online-tag" }, [
            vue.createElementVNode("view", { class: "dot" }),
            vue.createTextVNode(" Live ")
          ])
        ]),
        vue.createElementVNode("view", { class: "card-bg-circle" })
      ]),
      vue.createElementVNode("view", { class: "section-title" }, [
        vue.createElementVNode("text", null, "社区成员"),
        vue.createElementVNode(
          "text",
          { class: "count-badge" },
          vue.toDisplayString($setup.userList.length) + "人",
          1
          /* TEXT */
        )
      ]),
      vue.createElementVNode("scroll-view", {
        "scroll-y": "",
        class: "user-grid-scroll"
      }, [
        vue.createElementVNode("view", { class: "user-grid" }, [
          (vue.openBlock(true), vue.createElementBlock(
            vue.Fragment,
            null,
            vue.renderList($setup.userList, (user, index) => {
              return vue.openBlock(), vue.createElementBlock(
                "view",
                {
                  class: "user-item",
                  key: user.id,
                  style: vue.normalizeStyle({ animationDelay: index * 0.05 + "s" })
                },
                [
                  vue.createElementVNode("image", {
                    src: user.avatar,
                    class: "u-avatar"
                  }, null, 8, ["src"]),
                  vue.createElementVNode(
                    "text",
                    { class: "u-name" },
                    vue.toDisplayString(user.nickname),
                    1
                    /* TEXT */
                  )
                ],
                4
                /* STYLE */
              );
            }),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ])
    ]);
  }
  const PagesIndexIndex = /* @__PURE__ */ _export_sfc(_sfc_main$4, [["render", _sfc_render$3], ["__scopeId", "data-v-1cf27b2a"], ["__file", "D:/Users/11972/Desktop/project/chat/chat/pages/index/index.vue"]]);
  const _sfc_main$3 = {
    __name: "login",
    setup(__props, { expose: __expose }) {
      __expose();
      const isFlipped = vue.ref(false);
      const form = vue.reactive({ username: "", password: "" });
      const regForm = vue.reactive({ username: "", password: "", nickname: "" });
      const toggleFlip = () => isFlipped.value = !isFlipped.value;
      const handleLogin = async () => {
        if (!form.username || !form.password)
          return uni.showToast({ title: "请输入账号密码", icon: "none" });
        try {
          const res = await apiLogin(form);
          if (res.code === 200) {
            uni.showToast({ title: "登录成功", icon: "success" });
            uni.setStorageSync("userInfo", res.data);
            setTimeout(() => uni.redirectTo({ url: "/pages/index/index" }), 1e3);
          } else {
            uni.showToast({ title: res.msg, icon: "none" });
          }
        } catch (e) {
          formatAppLog("error", "at pages/login/login.vue:79", e);
        }
      };
      const handleRegister = async () => {
        if (!regForm.username || !regForm.password)
          return uni.showToast({ title: "请填写完整", icon: "none" });
        try {
          const res = await apiRegister(regForm);
          if (res.code === 200) {
            uni.showToast({ title: "注册成功", icon: "none" });
            toggleFlip();
          } else {
            uni.showToast({ title: res.msg, icon: "none" });
          }
        } catch (e) {
          formatAppLog("error", "at pages/login/login.vue:92", e);
        }
      };
      const __returned__ = { isFlipped, form, regForm, toggleFlip, handleLogin, handleRegister, ref: vue.ref, reactive: vue.reactive, get apiLogin() {
        return apiLogin;
      }, get apiRegister() {
        return apiRegister;
      } };
      Object.defineProperty(__returned__, "__isScriptSetup", { enumerable: false, value: true });
      return __returned__;
    }
  };
  function _sfc_render$2(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock("view", { class: "container" }, [
      vue.createElementVNode(
        "view",
        {
          class: vue.normalizeClass(["card-wrapper", { "is-flipped": $setup.isFlipped }])
        },
        [
          vue.createElementVNode("view", { class: "card-face card-front" }, [
            vue.createElementVNode("view", { class: "header" }, [
              vue.createElementVNode("text", { class: "title" }, "Welcome 77聊天室"),
              vue.createElementVNode("text", { class: "sub-title" }, "登录你的云聊天")
            ]),
            vue.createElementVNode("view", { class: "form-item" }, [
              vue.createElementVNode("text", { class: "label" }, "账号"),
              vue.withDirectives(vue.createElementVNode(
                "input",
                {
                  class: "input",
                  "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => $setup.form.username = $event),
                  placeholder: "请输入账号",
                  "placeholder-class": "placeholder-style"
                },
                null,
                512
                /* NEED_PATCH */
              ), [
                [vue.vModelText, $setup.form.username]
              ])
            ]),
            vue.createElementVNode("view", { class: "form-item" }, [
              vue.createElementVNode("text", { class: "label" }, "密码"),
              vue.withDirectives(vue.createElementVNode(
                "input",
                {
                  class: "input",
                  "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => $setup.form.password = $event),
                  type: "password",
                  placeholder: "请输入密码",
                  "placeholder-class": "placeholder-style"
                },
                null,
                512
                /* NEED_PATCH */
              ), [
                [vue.vModelText, $setup.form.password]
              ])
            ]),
            vue.createElementVNode("view", {
              class: "btn btn-login btn-active",
              onClick: $setup.handleLogin
            }, [
              vue.createElementVNode("text", null, "立即登录")
            ]),
            vue.createElementVNode("view", { class: "footer-link" }, [
              vue.createElementVNode("text", { onClick: $setup.toggleFlip }, [
                vue.createTextVNode("还没有账号？"),
                vue.createElementVNode("text", { class: "highlight" }, "去注册")
              ])
            ])
          ]),
          vue.createElementVNode("view", { class: "card-face card-back" }, [
            vue.createElementVNode("view", { class: "header" }, [
              vue.createElementVNode("text", { class: "title" }, "Join Us"),
              vue.createElementVNode("text", { class: "sub-title" }, "注册新用户")
            ]),
            vue.createElementVNode("view", { class: "form-item mb-20" }, [
              vue.withDirectives(vue.createElementVNode(
                "input",
                {
                  class: "input",
                  "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => $setup.regForm.username = $event),
                  placeholder: "设置账号",
                  "placeholder-class": "placeholder-style"
                },
                null,
                512
                /* NEED_PATCH */
              ), [
                [vue.vModelText, $setup.regForm.username]
              ])
            ]),
            vue.createElementVNode("view", { class: "form-item mb-20" }, [
              vue.withDirectives(vue.createElementVNode(
                "input",
                {
                  class: "input",
                  "onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => $setup.regForm.nickname = $event),
                  placeholder: "你的昵称",
                  "placeholder-class": "placeholder-style"
                },
                null,
                512
                /* NEED_PATCH */
              ), [
                [vue.vModelText, $setup.regForm.nickname]
              ])
            ]),
            vue.createElementVNode("view", { class: "form-item mb-40" }, [
              vue.withDirectives(vue.createElementVNode(
                "input",
                {
                  class: "input",
                  "onUpdate:modelValue": _cache[4] || (_cache[4] = ($event) => $setup.regForm.password = $event),
                  type: "password",
                  placeholder: "设置密码",
                  "placeholder-class": "placeholder-style"
                },
                null,
                512
                /* NEED_PATCH */
              ), [
                [vue.vModelText, $setup.regForm.password]
              ])
            ]),
            vue.createElementVNode("view", {
              class: "btn btn-register btn-active",
              onClick: $setup.handleRegister
            }, [
              vue.createElementVNode("text", null, "确认注册")
            ]),
            vue.createElementVNode("view", { class: "footer-link" }, [
              vue.createElementVNode("text", { onClick: $setup.toggleFlip }, [
                vue.createTextVNode("已有账号？"),
                vue.createElementVNode("text", { class: "highlight" }, "返回登录")
              ])
            ])
          ])
        ],
        2
        /* CLASS */
      )
    ]);
  }
  const PagesLoginLogin = /* @__PURE__ */ _export_sfc(_sfc_main$3, [["render", _sfc_render$2], ["__scopeId", "data-v-e4e4508d"], ["__file", "D:/Users/11972/Desktop/project/chat/chat/pages/login/login.vue"]]);
  const fontData = [
    {
      "font_class": "arrow-down",
      "unicode": ""
    },
    {
      "font_class": "arrow-left",
      "unicode": ""
    },
    {
      "font_class": "arrow-right",
      "unicode": ""
    },
    {
      "font_class": "arrow-up",
      "unicode": ""
    },
    {
      "font_class": "auth",
      "unicode": ""
    },
    {
      "font_class": "auth-filled",
      "unicode": ""
    },
    {
      "font_class": "back",
      "unicode": ""
    },
    {
      "font_class": "bars",
      "unicode": ""
    },
    {
      "font_class": "calendar",
      "unicode": ""
    },
    {
      "font_class": "calendar-filled",
      "unicode": ""
    },
    {
      "font_class": "camera",
      "unicode": ""
    },
    {
      "font_class": "camera-filled",
      "unicode": ""
    },
    {
      "font_class": "cart",
      "unicode": ""
    },
    {
      "font_class": "cart-filled",
      "unicode": ""
    },
    {
      "font_class": "chat",
      "unicode": ""
    },
    {
      "font_class": "chat-filled",
      "unicode": ""
    },
    {
      "font_class": "chatboxes",
      "unicode": ""
    },
    {
      "font_class": "chatboxes-filled",
      "unicode": ""
    },
    {
      "font_class": "chatbubble",
      "unicode": ""
    },
    {
      "font_class": "chatbubble-filled",
      "unicode": ""
    },
    {
      "font_class": "checkbox",
      "unicode": ""
    },
    {
      "font_class": "checkbox-filled",
      "unicode": ""
    },
    {
      "font_class": "checkmarkempty",
      "unicode": ""
    },
    {
      "font_class": "circle",
      "unicode": ""
    },
    {
      "font_class": "circle-filled",
      "unicode": ""
    },
    {
      "font_class": "clear",
      "unicode": ""
    },
    {
      "font_class": "close",
      "unicode": ""
    },
    {
      "font_class": "closeempty",
      "unicode": ""
    },
    {
      "font_class": "cloud-download",
      "unicode": ""
    },
    {
      "font_class": "cloud-download-filled",
      "unicode": ""
    },
    {
      "font_class": "cloud-upload",
      "unicode": ""
    },
    {
      "font_class": "cloud-upload-filled",
      "unicode": ""
    },
    {
      "font_class": "color",
      "unicode": ""
    },
    {
      "font_class": "color-filled",
      "unicode": ""
    },
    {
      "font_class": "compose",
      "unicode": ""
    },
    {
      "font_class": "contact",
      "unicode": ""
    },
    {
      "font_class": "contact-filled",
      "unicode": ""
    },
    {
      "font_class": "down",
      "unicode": ""
    },
    {
      "font_class": "bottom",
      "unicode": ""
    },
    {
      "font_class": "download",
      "unicode": ""
    },
    {
      "font_class": "download-filled",
      "unicode": ""
    },
    {
      "font_class": "email",
      "unicode": ""
    },
    {
      "font_class": "email-filled",
      "unicode": ""
    },
    {
      "font_class": "eye",
      "unicode": ""
    },
    {
      "font_class": "eye-filled",
      "unicode": ""
    },
    {
      "font_class": "eye-slash",
      "unicode": ""
    },
    {
      "font_class": "eye-slash-filled",
      "unicode": ""
    },
    {
      "font_class": "fire",
      "unicode": ""
    },
    {
      "font_class": "fire-filled",
      "unicode": ""
    },
    {
      "font_class": "flag",
      "unicode": ""
    },
    {
      "font_class": "flag-filled",
      "unicode": ""
    },
    {
      "font_class": "folder-add",
      "unicode": ""
    },
    {
      "font_class": "folder-add-filled",
      "unicode": ""
    },
    {
      "font_class": "font",
      "unicode": ""
    },
    {
      "font_class": "forward",
      "unicode": ""
    },
    {
      "font_class": "gear",
      "unicode": ""
    },
    {
      "font_class": "gear-filled",
      "unicode": ""
    },
    {
      "font_class": "gift",
      "unicode": ""
    },
    {
      "font_class": "gift-filled",
      "unicode": ""
    },
    {
      "font_class": "hand-down",
      "unicode": ""
    },
    {
      "font_class": "hand-down-filled",
      "unicode": ""
    },
    {
      "font_class": "hand-up",
      "unicode": ""
    },
    {
      "font_class": "hand-up-filled",
      "unicode": ""
    },
    {
      "font_class": "headphones",
      "unicode": ""
    },
    {
      "font_class": "heart",
      "unicode": ""
    },
    {
      "font_class": "heart-filled",
      "unicode": ""
    },
    {
      "font_class": "help",
      "unicode": ""
    },
    {
      "font_class": "help-filled",
      "unicode": ""
    },
    {
      "font_class": "home",
      "unicode": ""
    },
    {
      "font_class": "home-filled",
      "unicode": ""
    },
    {
      "font_class": "image",
      "unicode": ""
    },
    {
      "font_class": "image-filled",
      "unicode": ""
    },
    {
      "font_class": "images",
      "unicode": ""
    },
    {
      "font_class": "images-filled",
      "unicode": ""
    },
    {
      "font_class": "info",
      "unicode": ""
    },
    {
      "font_class": "info-filled",
      "unicode": ""
    },
    {
      "font_class": "left",
      "unicode": ""
    },
    {
      "font_class": "link",
      "unicode": ""
    },
    {
      "font_class": "list",
      "unicode": ""
    },
    {
      "font_class": "location",
      "unicode": ""
    },
    {
      "font_class": "location-filled",
      "unicode": ""
    },
    {
      "font_class": "locked",
      "unicode": ""
    },
    {
      "font_class": "locked-filled",
      "unicode": ""
    },
    {
      "font_class": "loop",
      "unicode": ""
    },
    {
      "font_class": "mail-open",
      "unicode": ""
    },
    {
      "font_class": "mail-open-filled",
      "unicode": ""
    },
    {
      "font_class": "map",
      "unicode": ""
    },
    {
      "font_class": "map-filled",
      "unicode": ""
    },
    {
      "font_class": "map-pin",
      "unicode": ""
    },
    {
      "font_class": "map-pin-ellipse",
      "unicode": ""
    },
    {
      "font_class": "medal",
      "unicode": ""
    },
    {
      "font_class": "medal-filled",
      "unicode": ""
    },
    {
      "font_class": "mic",
      "unicode": ""
    },
    {
      "font_class": "mic-filled",
      "unicode": ""
    },
    {
      "font_class": "micoff",
      "unicode": ""
    },
    {
      "font_class": "micoff-filled",
      "unicode": ""
    },
    {
      "font_class": "minus",
      "unicode": ""
    },
    {
      "font_class": "minus-filled",
      "unicode": ""
    },
    {
      "font_class": "more",
      "unicode": ""
    },
    {
      "font_class": "more-filled",
      "unicode": ""
    },
    {
      "font_class": "navigate",
      "unicode": ""
    },
    {
      "font_class": "navigate-filled",
      "unicode": ""
    },
    {
      "font_class": "notification",
      "unicode": ""
    },
    {
      "font_class": "notification-filled",
      "unicode": ""
    },
    {
      "font_class": "paperclip",
      "unicode": ""
    },
    {
      "font_class": "paperplane",
      "unicode": ""
    },
    {
      "font_class": "paperplane-filled",
      "unicode": ""
    },
    {
      "font_class": "person",
      "unicode": ""
    },
    {
      "font_class": "person-filled",
      "unicode": ""
    },
    {
      "font_class": "personadd",
      "unicode": ""
    },
    {
      "font_class": "personadd-filled",
      "unicode": ""
    },
    {
      "font_class": "personadd-filled-copy",
      "unicode": ""
    },
    {
      "font_class": "phone",
      "unicode": ""
    },
    {
      "font_class": "phone-filled",
      "unicode": ""
    },
    {
      "font_class": "plus",
      "unicode": ""
    },
    {
      "font_class": "plus-filled",
      "unicode": ""
    },
    {
      "font_class": "plusempty",
      "unicode": ""
    },
    {
      "font_class": "pulldown",
      "unicode": ""
    },
    {
      "font_class": "pyq",
      "unicode": ""
    },
    {
      "font_class": "qq",
      "unicode": ""
    },
    {
      "font_class": "redo",
      "unicode": ""
    },
    {
      "font_class": "redo-filled",
      "unicode": ""
    },
    {
      "font_class": "refresh",
      "unicode": ""
    },
    {
      "font_class": "refresh-filled",
      "unicode": ""
    },
    {
      "font_class": "refreshempty",
      "unicode": ""
    },
    {
      "font_class": "reload",
      "unicode": ""
    },
    {
      "font_class": "right",
      "unicode": ""
    },
    {
      "font_class": "scan",
      "unicode": ""
    },
    {
      "font_class": "search",
      "unicode": ""
    },
    {
      "font_class": "settings",
      "unicode": ""
    },
    {
      "font_class": "settings-filled",
      "unicode": ""
    },
    {
      "font_class": "shop",
      "unicode": ""
    },
    {
      "font_class": "shop-filled",
      "unicode": ""
    },
    {
      "font_class": "smallcircle",
      "unicode": ""
    },
    {
      "font_class": "smallcircle-filled",
      "unicode": ""
    },
    {
      "font_class": "sound",
      "unicode": ""
    },
    {
      "font_class": "sound-filled",
      "unicode": ""
    },
    {
      "font_class": "spinner-cycle",
      "unicode": ""
    },
    {
      "font_class": "staff",
      "unicode": ""
    },
    {
      "font_class": "staff-filled",
      "unicode": ""
    },
    {
      "font_class": "star",
      "unicode": ""
    },
    {
      "font_class": "star-filled",
      "unicode": ""
    },
    {
      "font_class": "starhalf",
      "unicode": ""
    },
    {
      "font_class": "trash",
      "unicode": ""
    },
    {
      "font_class": "trash-filled",
      "unicode": ""
    },
    {
      "font_class": "tune",
      "unicode": ""
    },
    {
      "font_class": "tune-filled",
      "unicode": ""
    },
    {
      "font_class": "undo",
      "unicode": ""
    },
    {
      "font_class": "undo-filled",
      "unicode": ""
    },
    {
      "font_class": "up",
      "unicode": ""
    },
    {
      "font_class": "top",
      "unicode": ""
    },
    {
      "font_class": "upload",
      "unicode": ""
    },
    {
      "font_class": "upload-filled",
      "unicode": ""
    },
    {
      "font_class": "videocam",
      "unicode": ""
    },
    {
      "font_class": "videocam-filled",
      "unicode": ""
    },
    {
      "font_class": "vip",
      "unicode": ""
    },
    {
      "font_class": "vip-filled",
      "unicode": ""
    },
    {
      "font_class": "wallet",
      "unicode": ""
    },
    {
      "font_class": "wallet-filled",
      "unicode": ""
    },
    {
      "font_class": "weibo",
      "unicode": ""
    },
    {
      "font_class": "weixin",
      "unicode": ""
    }
  ];
  const getVal = (val) => {
    const reg = /^[0-9]*$/g;
    return typeof val === "number" || reg.test(val) ? val + "px" : val;
  };
  const _sfc_main$2 = {
    name: "UniIcons",
    emits: ["click"],
    props: {
      type: {
        type: String,
        default: ""
      },
      color: {
        type: String,
        default: "#333333"
      },
      size: {
        type: [Number, String],
        default: 16
      },
      customPrefix: {
        type: String,
        default: ""
      },
      fontFamily: {
        type: String,
        default: ""
      }
    },
    data() {
      return {
        icons: fontData
      };
    },
    computed: {
      unicode() {
        let code = this.icons.find((v) => v.font_class === this.type);
        if (code) {
          return code.unicode;
        }
        return "";
      },
      iconSize() {
        return getVal(this.size);
      },
      styleObj() {
        if (this.fontFamily !== "") {
          return `color: ${this.color}; font-size: ${this.iconSize}; font-family: ${this.fontFamily};`;
        }
        return `color: ${this.color}; font-size: ${this.iconSize};`;
      }
    },
    methods: {
      _onClick() {
        this.$emit("click");
      }
    }
  };
  function _sfc_render$1(_ctx, _cache, $props, $setup, $data, $options) {
    return vue.openBlock(), vue.createElementBlock(
      "text",
      {
        style: vue.normalizeStyle($options.styleObj),
        class: vue.normalizeClass(["uni-icons", ["uniui-" + $props.type, $props.customPrefix, $props.customPrefix ? $props.type : ""]]),
        onClick: _cache[0] || (_cache[0] = (...args) => $options._onClick && $options._onClick(...args))
      },
      [
        vue.renderSlot(_ctx.$slots, "default", {}, void 0, true)
      ],
      6
      /* CLASS, STYLE */
    );
  }
  const __easycom_0 = /* @__PURE__ */ _export_sfc(_sfc_main$2, [["render", _sfc_render$1], ["__scopeId", "data-v-d31e1c47"], ["__file", "D:/Users/11972/Desktop/project/chat/chat/uni_modules/uni-icons/components/uni-icons/uni-icons.vue"]]);
  const _sfc_main$1 = {
    __name: "chat",
    setup(__props, { expose: __expose }) {
      __expose();
      const textMsg = vue.ref("");
      const msgList = vue.ref([]);
      const scrollTop = vue.ref(0);
      const onlineCount = vue.ref(0);
      const connectionStatus = vue.ref("connecting");
      const instance = vue.getCurrentInstance();
      const statusText = vue.computed(() => {
        switch (connectionStatus.value) {
          case "connected":
            return "Online";
          case "disconnected":
            return "离线";
          case "connecting":
            return "连接中...";
          case "error":
            return "异常";
          default:
            return "...";
        }
      });
      const myId = vue.ref(0);
      const myAvatar = vue.ref("");
      const showFireworks = vue.ref(false);
      let fireworksCtx = null;
      let particles = [];
      let sysInfo = uni.getSystemInfoSync();
      vue.onMounted(() => {
        const user = uni.getStorageSync("userInfo");
        if (!user)
          return uni.redirectTo({ url: "/pages/login/login" });
        myId.value = user.id;
        myAvatar.value = user.avatar;
        initSocket();
        loadHistory();
      });
      onUnload(() => {
        uni.closeSocket();
        particles = [];
        showFireworks.value = false;
      });
      const goBack = () => uni.reLaunch({ url: "/pages/index/index" });
      const isMyMessage = (senderId) => String(senderId) === String(myId.value);
      const formatTime = (timeStr) => {
        if (!timeStr)
          return "";
        const date = new Date(timeStr);
        return `${date.getHours().toString().padStart(2, "0")}:${date.getMinutes().toString().padStart(2, "0")}`;
      };
      const initSocket = () => {
        const socketUrl = BASE_URL.replace(/^http/, "ws");
        formatAppLog("log", "at pages/chat/chat.vue:155", "正在连接 WebSocket:", socketUrl);
        uni.connectSocket({
          url: socketUrl,
          success: () => formatAppLog("log", "at pages/chat/chat.vue:160", "WebSocket 连接请求发送成功"),
          fail: (err) => formatAppLog("error", "at pages/chat/chat.vue:161", "WebSocket 连接请求失败", err)
        });
        uni.onSocketOpen(() => {
          formatAppLog("log", "at pages/chat/chat.vue:166", "✅ WebSocket 连接已打开");
          connectionStatus.value = "connected";
        });
        uni.onSocketClose(() => {
          formatAppLog("log", "at pages/chat/chat.vue:172", "❌ WebSocket 连接已关闭");
          connectionStatus.value = "disconnected";
        });
        uni.onSocketError((err) => {
          formatAppLog("error", "at pages/chat/chat.vue:178", "⚠️ WebSocket 报错:", err);
          connectionStatus.value = "error";
        });
        uni.onSocketMessage((res) => {
          try {
            const msgObj = JSON.parse(res.data);
            if (msgObj.type === "update_online_count") {
              onlineCount.value = msgObj.data;
            } else if (msgObj.type === "receive_group_msg") {
              const msg = msgObj.data;
              msgList.value.push(msg);
              if (msg.content === "77" && !isMyMessage(msg.sender_id)) {
                triggerFireworks();
              }
              scrollToBottom();
            }
          } catch (e) {
            formatAppLog("error", "at pages/chat/chat.vue:203", "消息解析失败:", e);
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
        } catch (e) {
          formatAppLog("error", "at pages/chat/chat.vue:215", e);
        }
      };
      const sendText = () => {
        if (connectionStatus.value !== "connected")
          return uni.showToast({ title: "未连接", icon: "none" });
        const content = textMsg.value.trim();
        if (!content)
          return;
        if (content === "77")
          triggerFireworks();
        const payload = {
          action: "send_group_msg",
          data: {
            senderId: myId.value,
            msgType: "text",
            content
          }
        };
        uni.sendSocketMessage({
          data: JSON.stringify(payload)
        });
        textMsg.value = "";
      };
      const chooseImage = () => {
        uni.chooseImage({
          count: 1,
          success: async (res) => {
            uni.showLoading({ title: "发送中" });
            try {
              const data = await apiUploadFile(res.tempFilePaths[0]);
              uni.hideLoading();
              if (data.code === 200) {
                const payload = {
                  action: "send_group_msg",
                  data: {
                    senderId: myId.value,
                    msgType: "image",
                    content: data.url
                  }
                };
                uni.sendSocketMessage({ data: JSON.stringify(payload) });
              }
            } catch (e) {
              uni.hideLoading();
              uni.showToast({ title: "上传失败", icon: "none" });
            }
          }
        });
      };
      const scrollToBottom = () => {
        vue.nextTick(() => {
          scrollTop.value = 9999999 + Math.random();
        });
      };
      const previewImg = (url) => uni.previewImage({ urls: [url] });
      const triggerFireworks = () => {
        showFireworks.value = true;
        vue.nextTick(() => {
          if (!fireworksCtx)
            fireworksCtx = uni.createCanvasContext("fireworks", instance);
          particles = [];
          for (let i = 0; i < 80; i++) {
            particles.push({
              x: sysInfo.windowWidth / 2,
              y: sysInfo.windowHeight / 2,
              vx: (Math.random() - 0.5) * 12,
              vy: (Math.random() - 0.5) * 12,
              life: 100,
              color: ["#ff0000", "#00ff00", "#0000ff", "#ffff00", "#ff00ff", "#00e5ff"][Math.floor(Math.random() * 6)]
            });
          }
          loopFireworks();
          setTimeout(() => {
            showFireworks.value = false;
            particles = [];
            fireworksCtx = null;
          }, 3e3);
        });
      };
      const loopFireworks = () => {
        if (!showFireworks.value || !fireworksCtx)
          return;
        particles.forEach((p, index) => {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.2;
          p.life--;
          p.alpha = p.life / 100;
          if (p.life > 0) {
            fireworksCtx.beginPath();
            fireworksCtx.arc(p.x, p.y, 4, 0, 2 * Math.PI);
            fireworksCtx.setFillStyle(p.color);
            fireworksCtx.setGlobalAlpha(p.alpha);
            fireworksCtx.fill();
          } else {
            particles.splice(index, 1);
          }
        });
        fireworksCtx.draw();
        if (particles.length > 0)
          setTimeout(loopFireworks, 20);
      };
      const __returned__ = { textMsg, msgList, scrollTop, onlineCount, connectionStatus, instance, statusText, myId, myAvatar, showFireworks, get fireworksCtx() {
        return fireworksCtx;
      }, set fireworksCtx(v) {
        fireworksCtx = v;
      }, get particles() {
        return particles;
      }, set particles(v) {
        particles = v;
      }, get sysInfo() {
        return sysInfo;
      }, set sysInfo(v) {
        sysInfo = v;
      }, goBack, isMyMessage, formatTime, initSocket, loadHistory, sendText, chooseImage, scrollToBottom, previewImg, triggerFireworks, loopFireworks, ref: vue.ref, computed: vue.computed, onMounted: vue.onMounted, nextTick: vue.nextTick, getCurrentInstance: vue.getCurrentInstance, get onUnload() {
        return onUnload;
      }, get BASE_URL() {
        return BASE_URL;
      }, get apiGetMessages() {
        return apiGetMessages;
      }, get apiUploadFile() {
        return apiUploadFile;
      } };
      Object.defineProperty(__returned__, "__isScriptSetup", { enumerable: false, value: true });
      return __returned__;
    }
  };
  function _sfc_render(_ctx, _cache, $props, $setup, $data, $options) {
    const _component_uni_icons = resolveEasycom(vue.resolveDynamicComponent("uni-icons"), __easycom_0);
    return vue.openBlock(), vue.createElementBlock("view", { class: "container" }, [
      $setup.showFireworks ? (vue.openBlock(), vue.createElementBlock("canvas", {
        key: 0,
        "canvas-id": "fireworks",
        class: "fireworks-canvas"
      })) : vue.createCommentVNode("v-if", true),
      vue.createElementVNode("view", { class: "nav-bar" }, [
        vue.createElementVNode("view", { class: "status-bar-placeholder" }),
        vue.createElementVNode("view", { class: "nav-content" }, [
          vue.createElementVNode("view", {
            class: "nav-left btn-active",
            onClick: $setup.goBack
          }, [
            vue.createVNode(_component_uni_icons, {
              type: "arrow-left",
              size: "24",
              color: "#333"
            })
          ]),
          vue.createElementVNode("view", { class: "nav-center" }, [
            vue.createElementVNode(
              "text",
              { class: "nav-title" },
              "全员大厅 (" + vue.toDisplayString($setup.onlineCount) + "人)",
              1
              /* TEXT */
            ),
            vue.createElementVNode(
              "view",
              {
                class: vue.normalizeClass(["online-status", $setup.connectionStatus])
              },
              [
                vue.createElementVNode("view", { class: "status-dot" }),
                vue.createElementVNode(
                  "text",
                  null,
                  vue.toDisplayString($setup.statusText),
                  1
                  /* TEXT */
                )
              ],
              2
              /* CLASS */
            )
          ]),
          vue.createElementVNode("view", { class: "nav-right" })
        ])
      ]),
      vue.createElementVNode("scroll-view", {
        class: "chat-scroll",
        "scroll-y": "",
        "scroll-top": $setup.scrollTop,
        "scroll-with-animation": "true"
      }, [
        vue.createElementVNode("view", { class: "scroll-content" }, [
          $setup.msgList.length === 0 ? (vue.openBlock(), vue.createElementBlock("view", {
            key: 0,
            class: "empty-state"
          }, [
            vue.createElementVNode("text", { class: "empty-emoji" }, "✨"),
            vue.createElementVNode("text", { class: "empty-text" }, '发送 "77" 召唤烟花~')
          ])) : vue.createCommentVNode("v-if", true),
          (vue.openBlock(true), vue.createElementBlock(
            vue.Fragment,
            null,
            vue.renderList($setup.msgList, (msg, index) => {
              return vue.openBlock(), vue.createElementBlock(
                "view",
                {
                  key: msg.id || index,
                  class: vue.normalizeClass(["msg-row", $setup.isMyMessage(msg.sender_id) ? "msg-right" : "msg-left"])
                },
                [
                  !$setup.isMyMessage(msg.sender_id) ? (vue.openBlock(), vue.createElementBlock(
                    vue.Fragment,
                    { key: 0 },
                    [
                      vue.createElementVNode("image", {
                        class: "avatar",
                        src: msg.avatar,
                        mode: "aspectFill"
                      }, null, 8, ["src"]),
                      vue.createElementVNode("view", { class: "msg-body" }, [
                        vue.createElementVNode(
                          "text",
                          { class: "nickname" },
                          vue.toDisplayString(msg.nickname),
                          1
                          /* TEXT */
                        ),
                        vue.createElementVNode("view", { class: "bubble left-bubble" }, [
                          msg.type === "text" ? (vue.openBlock(), vue.createElementBlock(
                            "text",
                            { key: 0 },
                            vue.toDisplayString(msg.content),
                            1
                            /* TEXT */
                          )) : vue.createCommentVNode("v-if", true),
                          msg.type === "image" ? (vue.openBlock(), vue.createElementBlock("image", {
                            key: 1,
                            src: msg.content,
                            mode: "widthFix",
                            class: "chat-img",
                            onClick: ($event) => $setup.previewImg(msg.content)
                          }, null, 8, ["src", "onClick"])) : vue.createCommentVNode("v-if", true)
                        ]),
                        vue.createElementVNode(
                          "text",
                          { class: "time-stamp" },
                          vue.toDisplayString($setup.formatTime(msg.create_time)),
                          1
                          /* TEXT */
                        )
                      ])
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  )) : (vue.openBlock(), vue.createElementBlock(
                    vue.Fragment,
                    { key: 1 },
                    [
                      vue.createElementVNode("view", { class: "msg-body align-right" }, [
                        vue.createElementVNode(
                          "view",
                          {
                            class: vue.normalizeClass(["bubble right-bubble", msg.type === "image" ? "img-bubble" : ""])
                          },
                          [
                            msg.type === "text" ? (vue.openBlock(), vue.createElementBlock(
                              "text",
                              { key: 0 },
                              vue.toDisplayString(msg.content),
                              1
                              /* TEXT */
                            )) : vue.createCommentVNode("v-if", true),
                            msg.type === "image" ? (vue.openBlock(), vue.createElementBlock("image", {
                              key: 1,
                              src: msg.content,
                              mode: "widthFix",
                              class: "chat-img",
                              onClick: ($event) => $setup.previewImg(msg.content)
                            }, null, 8, ["src", "onClick"])) : vue.createCommentVNode("v-if", true)
                          ],
                          2
                          /* CLASS */
                        ),
                        vue.createElementVNode(
                          "text",
                          { class: "time-stamp" },
                          vue.toDisplayString($setup.formatTime(msg.create_time)),
                          1
                          /* TEXT */
                        )
                      ]),
                      vue.createElementVNode("image", {
                        class: "avatar",
                        src: $setup.myAvatar,
                        mode: "aspectFill"
                      }, null, 8, ["src"])
                    ],
                    64
                    /* STABLE_FRAGMENT */
                  ))
                ],
                2
                /* CLASS */
              );
            }),
            128
            /* KEYED_FRAGMENT */
          ))
        ])
      ], 8, ["scroll-top"]),
      vue.createElementVNode(
        "view",
        {
          class: vue.normalizeClass(["footer-input", { "disabled-input": $setup.connectionStatus !== "connected" }])
        },
        [
          vue.createElementVNode("view", {
            class: "tool-btn btn-active",
            onClick: $setup.chooseImage
          }, "📷"),
          vue.withDirectives(vue.createElementVNode("input", {
            class: "input-box",
            "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => $setup.textMsg = $event),
            "confirm-type": "send",
            onConfirm: $setup.sendText,
            disabled: $setup.connectionStatus !== "connected",
            placeholder: $setup.connectionStatus === "connected" ? "发送 77 有惊喜..." : "连接中..."
          }, null, 40, ["disabled", "placeholder"]), [
            [vue.vModelText, $setup.textMsg]
          ]),
          vue.createElementVNode(
            "view",
            {
              class: vue.normalizeClass(["send-btn", { "can-send": $setup.textMsg.length > 0 && $setup.connectionStatus === "connected" }]),
              onClick: $setup.sendText
            },
            "🚀",
            2
            /* CLASS */
          )
        ],
        2
        /* CLASS */
      )
    ]);
  }
  const PagesChatChat = /* @__PURE__ */ _export_sfc(_sfc_main$1, [["render", _sfc_render], ["__scopeId", "data-v-0a633310"], ["__file", "D:/Users/11972/Desktop/project/chat/chat/pages/chat/chat.vue"]]);
  __definePage("pages/index/index", PagesIndexIndex);
  __definePage("pages/login/login", PagesLoginLogin);
  __definePage("pages/chat/chat", PagesChatChat);
  const _sfc_main = {
    onLaunch: function() {
      formatAppLog("warn", "at App.vue:4", "当前组件仅支持 uni_modules 目录结构 ，请升级 HBuilderX 到 3.1.0 版本以上！");
      formatAppLog("log", "at App.vue:5", "App Launch");
    },
    onShow: function() {
      formatAppLog("log", "at App.vue:8", "App Show");
    },
    onHide: function() {
      formatAppLog("log", "at App.vue:11", "App Hide");
    }
  };
  const App = /* @__PURE__ */ _export_sfc(_sfc_main, [["__file", "D:/Users/11972/Desktop/project/chat/chat/App.vue"]]);
  function createApp() {
    const app = vue.createVueApp(App);
    return {
      app
    };
  }
  const { app: __app__, Vuex: __Vuex__, Pinia: __Pinia__ } = createApp();
  uni.Vuex = __Vuex__;
  uni.Pinia = __Pinia__;
  __app__.provide("__globalStyles", __uniConfig.styles);
  __app__._component.mpType = "app";
  __app__._component.render = () => {
  };
  __app__.mount("#app");
})(Vue);
