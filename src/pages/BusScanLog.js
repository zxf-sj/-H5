import createPageApp from './createPageApp';
import BusScanLog from '@/views/BusScanLog.vue';

createPageApp([
  {
    path: '/bus-scan-log',
    name: 'BusScanLog',
    component: BusScanLog,
    meta: { title: '设备日志' }
  }
]);
