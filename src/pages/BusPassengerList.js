import createPageApp from './createPageApp';
import BusPassengerList from '@/views/BusPassengerList.vue';

createPageApp([
  {
    path: '/bus-passengers',
    name: 'BusPassengerList',
    component: BusPassengerList,
    meta: { title: '订单乘车人信息列表' }
  }
]);
