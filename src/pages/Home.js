import createPageApp from './createPageApp';
import Home from '@/views/Home.vue';
import BusPassengerList from '@/views/BusPassengerList.vue';
import BusScanLog from '@/views/BusScanLog.vue';

// 订单乘车人信息列表 / 设备日志 从首页进入，一并打进 BusOrderList.html，
// 保证单页产物里右上角两个入口可跳转
createPageApp([
  {
    path: '/',
    name: 'Home',
    component: Home,
    meta: { title: '巴士订单' }
  },
  {
    path: '/bus-passengers',
    name: 'BusPassengerList',
    component: BusPassengerList,
    meta: { title: '订单乘车人信息列表' }
  },
  {
    path: '/bus-scan-log',
    name: 'BusScanLog',
    component: BusScanLog,
    meta: { title: '设备日志' }
  }
]);
