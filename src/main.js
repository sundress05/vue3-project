import { createApp } from "vue";
import ElementPlus from "element-plus";
import "element-plus/dist/index.css";
import App from "./App.vue";
import "@/assets/less/index.less";
import * as ElementPlusIconsVue from "@element-plus/icons-vue";
import router from "./router/";
import { createPinia } from "pinia";
import "@/api/mock.js";
import api from "@/api/api.js";
import { useALLDataStore } from "@/stores";
const pinia = createPinia();
const app = createApp(App);
app.config.globalProperties.$api = api;
app.use(ElementPlus);
app.use(pinia);
const store = useALLDataStore();
//这个方法判断要跳转的路由是否存在
function isRoute(to) {
  return router.getRoutes().filter((item) => item.path === to.path).length > 0;
}
router.beforeEach((to, from) => {
  //如果要跳转的不是login,且token不存在(可以通过不存在token判断出用户未登录)
  if (to.path !== "/login" && !store.state.token) {
    //跳转到login
    return { name: "login" };
  }
  //如果路由记录不存在
  if (!isRoute(to)) {
    //跳转到404界面
    return { name: "404" };
  }
});
store.addMenu(router, "refresh");
app.use(router).mount("#app");
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component);
}
