import { defineStore } from "pinia";
import { ref, watch } from "vue";

function initState() {
  return {
    isCollapse: false,
    tags: [
      {
        path: "/home",
        name: "home",
        label: "首页",
        icon: "home",
      },
    ],
    menuList: [],
    token: "",
    routerList: [],
  };
}

export const useALLDataStore = defineStore("allData", () => {
  const state = ref(initState());

  watch(
    state,
    (newObj) => {
      if (!newObj.token) return;
      localStorage.setItem("store", JSON.stringify(newObj));
    },
    { deep: true },
  );

  const selectMenu = (val) => {
    if (val.name === "home") {
      state.value.currentMenu = null;
    } else {
      state.value.currentMenu = val;
      let index = state.value.tags.findIndex((item) => item.name === val.name);
      if (index === -1) {
        state.value.tags.push(val);
      }
    }
  };
  const undataTags = (tag) => {
    let index = state.value.tags.findIndex((item) => item.name === tag.name);
    state.value.tags.splice(index, 1);
  };
  const getImageUrl = (user) => {
    return new URL(`../assets/images/${user}.png`, import.meta.url).href;
  };
  const updateMenuList = (val) => {
    state.value.menuList = val;
  };
  const addMenu = (router, type) => {
    if (type === "refresh") {
      const storeStr = localStorage.getItem("store");
      if (storeStr) {
        state.value = JSON.parse(storeStr);
        // 重置 routerList，避免重复注册
        state.value.routerList = [];
      } else {
        return;
      }
    }
    const menu = state.value.menuList;
    const module = import.meta.glob("../views/**/*.vue");
    const routeArr = [];
    menu.forEach((item) => {
      if (item.children) {
        item.children.forEach((val) => {
          let url = `../views/${val.url}.vue`;
          val.component = module[url];
          routeArr.push(...item.children);
        });
      } else {
        let url = `../views/${item.url}.vue`;
        item.component = module[url];
        routeArr.push(item);
      }
    });
    state.value.routerList = [];
    // 清空除了 main 和 login 之外的所有路由
    let routers = router.getRoutes();
    routers.forEach((item) => {
      if (
        item.name === "main" ||
        item.name === "login" ||
        item.name === "404"
      ) {
        return; // 跳过这两个核心路由，不删除
      } else {
        router.removeRoute(item.name); // 删除其他所有路由
      }
    });
    routeArr.forEach((item) => {
      state.value.routerList.push(router.addRoute("main", item));
    });
  };
  const clean = () => {
    function clean() {
      // 遍历并移除所有动态注册的路由
      state.value.routerList.forEach((item) => {
        if (item) item();
      });
      // 重置 Pinia 状态为初始值
      state.value = initState();
      // 删除本地存储中的持久化数据
      localStorage.removeItem("store");
    }
  };
  return {
    state,
    getImageUrl,
    selectMenu,
    undataTags,
    updateMenuList,
    addMenu,
    clean,
  };
});
