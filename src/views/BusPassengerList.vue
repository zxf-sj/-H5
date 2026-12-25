<template>
  <div class="bus-passenger-list">
    <div class="card">
      <div class="card-head">
        <span class="card-head__title">订单乘车人信息列表</span>
        <el-button type="primary" size="mini" plain @click="$router.push('/')"
          >返回首页</el-button
        >
      </div>

      <el-form :inline="true" size="small" class="search-form">
        <el-form-item label="手机号">
          <el-input
            v-model="form.PassengerPhone"
            placeholder="乘客手机号"
            clearable
            maxlength="11"
            @keyup.enter.native="handleSearch"
          />
        </el-form-item>
        <el-form-item label="姓名">
          <el-input
            v-model="form.PassengerName"
            placeholder="乘客姓名"
            clearable
            @keyup.enter.native="handleSearch"
          />
        </el-form-item>
        <el-form-item label="身份证号">
          <el-input
            v-model="form.IdCardNo"
            placeholder="身份证号"
            clearable
            maxlength="18"
            @keyup.enter.native="handleSearch"
          />
        </el-form-item>
        <el-form-item label="巴士路线">
          <el-select
            v-model="form.LineId"
            filterable
            remote
            clearable
            :remote-method="searchBusLine"
            :loading="lineLoading"
            placeholder="输入线路名称搜索"
            @focus="onLineFocus"
          >
            <el-option
              v-for="item in lineList"
              :key="item.Id"
              :label="item.LineName"
              :value="item.Id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="车牌">
          <el-select
            v-model="form.VehicleId"
            filterable
            remote
            clearable
            :remote-method="searchBusCar"
            :loading="vehicleLoading"
            placeholder="输入车牌号搜索"
            @focus="onVehicleFocus"
          >
            <el-option
              v-for="item in vehicleList"
              :key="item.Id"
              :label="
                item.VehicleNo || item.CarNo || item.Name || item.Vehicle_Name
              "
              :value="item.Id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="出发时间段">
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
            >下载列表</el-button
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
        <el-table-column label="订单号" min-width="150" align="center">
          <template slot-scope="scope">
            {{ pick(scope.row, ['OrderNo', 'OrderNoStr']) || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="创建日期" min-width="150" align="center">
          <template slot-scope="scope">
            {{ formatDate(pick(scope.row, ['CreateTime'])) }}
          </template>
        </el-table-column>
        <el-table-column label="订单来源" min-width="150" align="center">
          <template slot-scope="scope">
            {{ pick(scope.row, ['OrderSource_Name']) || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="乘车人" min-width="100" align="center">
          <template slot-scope="scope">
            {{ pick(scope.row, ['PassengerName', 'Name', 'RealName']) || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="手机号" min-width="120" align="center">
          <template slot-scope="scope">
            {{ pick(scope.row, ['Mobile']) || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="身份证号" min-width="170" align="center">
          <template slot-scope="scope">
            {{ pick(scope.row, ['IdCardNo', 'IdCard']) || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="线路" min-width="140" align="center">
          <template slot-scope="scope">
            {{ pick(scope.row, ['Line_Name']) || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="司机姓名" min-width="110" align="center">
          <template slot-scope="scope">
            {{ pick(scope.row, ['Driver_Name']) || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="司机手机号" min-width="110" align="center">
          <template slot-scope="scope">
            {{ pick(scope.row, ['Driver_Phone']) || '-' }}
          </template>
        </el-table-column>

        <el-table-column label="车牌号" min-width="110" align="center">
          <template slot-scope="scope">
            {{ pick(scope.row, ['Vehicle_Name', 'VehicleNo']) || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="发车时间" min-width="160" align="center">
          <template slot-scope="scope">
            {{ formatDate(pick(scope.row, ['DepartureTime', 'StartTime'])) }}
          </template>
        </el-table-column>
        <el-table-column label="订单状态" min-width="110" align="center">
          <template slot-scope="scope">
            {{ pick(scope.row, ['OrderStatus_Name']) || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="价格" min-width="110" align="center">
          <template slot-scope="scope">
            {{ pick(scope.row, ['Price']) || '-' }}
          </template>
        </el-table-column>

        <el-table-column label="操作" width="80" align="center">
          <template slot-scope="scope">
            <el-button type="text" size="mini" @click="openDetail(scope.row)"
              >查看</el-button
            >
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

    <!-- 乘车人详情 -->
    <el-dialog
      title="乘车人信息"
      :visible.sync="detailVisible"
      width="640px"
      :close-on-click-modal="false"
    >
      <div v-loading="detailLoading">
        <el-descriptions :column="2" border size="mini">
          <el-descriptions-item label="订单号">{{
            detailValue(['OrderNo'])
          }}</el-descriptions-item>
          <el-descriptions-item label="乘车人">{{
            detailValue(['PassengerName', 'Name', 'RealName'])
          }}</el-descriptions-item>
          <el-descriptions-item label="手机号">{{
            detailValue(['Mobile'])
          }}</el-descriptions-item>
          <el-descriptions-item label="身份证号">{{
            detailValue(['IdCardNo', 'IdCard'])
          }}</el-descriptions-item>
          <el-descriptions-item label="线路">{{
            detailValue(['Line_Name'])
          }}</el-descriptions-item>
          <el-descriptions-item label="车牌号">{{
            detailValue(['Vehicle_Name', 'VehicleNo'])
          }}</el-descriptions-item>
          <el-descriptions-item label="发车时间">{{
            formatDate(detailValue(['DepartureTime', 'StartTime']))
          }}</el-descriptions-item>
          <el-descriptions-item label="订单状态">{{
            detailValue(['OrderStatus_Name'])
          }}</el-descriptions-item>
          <el-descriptions-item label="价格">{{
            detailValue(['Price'])
          }}</el-descriptions-item>
          <el-descriptions-item label="下单时间">{{
            formatDate(detailValue(['CreateTime', 'CreateDate']))
          }}</el-descriptions-item>
        </el-descriptions>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import request from '@/utils/request'

export default {
  name: 'BusPassengerList',
  data() {
    return {
      loading: false,
      downloadLoading: false,
      total: 0,
      tableData: [],
      lineList: [],
      lineLoading: false,
      vehicleList: [],
      vehicleLoading: false,
      detailVisible: false,
      detailLoading: false,
      detail: null,
      form: {
        PassengerPhone: '',
        PassengerName: '',
        IdCardNo: '',
        LineId: null,
        VehicleId: null,
        datetimerange: [],
      },
      listParams: {
        PassengerPhone: null,
        PassengerName: null,
        IdCardNo: null,
        LineId: null,
        VehicleId: null,
        StartDepartureTime: null,
        EndDepartureTime: null,
        pageIndex: 1,
        pageSize: 10,
      },
    }
  },
  mounted() {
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
    detailValue(keys) {
      return this.pick(this.detail, keys) || '-'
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
    // 线路下拉：GET /BusOrder/GetBusLineList，keyword 模糊搜索
    onLineFocus() {
      if (!this.lineList.length) this.searchBusLine('')
    },
    async searchBusLine(keyword) {
      this.lineLoading = true
      try {
        const res = await request({
          url: '/BusOrder/GetBusLineList',
          method: 'get',
          params: { keyword: keyword || '' },
          silent: true,
        })
        const list = res.data
        this.lineList = Array.isArray(list) ? list : (list && list.data) || []
      } catch (e) {
        this.lineList = []
      } finally {
        this.lineLoading = false
      }
    },
    // 车牌下拉：POST /BusOrder/GetBusCarList，keyword 模糊搜索
    onVehicleFocus() {
      if (!this.vehicleList.length) this.searchBusCar('')
    },
    async searchBusCar(keyword) {
      this.vehicleLoading = true
      try {
        const res = await request({
          url: '/BusOrder/GetBusCarList',
          method: 'post',
          data: { keyword: keyword || '' },
          silent: true,
        })
        const list = res.data
        this.vehicleList = Array.isArray(list)
          ? list
          : (list && list.data) || []
      } catch (e) {
        this.vehicleList = []
      } finally {
        this.vehicleLoading = false
      }
    },
    // 列表 / 下载共用的筛选参数
    buildParams() {
      const params = {
        PassengerPhone: this.form.PassengerPhone
          ? String(this.form.PassengerPhone).trim()
          : null,
        PassengerName: this.form.PassengerName
          ? String(this.form.PassengerName).trim()
          : null,
        IdCardNo: this.form.IdCardNo ? String(this.form.IdCardNo).trim() : null,
        LineId: this.form.LineId,
        VehicleId: this.form.VehicleId,
        StartDepartureTime: null,
        EndDepartureTime: null,
      }
      if (this.form.datetimerange && this.form.datetimerange.length > 0) {
        params.StartDepartureTime = this.form.datetimerange[0]
        params.EndDepartureTime = this.form.datetimerange[1]
      }
      return params
    },
    handleSearch() {
      this.listParams.pageIndex = 1
      this.getList()
    },
    handleReset() {
      this.form.PassengerPhone = ''
      this.form.PassengerName = ''
      this.form.IdCardNo = ''
      this.form.LineId = null
      this.form.VehicleId = null
      this.form.datetimerange = []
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
          url: '/BusOrder/GetOrderPassengerPageList',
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
    // 查看乘车人信息：GET /BusOrder/GetOrderPassengerInfo?Id=
    async openDetail(row) {
      const id = row && (row.Id || row.PassengerId)
      if (!id) return
      this.detailVisible = true
      this.detailLoading = true
      this.detail = null
      try {
        const res = await request({
          url: '/BusOrder/GetOrderPassengerInfo',
          method: 'get',
          params: { Id: id },
        })
        this.detail = res.data || null
      } catch (e) {
        this.detail = null
      } finally {
        this.detailLoading = false
      }
    },
    // 下载订单乘车人信息列表：POST /BusOrder/DownOrderPassengerList
    async handleDownload() {
      this.downloadLoading = true
      try {
        const blob = await request({
          url: '/BusOrder/GetBusPassengerDownExcel',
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
          '订单乘车人信息_' +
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
    width: 170px;
  }
  ::v-deep .el-date-editor.el-date-editor--daterange {
    width: 360px;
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
