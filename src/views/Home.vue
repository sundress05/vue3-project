<template>
  <el-row class="home" :gutter="20">
    <el-col :span="8" style="margin-top: 20px">
      <el-card shadow="hover">
        <div class="user">
          <img :src="avatarUrl" class="user" />
          <div class="user-info">
            <p style="font-size: 35px">Admin</p>
            <p style="color: #999">超级管理员</p>
          </div>
        </div>
        <div class="login-info">
          <p>上次登录时间:<span>2026-2-10</span></p>
          <p>上次登录地点:<span>北京</span></p>
        </div>
      </el-card>

      <el-card shadow="hover" class="user-table">
        <el-table :data="tableData">
          <el-table-column
            v-for="(val, key) in tableLabel"
            :key="key"
            :prop="key"
            :label="val"
          ></el-table-column>
        </el-table>
      </el-card>
    </el-col>
    <el-col :span="16" style="margin-top: 20px">
      <div class="num">
        <el-card
          :body-style="{ display: 'flex', padding: 0 }"
          v-for="item in countData"
          :key="item.name"
        >
          <component
            :is="item.icon"
            class="icons"
            :style="{ background: item.color }"
          ></component>
          <div class="detail">
            <p class="num">￥{{ item.value }}</p>
            <p class="txt">￥{{ item.name }}</p>
          </div>
        </el-card>
      </div>
      <el-card class="top-echart">
        <div ref="echart" style="height: 280px"></div>
      </el-card>
      <div class="graph">
        <el-card>
          <div ref="userEchart" style="height: 100%"></div>
        </el-card>
        <el-card>
          <div ref="videoEchart" style="height: 100%"></div>
        </el-card>
      </div>
    </el-col>
  </el-row>
</template>

<script setup>
import { ref, onMounted, reactive } from "vue";
import { useALLDataStore } from "@/stores";
//import axios from "axios";
import * as echarts from "echarts";
import api from "@/api/api.js";
import { el } from "element-plus/es/locales.mjs";
const echart = ref();
const userEchart = ref();
const videoEchart = ref();
const observer = ref();
const store = useALLDataStore();
const avatarUrl = store.getImageUrl("user");
const tableData = ref([
  //   {
  //     name: "Java",
  //     todayBuy: 100,
  //     monthBuy: 200,
  //     totalBuy: 300,
  //   },
  //   {
  //     name: "Python",
  //     todayBuy: 100,
  //     monthBuy: 200,
  //     totalBuy: 300,
  //   },
]);
const countData = ref([]);

const chartData = ref([]);
const tableLabel = ref({
  name: "课程",
  todayBuy: "今日购买",
  monthBuy: "本月购买",
  totalBuy: "总购买",
});
//这个是折线图和柱状图 两个图表共用的公共配置
const xOptions = reactive({
  // 图例文字颜色
  textStyle: {
    color: "#333",
  },
  legend: {
    top: 10,
  },
  grid: {
    left: "20%",
  },
  // 提示框
  tooltip: {
    trigger: "axis",
  },
  xAxis: {
    type: "category", // 类目轴
    data: [],
    axisLine: {
      lineStyle: {
        color: "#17b3a3",
      },
    },
    axisLabel: {
      interval: 0,
      color: "#333",
    },
  },
  yAxis: [
    {
      type: "value",
      axisLine: {
        lineStyle: {
          color: "#17b3a3",
        },
      },
    },
  ],
  color: ["#2ec7c9", "#b6a2de", "#5ab1ef", "#ffb980", "#d87a80", "#8d98b3"],
  series: [],
});

const pieOptions = reactive({
  tooltip: {
    trigger: "item",
  },
  legend: {
    top: 10,
  },
  color: [
    "#0f78f4",
    "#dd536b",
    "#9462e5",
    "#a6a6a6",
    "#e1bb22",
    "#39c362",
    "#3ed1cf",
  ],
  series: [],
});

const loadTableData = async () => {
  const data = await api.getTableData();
  //console.log(data);
  tableData.value = data.tableData;
};
const loadCountData = async () => {
  const data = await api.getCountData();
  //console.log(data);
  countData.value = data;
};
const loadChartData = async () => {
  const { orderData, userData, videoData } = await api.getChartData();
  // 1. 赋值 X 轴日期
  xOptions.xAxis.data = orderData.date;
  // 2. 遍历品牌，生成系列数据
  xOptions.series = Object.keys(orderData.data[0]).map((val) => ({
    name: val,
    data: orderData.data.map((item) => item[val]),
    type: "line",
  }));
  // 3. 初始化图表并渲染
  const oneEchart = echarts.init(echart.value);
  oneEchart.setOption(xOptions);

  xOptions.xAxis.data = userData.map((item) => item.date);
  xOptions.series = [
    {
      name: "新增用户",
      data: userData.map((item) => item.new),
      type: "bar",
    },
    {
      name: "活跃用户",
      data: userData.map((item) => item.active),
      type: "bar",
    },
  ];
  const twoEchart = echarts.init(userEchart.value);
  twoEchart.setOption(xOptions);

  pieOptions.series = [
    {
      data: videoData,
      type: "pie",
    },
  ];
  const threeEchart = echarts.init(videoEchart.value);
  threeEchart.setOption(pieOptions);

  observer.value = new ResizeObserver((entries) => {
    oneEchart.resize();
    twoEchart.resize();
    threeEchart.resize();
  });

  // 容器存在
  if (echart.value) {
    observer.value.observe(echart.value);
  }
  if (userEchart.value) {
    observer.value.observe(userEchart.value);
  }
  if (videoEchart.value) {
    observer.value.observe(videoEchart.value);
  }
};
onMounted(() => {
  loadTableData();
  loadCountData();
  loadChartData();
});
</script>

<style scoped lang="less">
.home {
  height: 100%;
  overflow: hidden;
}
.user {
  display: flex;
  align-items: center;
  border-bottom: 1px solid #ccc;
  margin-bottom: 20px;
  img {
    width: 150px;
    height: 150px;
    border-radius: 50%;
    margin-right: 40px;
  }
  .user-info {
    p {
      line-height: 40px;
    }
    // .user-info-p {
    //   color: #999;
    // }
  }
}
.login-info {
  p {
    line-height: 30px;
    font-size: 14px;
    color: #999;
    span {
      color: #666;
      margin-left: 60px;
    }
  }
}
.user-table {
  margin-top: 20px;
}
.num {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  .el-card {
    width: 32%;
    margin-bottom: 20px;
  }

  .icons {
    width: 80px;
    height: 80px;
    font-size: 30px;
    text-align: center;
    line-height: 80px;
    color: #fff;
  }
  .detail {
    margin-left: 15px;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }

  .num {
    font-size: 27px;
    margin-bottom: 10px;
  }

  .txt {
    font-size: 15px;
    text-align: center;
    color: #999;
  }
}
.graph {
  margin-top: 20px;
  display: flex;
  overflow: hidden;
  justify-content: space-between;
  .el-card {
    width: 48%;
    height: 280px;
    overflow: hidden;
  }
}
</style>
