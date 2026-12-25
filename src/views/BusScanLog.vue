<template>
  <div class="bus-scan-log">
    <div class="card">
      <div class="card-head">
        <span class="card-head__title">设备日志</span>
        <el-button type="primary" size="mini" plain @click="$router.push('/')"
          >返回首页</el-button
        >
      </div>

      <el-form :inline="true" size="small" class="search-form">
        <el-form-item label="车牌号">
          <el-select
            v-model="form.DeviceSN"
            filterable
            remote
            clearable
            :remote-method="searchDevice"
            :loading="deviceLoading"
            placeholder="输入车牌号搜索"
            @focus="onDeviceFocus"
            @visible-change="onDeviceVisible"
          >
            <el-option
              v-for="item in deviceList"
              :key="item.DeviceSN || item.PlateNo"
              :label="item.PlateNo || item.DeviceSN"
              :value="item.DeviceSN || item.PlateNo"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="扫码类型">
          <el-select v-model="form.ScanType" clearable placeholder="请选择">
            <el-option
              v-for="item in scanTypeList"
              :key="item.Value"
              :label="item.Text"
              :value="item.Value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="时间段">
          <el-date-picker
            v-model="form.datetimerange"
            format="yyyy-MM-dd HH:mm:ss"
            value-format="yyyy-MM-dd HH:mm:ss"
            type="datetimerange"
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" size="mini" @click="handleSearch"
            >查询</el-button
          >
          <el-button size="mini" @click="handleReset">重置</el-button>
          <el-button
            type="success"
            size="mini"
            icon="el-icon-download"
            :loading="downloadLoading"
            @click="handleDownload"
            >下载日志</el-button
          >
        </el-form-item>
      </el-form>

      <el-table
        v-loading="loading"
        :data="tableData"
        border
        size="mini"
        style="width: 100%; margin-top: 20px"
      >
        <el-table-column
          label="设备编号"
          min-width="160"
          align="center"
          show-overflow-tooltip
        >
          <template slot-scope="scope">
            {{ pick(scope.row, ['DeviceSN', 'DeviceNo']) || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="扫码类型" min-width="110" align="center">
          <template slot-scope="scope">
            {{
              pick(scope.row, [
                'ScanType_Name',
                'ScanTypeText',
                'ScanTypeName',
              ]) || '-'
            }}
          </template>
        </el-table-column>
        <el-table-column
          label="身份证号"
          min-width="180"
          align="center"
          show-overflow-tooltip
        >
          <template slot-scope="scope">
            {{ pick(scope.row, ['IdCardNo']) || '-' }}
          </template>
        </el-table-column>
        <el-table-column
          label="车牌号"
          min-width="130"
          align="center"
          show-overflow-tooltip
        >
          <template slot-scope="scope">
            {{ pick(scope.row, ['PlateNo', 'DeviceSN_Name']) || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="扫码时间" min-width="180" align="center">
          <template slot-scope="scope">
            {{ formatDate(pick(scope.row, ['ScanTime', 'CreateTime'])) }}
          </template>
        </el-table-column>
        <el-table-column
          label="二维码"
          min-width="240"
          align="center"
          show-overflow-tooltip
        >
          <template slot-scope="scope">
            {{ pick(scope.row, ['QRCode']) || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="真实姓名" min-width="110" align="center">
          <template slot-scope="scope">
            {{ pick(scope.row, ['RealName']) || '-' }}
          </template>
        </el-table-column>
        <el-table-column
          label="地址"
          min-width="260"
          align="center"
          show-overflow-tooltip
        >
          <template slot-scope="scope">
            {{ pick(scope.row, ['Address']) || '-' }}
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        class="pager"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="listParams.pageIndex"
        :page-sizes="[10, 20, 30, 40]"
        :page-size="listParams.pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
      />
    </div>
  </div>
</template>

<script>
import request from '@/utils/request'

// 下载日志接口
const DOWNLOAD_URL = '/BusOrder/DownBusScanLogPageList'

export default {
  name: 'BusScanLog',
  data() {
    return {
      loading: false,
      downloadLoading: false,
      total: 0,
      tableData: [],
      deviceList: [],
      deviceLoading: false,
      scanTypeList: [],
      form: {
        DeviceSN: null,
        // 与接口示例保持一致：默认扫码类型 3
        ScanType: 3,
        datetimerange: [],
      },
      listParams: {
        DeviceSN: null,
        ScanType: 3,
        StartTime: null,
        EndTime: null,
        pageIndex: 1,
        pageSize: 10,
      },
    }
  },
  mounted() {
    this.getScanTypeList()
    // 进页面先拉一次车牌号，保证下拉有数据
    this.searchDevice('')
    this.getList()
  },
  methods: {
    pick(row, keys) {
      if (!row) return ''
      for (const k of keys) {
        if (row[k] !== null && row[k] !== undefined && row[k] !== '') {
          return row[k]
        }
      }
      return ''
    },
    formatDate(val) {
      if (val === null || val === undefined || val === '') return '-'
      let date
      if (typeof val === 'number') date = new Date(val)
      else if (/^\d+$/.test(val)) date = new Date(Number(val))
      else date = new Date(String(val).replace(/-/g, '/'))
      if (!date || isNaN(date.getTime())) return String(val)
      const pad = (n) => (n < 10 ? '0' + n : '' + n)
      return (
        date.getFullYear() +
        '-' +
        pad(date.getMonth() + 1) +
        '-' +
        pad(date.getDate()) +
        ' ' +
        pad(date.getHours()) +
        ':' +
        pad(date.getMinutes()) +
        ':' +
        pad(date.getSeconds())
      )
    },
    // 扫码类型字典
    async getScanTypeList() {
      try {
        const res = await request({
          url: '/BusOrder/GetDeviceSCanTypeList',
          method: 'get',
          silent: true,
        })
        const list = res.data
        this.scanTypeList = Array.isArray(list)
          ? list
          : (list && list.data) || []
      } catch (e) {
        this.scanTypeList = []
      }
    },
    onDeviceFocus() {
      if (!this.deviceList.length) this.searchDevice('')
    },
    // 下拉展开时兜底再拉一次，避免 focus 事件未触发时列表一直为空
    onDeviceVisible(visible) {
      if (visible && !this.deviceList.length) this.searchDevice('')
    },
    // 设备编号下拉：POST /BusOrder/GetDeviceVehicleList，keyword 模糊搜索
    // 车牌号下拉：POST /BusOrder/GetDeviceVehicleList，PlateNo 模糊搜索
    async searchDevice(keyword) {
      this.deviceLoading = true
      try {
        const res = await request({
          url: '/BusOrder/GetDeviceVehicleList',
          method: 'post',
          data: { keyword: keyword || '' },
          silent: true,
        })
        const list = res.data
        console.log('searchDevice list', list)
        this.deviceList = Array.isArray(list) ? list : (list && list.data) || []
      } catch (e) {
        this.deviceList = []
      } finally {
        this.deviceLoading = false
      }
    },
    // 组装列表/下载共用的筛选条件
    buildParams() {
      const params = {
        DeviceSN: this.form.DeviceSN || null,
        ScanType:
          this.form.ScanType === '' || this.form.ScanType == null
            ? null
            : this.form.ScanType,
        StartTime: null,
        EndTime: null,
      }
      if (this.form.datetimerange && this.form.datetimerange.length > 0) {
        params.StartTime = this.form.datetimerange[0]
        params.EndTime = this.form.datetimerange[1]
      }
      return params
    },
    handleSearch() {
      this.listParams.pageIndex = 1
      this.getList()
    },
    handleReset() {
      this.form.DeviceSN = null
      this.form.ScanType = 3
      this.form.datetimerange = []
      this.listParams.DeviceSN = null
      this.listParams.ScanType = 3
      this.listParams.StartTime = null
      this.listParams.EndTime = null
      this.listParams.pageIndex = 1
      this.getList()
    },
    handleSizeChange(size) {
      this.listParams.pageSize = size
      this.listParams.pageIndex = 1
      this.getList()
    },
    handleCurrentChange(page) {
      this.listParams.pageIndex = page
      this.getList()
    },
    async getList() {
      Object.assign(this.listParams, this.buildParams())
      this.loading = true
      try {
        const res = await request({
          url: '/BusOrder/GetBusScanLogPageList',
          method: 'post',
          data: this.listParams,
        })
        this.tableData = Array.isArray(res.data) ? res.data : []
        this.total = Number(res.count) || 0
      } catch (e) {
        this.tableData = []
        this.total = 0
      } finally {
        this.loading = false
      }
    },
    // 下载日志：按当前筛选条件导出 Excel
    async handleDownload() {
      this.downloadLoading = true
      try {
        const blob = await request({
          url: DOWNLOAD_URL,
          method: 'post',
          data: this.buildParams(),
          responseType: 'blob',
          loading: true,
          silent: true,
          noDuplicate: false,
        })
        // 后端异常时可能返回 JSON，识别后提示，避免下载出损坏文件
        if (blob && blob.type && blob.type.indexOf('json') > -1) {
          const text = await blob.text()
          let msg = '下载失败'
          try {
            msg = JSON.parse(text).msg || msg
          } catch (e) {
            /* 非 JSON，保留默认提示 */
          }
          this.$message.error(msg)
          return
        }
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download =
          '设备日志_' +
          this.formatDate(new Date()).replace(/[-: ]/g, '') +
          '.xlsx'
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        window.URL.revokeObjectURL(url)
        this.$message.success('下载成功')
      } catch (e) {
        this.$message.error('下载失败，请稍后重试')
      } finally {
        this.downloadLoading = false
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;

  &__title {
    font-size: 14px;
    font-weight: 600;
    color: $header-bg;
  }
}
.search-form {
  display: flex;
  flex-wrap: wrap;
  align-items: center;

  ::v-deep .el-form-item {
    margin-bottom: 0;
    margin-right: 10px;
  }
  ::v-deep .el-form-item__label {
    float: none;
    display: inline-block;
    width: auto;
    padding-right: 4px;
    font-size: 12px;
    line-height: 28px;
  }
  ::v-deep .el-form-item__content {
    margin-left: 0 !important;
    line-height: 28px;
  }
  ::v-deep .el-select,
  ::v-deep .el-input {
    width: 180px;
  }
  ::v-deep .el-date-editor.el-date-editor--daterange {
    width: 380px;
  }
  ::v-deep .el-select .el-input__inner,
  ::v-deep .el-input__inner,
  ::v-deep .el-date-editor .el-input__inner {
    height: 28px;
    line-height: 28px;
    font-size: 12px;
  }
}
.pager {
  margin-top: 12px;
  text-align: right;
}
</style>
