<template>
  <div class="home">
    <div class="card">
      <div class="card-head">
        <span class="card-head__title">巴士订单</span>
        <div>
          <el-button
            type="primary"
            size="mini"
            plain
            @click="$router.push('/bus-order')"
            >巴士下单</el-button
          >
          <el-button
            type="primary"
            size="mini"
            plain
            @click="$router.push('/bus-admin')"
            >巴士管理</el-button
          >
          <el-button
            type="primary"
            size="mini"
            plain
            @click="$router.push('/bus-operations')"
            >运营时刻</el-button
          >
          <el-button
            type="primary"
            size="mini"
            plain
            @click="$router.push('/bus-passengers')"
            >订单乘车人信息列表</el-button
          >
          <el-button
            type="primary"
            size="mini"
            plain
            @click="$router.push('/bus-scan-log')"
            >设备日志</el-button
          >
        </div>
      </div>
      <el-form :inline="true" size="small" class="search-form">
        <el-form-item label="车牌搜索" class="fi-vehicle">
          <el-select
            v-model="form.VehicleId"
            filterable
            remote
            clearable
            :remote-method="searchBusCar"
            :loading="vehicleLoading"
            placeholder="输入车牌号模糊搜索"
            @focus="onVehicleFocus"
          >
            <el-option
              v-for="item in vehicleList"
              :key="item.Id"
              :label="
                item.VehicleNo || item.CarNo || item.Name || item.Vehicle_Name
              "
              :value="item.Id"
            >
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="筛选时间段">
          <el-date-picker
            v-model="form.datetimerange"
            format="yyyy-MM-dd HH:mm:ss"
            value-format="yyyy-MM-dd HH:mm:ss"
            type="datetimerange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
          >
          </el-date-picker>
        </el-form-item>
        <el-form-item label="订单状态">
          <el-select v-model="form.OrderStatus" placeholder="请选择">
            <el-option
              v-for="item in busOrderStateList"
              :key="item.Value"
              :label="item.Text"
              :value="item.Value"
            >
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="巴士路线">
          <el-select
            v-model="form.LineId"
            filterable
            remote
            clearable
            :remote-method="searchBusLine"
            :loading="lineLoading"
            placeholder="输入线路名称模糊搜索"
            @focus="onLineFocus"
          >
            <el-option
              v-for="item in busLineList"
              :key="item.Id"
              :label="item.LineName"
              :value="item.Id"
            >
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="付款状态">
          <el-select v-model="form.PayStatus" placeholder="请选择">
            <el-option
              v-for="item in busPayStatusList"
              :key="item.Value"
              :label="item.Text"
              :value="item.Value"
            >
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="手机号">
          <el-input
            v-model="form.PassengerPhone"
            placeholder="乘客手机号"
            clearable
            maxlength="11"
            @keyup.enter.native="getDataList"
          >
          </el-input>
        </el-form-item>
        <el-form-item label="订单号">
          <el-input
            v-model="form.OrderNo"
            placeholder="订单号"
            clearable
            @keyup.enter.native="getDataList"
          >
          </el-input>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="getDataList" size="mini"
            >查询</el-button
          >
          <el-button @click="handleReset" size="mini">重置</el-button>
          <el-button
            type="success"
            icon="el-icon-download"
            :loading="downloadLoading"
            @click="handleDownloadPassengers"
            size="mini"
            >下载乘车人</el-button
          >
        </el-form-item>
      </el-form>

      <el-table
        :data="tableData"
        border
        size="mini"
        style="width: 100%; margin-top: 10px"
      >
        <el-table-column
          prop="OrderNo"
          label="订单号"
          width="160"
          align="center"
        />
        <el-table-column
          prop="PassengerPhone"
          label="乘客信息"
          width="120"
          align="center"
        />
        <el-table-column prop="Driver_Name" label="司机信息" align="center" />
        <el-table-column
          prop="Driver_Phone"
          label="司机手机号"
          width="100"
          align="center"
        />
        <el-table-column
          prop="Vehicle_Name"
          label="车牌号"
          align="center"
          width="100"
        />
        <el-table-column prop="AdultNum" label="实到人数" align="center" />
        <el-table-column
          prop="OrderSource_Name"
          label="订单来源"
          align="center"
        />
        <el-table-column
          prop="OrderStatus_Name"
          label="订单状态"
          align="center"
        />
        <el-table-column
          prop="DepartureTime_DateTime"
          label="出发时间"
          width="140"
          align="center"
        />
        <el-table-column
          prop="PayStatus_Name"
          label="付款状态"
          align="center"
        />
        <el-table-column prop="PayType_Name" label="支付方式" align="center" />
        <el-table-column
          prop="StatingLocation_Name"
          label="出发地点"
          width="200"
          align="center"
        />
        <el-table-column
          prop="EndLocation_Name"
          label="到达地点"
          width="200"
          align="center"
        />
        <el-table-column
          prop="Member_Name"
          label="下单人姓名"
          align="center"
          width="120"
        />
        <el-table-column
          prop="Member_Phone"
          label="下单人手机号"
          width="140"
          align="center"
        />
        <el-table-column fixed="right" label="操作" width="230" align="center">
          <template slot-scope="scope">
            <el-button @click="handleDetail(scope.row)" type="text" size="small"
              >查看</el-button
            >
            <el-button @click="handleEdit(scope.row)" type="text" size="small"
              >修改</el-button
            >
            <el-button
              @click="handleCancelRefund(scope.row)"
              v-if="scope.row.PayStatus === 1 || scope.row.PayStatus === 3"
              type="text"
              size="small"
              >取消退款</el-button
            >
            <el-button
              @click="handleTsRefund(scope.row)"
              v-if="scope.row.PayStatus === 1 || scope.row.PayStatus === 3"
              type="text"
              size="small"
              >特殊退款</el-button
            >
          </template>
        </el-table-column>
      </el-table>
    </div>
    <el-pagination
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
      :current-page="listParams.pageIndex"
      :page-sizes="[10, 20, 30, 40]"
      :page-size="10"
      layout="total, sizes, prev, pager, next, jumper"
      :total="total"
    >
    </el-pagination>
    <el-dialog
      title="订单详情"
      :visible.sync="detailVisible"
      width="900px"
      top="6vh"
      custom-class="order-detail-dialog"
      :close-on-click-modal="false"
      @closed="handleDetailClosed"
    >
      <div v-loading="detailLoading" class="detail-body">
        <template v-if="detail">
          <div class="detail-head">
            <div class="detail-head__no">
              <span class="label">订单号</span>
              <span class="no">{{ detail.OrderNo || '-' }}</span>
            </div>
            <div class="detail-head__tags">
              <el-tag size="mini" :type="orderStatusTagType">{{
                detail.OrderStatus_Name || '-'
              }}</el-tag>
              <el-tag size="mini" :type="payStatusTagType" effect="plain">{{
                detail.PayStatus_Name || '-'
              }}</el-tag>
            </div>
            <div class="detail-head__amount">
              实付
              <span class="amount">¥ {{ formatMoney(detail.PayAmount) }}</span>
            </div>
          </div>

          <div class="detail-section">
            <div class="detail-section__title">订单信息</div>
            <el-descriptions :column="3" border size="mini">
              <el-descriptions-item label="订单号">{{
                detail.OrderNo || '-'
              }}</el-descriptions-item>
              <el-descriptions-item label="订单来源">{{
                detail.OrderSource_Name || '-'
              }}</el-descriptions-item>
              <el-descriptions-item label="下单时间">{{
                detail.CreateTime_DateTime || formatDate(detail.CreateTime)
              }}</el-descriptions-item>
              <el-descriptions-item label="下单人">{{
                detail.Member_Name || '-'
              }}</el-descriptions-item>
              <el-descriptions-item label="下单人手机号">{{
                detail.Member_Phone || '-'
              }}</el-descriptions-item>
              <el-descriptions-item label="乘客手机号">{{
                detail.PassengerPhone || '-'
              }}</el-descriptions-item>
              <el-descriptions-item label="实到人数"
                >{{ detail.AdultNum || 0 }} 人</el-descriptions-item
              >
              <el-descriptions-item label="出发时间">{{
                detail.DepartureTime_DateTime ||
                formatDate(detail.DepartureTime)
              }}</el-descriptions-item>
              <el-descriptions-item label="备注">{{
                detail.Remark || detail.Note || '-'
              }}</el-descriptions-item>
            </el-descriptions>
          </div>

          <div class="detail-section">
            <div class="detail-section__title">行程信息</div>
            <el-descriptions :column="3" border size="mini">
              <el-descriptions-item label="巴士路线">{{
                detail.Line_Name || '-'
              }}</el-descriptions-item>
              <el-descriptions-item label="车牌号">{{
                detail.Vehicle_Name || '-'
              }}</el-descriptions-item>
              <el-descriptions-item label="司机姓名">{{
                detail.Driver_Name || '-'
              }}</el-descriptions-item>
              <el-descriptions-item label="司机手机号">{{
                detail.Driver_Phone || '-'
              }}</el-descriptions-item>
              <el-descriptions-item label="出发地点">{{
                detail.StatingLocation_Name || '-'
              }}</el-descriptions-item>
              <el-descriptions-item label="到达地点">{{
                detail.EndLocation_Name || '-'
              }}</el-descriptions-item>
            </el-descriptions>
          </div>

          <div class="detail-section">
            <div class="detail-section__title">金额信息</div>
            <el-descriptions :column="3" border size="mini">
              <el-descriptions-item label="票价"
                >¥ {{ formatMoney(detail.TicketPrice) }}</el-descriptions-item
              >
              <el-descriptions-item label="订单金额"
                >¥ {{ formatMoney(detail.TotalAmount) }}</el-descriptions-item
              >
              <el-descriptions-item label="优惠金额"
                >¥
                {{ formatMoney(detail.DiscountAmount) }}</el-descriptions-item
              >
              <el-descriptions-item label="实付金额"
                >¥ {{ formatMoney(detail.PayAmount) }}</el-descriptions-item
              >
              <el-descriptions-item label="支付方式">{{
                detail.PayType_Name || '-'
              }}</el-descriptions-item>
              <el-descriptions-item label="支付时间">{{
                formatDate(detail.PayTime)
              }}</el-descriptions-item>
              <el-descriptions-item label="退款金额"
                >¥ {{ formatMoney(detail.RefundAmount) }}</el-descriptions-item
              >
              <el-descriptions-item label="退款时间">{{
                formatDate(detail.RefundTime)
              }}</el-descriptions-item>
              <el-descriptions-item label="退款原因">{{
                detail.RefundReason || '-'
              }}</el-descriptions-item>
              <el-descriptions-item label="取消原因">{{
                detail.CancelReason || '-'
              }}</el-descriptions-item>
            </el-descriptions>
          </div>

          <div class="detail-section">
            <div class="detail-section__title">
              乘车人（{{ passengerList.length }} 人）
            </div>
            <el-table
              :data="passengerList"
              border
              size="mini"
              empty-text="暂无乘车人信息"
            >
              <el-table-column
                type="index"
                label="#"
                width="50"
                align="center"
              />
              <el-table-column
                prop="Name"
                label="姓名"
                min-width="100"
                align="center"
              />
              <el-table-column
                prop="Code"
                label="手机号"
                min-width="130"
                align="center"
              />
              <el-table-column
                prop="IDCard"
                label="身份证号"
                min-width="180"
                align="center"
              />
            </el-table>
          </div>

          <div class="detail-section">
            <div class="detail-section__title">操作日志</div>
            <el-timeline v-if="logList.length" class="detail-logs">
              <el-timeline-item
                v-for="(item, index) in logList"
                :key="index"
                :timestamp="formatDate(item.CreateDate)"
                placement="top"
              >
                {{ item.Name }}
              </el-timeline-item>
            </el-timeline>
            <div v-else class="detail-empty">暂无操作日志</div>
          </div>
        </template>
        <el-empty
          v-else-if="!detailLoading"
          description="暂无订单详情"
          :image-size="80"
        ></el-empty>
      </div>
      <span slot="footer">
        <el-button size="small" @click="detailVisible = false">关闭</el-button>
      </span>
    </el-dialog>

    <!-- 修改订单弹窗 -->
    <el-dialog
      title="修改订单"
      :visible.sync="editVisible"
      width="860px"
      top="6vh"
      :close-on-click-modal="false"
      @closed="handleEditClosed"
    >
      <div v-loading="editLoading" class="edit-body">
        <el-form :model="editForm" label-width="90px" size="mini">
          <div class="detail-section">
            <div class="detail-section__title">基本信息</div>
            <el-row :gutter="8">
              <el-col :span="8">
                <el-form-item label="巴士路线">
                  <el-select
                    v-model="editForm.LineId"
                    filterable
                    placeholder="选择路线"
                    class="full"
                    disabled
                    @change="onEditLineChange"
                  >
                    <el-option
                      v-for="item in busLineList"
                      :key="item.Id"
                      :label="item.LineName"
                      :value="item.Id"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="出发日期">
                  <el-date-picker
                    v-model="editDate"
                    type="date"
                    format="yyyy-MM-dd"
                    value-format="yyyy-MM-dd"
                    placeholder="选择出发日期"
                    class="full"
                    :clearable="false"
                    :picker-options="editDateOptions"
                    @change="onEditDateChange"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="班次">
                  <el-select
                    v-model="editForm.ScheduleId"
                    filterable
                    :placeholder="'选择班次（' + editDate + '）'"
                    class="full"
                    :loading="scheduleLoading"
                  >
                    <el-option
                      v-for="item in scheduleList"
                      :key="item.Id"
                      :label="
                        (item.DepartureTime || '') +
                        ' ' +
                        (item.StatingLocation_Name || '') +
                        (item.EmptySeat > 0
                          ? '（余' + item.EmptySeat + '座）'
                          : '（无余票）')
                      "
                      :value="item.Id"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="8">
              <el-col :span="8">
                <el-form-item label="出发地点">
                  <div class="edit-static">
                    {{ editForm.StatingLocation_Name || '-' }}
                  </div>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="到达地点">
                  <div class="edit-static">
                    {{ editForm.EndLocation_Name || '-' }}
                  </div>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="乘客手机号">
                  <el-input
                    v-model="editForm.PassengerPhone"
                    maxlength="11"
                    placeholder="乘客手机号"
                    disabled
                  />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="8">
              <el-col :span="8">
                <el-form-item label="订单状态">
                  <el-select
                    v-model="editForm.OrderStatus"
                    placeholder="请选择"
                    class="full"
                    disabled
                  >
                    <el-option
                      v-for="item in busOrderStateList"
                      :key="item.Value"
                      :label="item.Text"
                      :value="item.Value"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="付款状态">
                  <el-select
                    v-model="editForm.PayStatus"
                    placeholder="请选择"
                    class="full"
                    disabled
                  >
                    <el-option
                      v-for="item in busPayStatusList"
                      :key="item.Value"
                      :label="item.Text"
                      :value="item.Value"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="支付方式">
                  <el-select
                    v-model="editForm.PayType"
                    placeholder="请选择"
                    class="full"
                    disabled
                  >
                    <el-option
                      v-for="item in payTypeOptions"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
          </div>

          <div class="detail-section">
            <div class="detail-section__title">金额与人数</div>
            <el-row :gutter="8">
              <el-col :span="6">
                <el-form-item label="票价">
                  <el-input-number
                    v-model="editForm.TicketPrice"
                    :min="0"
                    :precision="2"
                    :controls="false"
                    class="full"
                    disabled
                  />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="订单金额">
                  <el-input-number
                    v-model="editForm.TotalAmount"
                    :min="0"
                    :precision="2"
                    :controls="false"
                    class="full"
                    disabled
                  />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="优惠金额">
                  <el-input-number
                    v-model="editForm.DiscountAmount"
                    :min="0"
                    :precision="2"
                    :controls="false"
                    class="full"
                    disabled
                  />
                </el-form-item>
              </el-col>
              <el-col :span="6">
                <el-form-item label="实付金额">
                  <el-input-number
                    v-model="editForm.PayAmount"
                    :min="0"
                    :precision="2"
                    :controls="false"
                    class="full"
                    disabled
                  />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="8">
              <el-col :span="8">
                <el-form-item label="成人数">
                  <el-input-number
                    v-model="editForm.AdultNum"
                    :min="0"
                    :controls="false"
                    class="full"
                    disabled
                  />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="儿童数">
                  <el-input-number
                    v-model="editForm.Children"
                    :min="0"
                    :controls="false"
                    class="full"
                    disabled
                  />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="实到人数">
                  <el-input :value="editTicketNum" disabled />
                </el-form-item>
              </el-col>
            </el-row>
          </div>

          <div class="detail-section">
            <div class="detail-section__title">
              乘车人（{{ editPassengers.length }} 人）
              <el-button
                type="text"
                size="mini"
                class="pax-add"
                disabled
                @click="addEditPassenger"
                >+ 添加乘车人</el-button
              >
            </div>
            <div
              v-for="(item, index) in editPassengers"
              :key="index"
              class="pax-row"
            >
              <el-input
                v-model="item.Name"
                size="mini"
                placeholder="姓名"
                class="pax__name"
              />
              <el-input
                v-model="item.Phone"
                size="mini"
                maxlength="11"
                placeholder="手机号"
                class="pax__phone"
              />
              <el-input
                v-model="item.IdCard"
                size="mini"
                placeholder="身份证号"
                class="pax__idcard"
              />
              <el-button
                v-if="editPassengers.length > 1"
                type="text"
                size="mini"
                disabled
                @click="removeEditPassenger(index)"
                >删除</el-button
              >
            </div>
          </div>

          <div class="detail-section">
            <div class="detail-section__title">其他</div>
            <el-row :gutter="8">
              <el-col :span="12">
                <el-form-item label="备注">
                  <el-input
                    v-model="editForm.Remark"
                    placeholder="备注（选填）"
                    disabled
                  />
                </el-form-item>
              </el-col>
            </el-row>
          </div>
        </el-form>
      </div>
      <span slot="footer">
        <el-button size="small" @click="editVisible = false">取消</el-button>
        <el-button
          type="primary"
          size="small"
          :loading="editSubmitting"
          @click="submitEdit"
          >保存修改</el-button
        >
      </span>
    </el-dialog>

    <!-- 取消订单并退款 -->
    <el-dialog
      title="取消订单并退款"
      :visible.sync="cancelVisible"
      width="520px"
      :close-on-click-modal="false"
    >
      <el-form :model="cancelForm" label-width="90px" size="mini">
        <el-form-item label="订单号">
          <el-input :value="cancelForm.OrderNo" disabled />
        </el-form-item>
        <el-form-item label="实付金额">
          <el-input
            :value="'¥ ' + formatMoney(cancelForm.PayAmount)"
            disabled
          />
        </el-form-item>
        <el-form-item label="退款方式">
          <el-radio-group v-model="cancelForm.RefundType">
            <el-radio :label="false">扣30%（退款70%）</el-radio>
            <el-radio :label="true">全额退款</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="取消原因">
          <el-input
            v-model="cancelForm.tag"
            type="textarea"
            :rows="3"
            placeholder="请输入取消原因"
          />
        </el-form-item>
        <div class="refund-preview" v-if="cancelForm.RefundType === false">
          预计退款金额：<span class="amount">¥ {{ cancelRefundPreview }}</span
          >（实付 70%）
        </div>
        <div class="refund-preview" v-else>
          预计退款金额：<span class="amount">¥ {{ cancelRefundPreview }}</span
          >（全额）
        </div>
      </el-form>
      <span slot="footer">
        <el-button size="small" @click="cancelVisible = false">取消</el-button>
        <el-button
          type="primary"
          size="small"
          :loading="cancelSubmitting"
          @click="submitCancel"
          >确认取消并退款</el-button
        >
      </span>
    </el-dialog>

    <!-- 特殊退款 -->
    <el-dialog
      title="特殊退款"
      :visible.sync="tsRefundVisible"
      width="460px"
      :close-on-click-modal="false"
    >
      <el-form :model="tsRefundForm" label-width="90px" size="mini">
        <el-form-item label="订单号">
          <el-input :value="tsRefundForm.OrderNo" disabled />
        </el-form-item>
        <el-form-item label="实付金额">
          <el-input
            :value="'¥ ' + formatMoney(tsRefundForm.PayAmount)"
            disabled
          />
        </el-form-item>
        <el-form-item label="退款金额">
          <el-input-number
            v-model="tsRefundForm.RefundAmount"
            :min="0.01"
            :max="tsRefundForm.PayAmount || 99999"
            :precision="2"
            :step="1"
            :controls="false"
            class="full"
          />
        </el-form-item>
      </el-form>
      <span slot="footer">
        <el-button size="small" @click="tsRefundVisible = false"
          >取消</el-button
        >
        <el-button
          type="primary"
          size="small"
          :loading="tsRefundSubmitting"
          @click="submitTsRefund"
          >确认退款</el-button
        >
      </span>
    </el-dialog>
  </div>
</template>

<script>
import request from '@/utils/request'
export default {
  name: 'Home',
  data() {
    return {
      detailVisible: false,
      detailLoading: false,
      detail: null, // GetBusOrderInfo 返回的订单详情
      total: 100,
      form: {
        datetimerange: [],
        OrderStatus: null,
        LineId: null,
        PayStatus: null,
        VehicleId: null,
        PassengerPhone: '',
        OrderNo: '',
      },
      tableData: [],
      loading: false,
      downloadLoading: false,
      vehicleList: [], // 车牌搜索下拉
      vehicleLoading: false,
      lineLoading: false,
      busOrderStateList: [], //订单状态
      busLineList: [], //巴士路线
      busPayStatusList: [], //付款状态
      listParams: {
        OrderNo: null,
        PassengerPhone: null,
        LineId: null,
        PayStatus: null,
        OrderStatus: null,
        VehicleId: null,
        StartDepartureTime: null,
        EndDepartureTime: null,
        StartCreateTime: null,
        EndCreateTime: null,
        pageIndex: 1,
        pageSize: 10,
      },
      // —— 修改订单 ——
      editVisible: false,
      editLoading: false,
      editSubmitting: false,
      editForm: {
        Id: '',
        LineId: null,
        ScheduleId: null,
        PassengerPhone: '',
        TotalAmount: 0,
        DiscountAmount: 0,
        PayAmount: 0,
        TicketPrice: 0,
        PayStatus: 0,
        PayType: 1,
        CancelReason: '',
        Remark: '',
        OrderStatus: 0,
        StatingLocation: null,
        StatingLocation_Name: '',
        EndLocation: null,
        EndLocation_Name: '',
        AdultNum: 0,
        Children: 0,
        PersonNum: 0,
      },
      editPassengers: [{ Name: '', Phone: '', IdCard: '' }],
      editDeparture: '', // 订单原出发时间，兜底匹配班次用
      editOrderPast: false, // 订单出发日期是否早于今天（过去了就不回显原班次/站点）
      editDate: '', // 修改订单：出发日期（回显时同步订单出发日）
      editDateOptions: {
        // 只能选当天和第二天
        disabledDate(d) {
          const t = new Date()
          t.setHours(0, 0, 0, 0)
          const today = t.getTime()
          const tomorrow = today + 24 * 60 * 60 * 1000
          const v = d.getTime()
          return v < today || v > tomorrow
        },
      },
      scheduleList: [], // 班次下拉
      scheduleLoading: false,
      allSites: [], // 全量站点，编辑回填反查用
      payTypeOptions: [
        { value: 1, label: '微信支付' },
        { value: 2, label: '云闪付' },
      ],
      // —— 取消订单并退款 ——
      cancelVisible: false,
      cancelSubmitting: false,
      cancelForm: {
        Id: '',
        OrderNo: '',
        PayAmount: 0,
        RefundType: false,
        tag: '',
      },
      // —— 特殊退款 ——
      tsRefundVisible: false,
      tsRefundSubmitting: false,
      tsRefundForm: {
        Id: '',
        OrderNo: '',
        PayAmount: 0,
        RefundAmount: 0,
      },
    }
  },
  computed: {
    // 乘车人列表
    passengerList() {
      return (this.detail && this.detail.Userlist) || []
    },
    // 操作日志
    logList() {
      return (this.detail && this.detail.loglist) || []
    },
    // 编辑表单：实到人数 = 成人数 + 儿童数
    editTicketNum() {
      return (
        (Number(this.editForm.AdultNum) || 0) +
        (Number(this.editForm.Children) || 0)
      )
    },
    // 取消退款预计金额：RefundType=false 扣30%=退70%；true 全退
    cancelRefundPreview() {
      const pay = Number(this.cancelForm.PayAmount) || 0
      const amt = this.cancelForm.RefundType ? pay : pay * 0.7
      return amt.toFixed(2)
    },
    // 订单状态标签色：接口只给中文名，这里按关键词兜底映射
    orderStatusTagType() {
      const name = (this.detail && this.detail.OrderStatus_Name) || ''
      if (/取消|作废|关闭/.test(name)) return 'info'
      if (/完成|结束|已发车|已到达/.test(name)) return 'success'
      if (/进行|行程中|改签/.test(name)) return 'warning'
      return ''
    },
    // 付款状态标签色
    payStatusTagType() {
      const name = (this.detail && this.detail.PayStatus_Name) || ''
      if (/待支付|未支付/.test(name)) return 'warning'
      if (/已支付|已付款/.test(name)) return 'success'
      if (/退款/.test(name)) return 'info'
      return ''
    },
  },
  created() {
    console.log('Home.vue created')
  },
  mounted() {
    console.log('Home.vue mounted')
    this.getBusOrderStateList()
    this.getBusLineList()
    this.getBusPayStatusList()
    this.getDataList()
  },
  methods: {
    handleSizeChange(res) {
      console.log('88888888888', res)
      this.listParams.pageSize = res
      this.tableData = []
      this.getDataList()
    },
    handleCurrentChange(res) {
      console.log('999999999', res)
      this.listParams.pageIndex = res
      this.tableData = []
      this.getDataList()
    },
    // 查看：打开弹窗并拉取订单详情
    async handleDetail(res) {
      if (!res || !res.Id) return
      this.detailVisible = true
      this.detailLoading = true
      this.detail = null
      try {
        const data = await request({
          url: '/BusOrder/GetBusOrderInfo',
          method: 'get',
          params: { Id: res.Id },
        })
        this.detail = data.data || null
      } catch (e) {
        // 错误提示由 request 拦截器统一弹出，这里只保证弹窗不残留旧数据
        this.detail = null
      } finally {
        this.detailLoading = false
      }
    },
    // 弹窗关闭后清空详情，避免下次打开闪一下上一条数据
    handleDetailClosed() {
      this.detail = null
      this.detailLoading = false
    },
    // 金额保留两位小数
    formatMoney(val) {
      const num = Number(val)
      return Number.isFinite(num) ? num.toFixed(2) : '0.00'
    },
    // 时间戳 / 日期字符串统一格式化为 yyyy-MM-dd HH:mm:ss，空值显示 -
    formatDate(val) {
      if (val === null || val === undefined || val === '') return '-'
      let date
      if (typeof val === 'number') {
        date = new Date(val)
      } else if (/^\d+$/.test(val)) {
        date = new Date(Number(val))
      } else {
        // 兼容 "2026-10-29 14:23:32" 与 "10/29/2026 14:23:32"
        date = new Date(String(val).replace(/-/g, '/'))
      }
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
    //获取订单状态
    async getBusOrderStateList() {
      this.loading = true
      this.err = ''
      try {
        const data = await request({
          url: '/BusOrder/GetBusOrderStateList',
          method: 'get',
        })
        this.busOrderStateList = data.data
        console.log(data)
      } catch (e) {
        this.err = e.message || String(e)
      } finally {
        this.loading = false
      }
    },
    //获取巴士路线
    async getBusLineList() {
      this.loading = true
      this.err = ''
      try {
        const data = await request({
          url: '/BusOrder/GetBusLineList',
          method: 'get',
        })
        this.busLineList = data.data
        console.log(data)
      } catch (e) {
        this.err = e.message || String(e)
      } finally {
        this.loading = false
      }
    },
    //获取付款状态
    async getBusPayStatusList() {
      this.loading = true
      this.err = ''
      try {
        const data = await request({
          url: '/BusOrder/GetBusPayStatusList',
          method: 'get',
        })
        this.busPayStatusList = data.data
        console.log(data)
      } catch (e) {
        this.err = e.message || String(e)
      } finally {
        this.loading = false
      }
    },
    // 线路下拉首次展开时先加载全部，后续输入走模糊搜索
    onLineFocus() {
      if (!this.busLineList.length) this.searchBusLine('')
    },
    // 巴士线路模糊搜索：GET /BusOrder/GetBusLineList，keyword 匹配线路名称
    async searchBusLine(keyword) {
      this.lineLoading = true
      try {
        const data = await request({
          url: '/BusOrder/GetBusLineList',
          method: 'get',
          params: { keyword: keyword || '' },
          silent: true,
        })
        const list = data && data.data
        this.busLineList = Array.isArray(list)
          ? list
          : (list && list.data) || []
      } catch (e) {
        this.busLineList = []
      } finally {
        this.lineLoading = false
      }
    },
    // 车牌下拉首次展开时先加载全部，后续输入走模糊搜索
    onVehicleFocus() {
      if (!this.vehicleList.length) this.searchBusCar('')
    },
    // 车牌模糊搜索：POST /BusOrder/GetBusCarList，keyword 匹配车牌
    async searchBusCar(keyword) {
      this.vehicleLoading = true
      try {
        const data = await request({
          url: '/BusOrder/GetBusCarList',
          method: 'post',
          data: { keyword: keyword || '' },
          silent: true,
        })
        const list = data && data.data
        this.vehicleList = Array.isArray(list)
          ? list
          : (list && list.data) || []
      } catch (e) {
        this.vehicleList = []
      } finally {
        this.vehicleLoading = false
      }
    },
    // 下载乘车人：按当前筛选条件导出 Excel
    async handleDownloadPassengers() {
      const params = {
        StartCreateTime: null,
        EndCreateTime: null,
        OrderStatus: this.form.OrderStatus,
        LineId: this.form.LineId,
        PayStatus: this.form.PayStatus,
        VehicleId: this.form.VehicleId,
      }
      if (this.form.datetimerange && this.form.datetimerange.length > 0) {
        params.StartCreateTime = this.form.datetimerange[0]
        params.EndCreateTime = this.form.datetimerange[1]
      }
      this.downloadLoading = true
      try {
        const blob = await request({
          url: '/BusOrder/GetBusPassengerDownExcel',
          method: 'post',
          data: params,
          responseType: 'blob',
          loading: true,
          silent: true,
          noDuplicate: false,
        })
        // 后端异常时可能仍返回 JSON，这里识别后给出提示，避免下载出损坏文件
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
          '乘车人列表_' +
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
    // 重置筛选条件并重新查询
    handleReset() {
      this.form.datetimerange = []
      this.form.OrderStatus = null
      this.form.LineId = null
      this.form.PayStatus = null
      this.form.VehicleId = null
      this.form.PassengerPhone = ''
      this.form.OrderNo = ''
      this.listParams.OrderStatus = null
      this.listParams.LineId = null
      this.listParams.PayStatus = null
      this.listParams.VehicleId = null
      this.listParams.PassengerPhone = null
      this.listParams.OrderNo = null
      this.listParams.StartCreateTime = null
      this.listParams.EndCreateTime = null
      this.listParams.pageIndex = 1
      this.getDataList()
    },
    async getDataList() {
      this.loading = true
      this.err = ''
      console.log(this.form)
      if (this.form.datetimerange && this.form.datetimerange.length > 0) {
        this.listParams.StartCreateTime = this.form.datetimerange[0]
        this.listParams.EndCreateTime = this.form.datetimerange[1]
      } else {
        // 时间段被清空时同步清掉上一次的查询条件，否则会一直带着旧时间筛选
        this.listParams.StartCreateTime = null
        this.listParams.EndCreateTime = null
      }
      this.listParams.OrderStatus = this.form.OrderStatus
      this.listParams.LineId = this.form.LineId
      this.listParams.PayStatus = this.form.PayStatus
      this.listParams.VehicleId = this.form.VehicleId
      this.listParams.PassengerPhone = this.form.PassengerPhone
        ? String(this.form.PassengerPhone).trim()
        : null
      this.listParams.OrderNo = this.form.OrderNo
        ? String(this.form.OrderNo).trim()
        : null

      console.log(this.listParams)

      try {
        const data = await request({
          url: '/BusOrder/GetBusOrderPageList',
          method: 'post',
          data: this.listParams,
        })
        console.log('55555555555555', data)
        this.tableData = data.data
        this.total = data.count
      } catch (e) {
        console.log(e)
        this.err = e.message || String(e)
      } finally {
        this.loading = false
      }
    },

    /* ===== 修改订单 ===== */
    // 打开修改弹窗：拉详情回填，并按需加载站点/班次
    async handleEdit(row) {
      if (!row || !row.Id) return
      this.editVisible = true
      this.editLoading = true
      // 详情返回前先用订单行的出发日期占位（只支持当天/第二天）
      const rowDay = this.formatDay(
        row.DepartureTime_DateTime || row.DepartureTime || '',
      )
      this.editDate = rowDay === this.dayOffset(1) ? rowDay : this.dayOffset(0)
      if (!this.allSites.length) this.loadAllSites()
      let detail = null
      try {
        const data = await request({
          url: '/BusOrder/GetBusOrderInfo',
          method: 'get',
          params: { Id: row.Id },
        })
        detail = data.data || null
      } catch (e) {
        // 详情拉取失败时退回用行数据回填
        detail = null
      }
      this.prefillEdit(detail, row)
      this.editLoading = false
      if (this.editForm.LineId != null) {
        this.loadEditSchedules()
      }
    },
    // 详情/行数据回填编辑表单：优先取原始字段，缺失时按 *_Name 反查下拉选项
    prefillEdit(d, row) {
      console.log('prefillEdit', d, row)
      const src = d || row || {}
      const num = (v) =>
        v === null || v === undefined || v === '' ? 0 : Number(v) || 0
      // 站点名称：优先接口返回的 *_Name，缺失时按 Id 从全量站点里反查
      const siteName = (id, name) => {
        if (name) return name
        if (id == null) return ''
        const hit = this.allSites.find((s) => s.Id === id)
        return hit ? hit.LocationName : ''
      }
      this.editForm = {
        Id: src.Id || row.Id,
        LineId:
          src.LineId != null
            ? src.LineId
            : this.matchId(this.busLineList, src.Line_Name, 'Id', 'LineName'),
        ScheduleId: src.ScheduleId != null ? src.ScheduleId : null,
        PassengerPhone: src.PassengerPhone || '',
        TotalAmount: num(src.TotalAmount),
        DiscountAmount: num(src.DiscountAmount),
        PayAmount: num(src.PayAmount),
        TicketPrice: num(src.TicketPrice),
        PayStatus:
          src.PayStatus != null
            ? src.PayStatus
            : this.matchId(
                this.busPayStatusList,
                src.PayStatus_Name,
                'Value',
                'Text',
              ),
        PayType: src.PayType != null ? Number(src.PayType) : 1,
        CancelReason: src.CancelReason || '',
        Remark: src.Remark || src.Note || '',
        OrderStatus:
          src.OrderStatus != null
            ? src.OrderStatus
            : this.matchId(
                this.busOrderStateList,
                src.OrderStatus_Name,
                'Value',
                'Text',
              ),
        StatingLocation:
          src.StatingLocation != null
            ? src.StatingLocation
            : this.matchId(
                this.allSites,
                src.StatingLocation_Name,
                'Id',
                'LocationName',
              ),
        StatingLocation_Name: siteName(
          src.StatingLocation,
          src.StatingLocation_Name,
        ),
        EndLocation:
          src.EndLocation != null
            ? src.EndLocation
            : this.matchId(
                this.allSites,
                src.EndLocation_Name,
                'Id',
                'LocationName',
              ),
        EndLocation_Name: siteName(src.EndLocation, src.EndLocation_Name),
        AdultNum: num(src.AdultNum),
        Children: num(src.Children),
        PersonNum: num(src.PersonNum),
      }
      this.editDeparture = src.DepartureTime_DateTime || src.DepartureTime || ''
      // 出发日期只支持当天/第二天：在范围内则同步订单出发日，否则回落今天
      const today = this.dayOffset(0)
      const tomorrow = this.dayOffset(1)
      const orderDay = this.formatDay(this.editDeparture)
      this.editOrderPast = !!orderDay && orderDay < today
      this.editDate = orderDay === tomorrow ? tomorrow : today
      if (this.editOrderPast) {
        // 出发/到达地点不可改，保持订单原值，只清空需要重新选择的班次
        this.editForm.ScheduleId = null
      }
      // 乘车人：优先详情 Userlist，其次 PersonalIds 字符串（姓名|手机号|身份证）
      const ul = (d && d.Userlist) || []
      if (ul.length) {
        this.editPassengers = ul.map((u) => ({
          Name: u.Name || '',
          Phone: u.Code || u.Phone || '',
          IdCard: u.IDCard || '',
        }))
      } else {
        const ids = src.PersonalIds || ''
        this.editPassengers = ids
          ? ids
              .split(',')
              .filter(Boolean)
              .map((s) => {
                const parts = s.split('|')
                return {
                  Name: parts[0] || '',
                  Phone: parts[1] || '',
                  IdCard: parts[2] || '',
                }
              })
          : [{ Name: '', Phone: '', IdCard: '' }]
      }
    },
    // 按 Name 从下拉数据里反查 Id/Value，用于详情缺失原始字段时兜底
    matchId(list, name, idKey, nameKey) {
      if (!name || !Array.isArray(list)) return null
      const hit = list.find((item) => item[nameKey] === name)
      return hit ? hit[idKey] : null
    },
    // 全量站点：出发/到达地点下拉共用（同 BusAdmin）
    async loadAllSites() {
      try {
        const res = await request({
          url: '/BusOrder/GetPageList',
          method: 'post',
          data: { pageIndex: 1, pageSize: 500 },
          noDuplicate: true,
        })
        this.allSites = res.data || []
      } catch (e) {
        this.allSites = []
      }
    },
    // 按出发日期拉取所选路线的班次
    async loadEditSchedules() {
      if (this.editForm.LineId == null) return
      this.scheduleLoading = true
      try {
        const data = await request({
          url: '/BusOrder/GetBusLineScheduleList',
          method: 'get',
          params: {
            lineId: this.editForm.LineId,
            today: this.editDate,
          },
        })
        this.scheduleList = data.data || []
        // 回显的班次不在当天班次列表里：直接清空，避免下拉框显示原始 Id
        if (
          this.editForm.ScheduleId != null &&
          !this.scheduleList.some(
            (item) => String(item.Id) === String(this.editForm.ScheduleId),
          )
        ) {
          this.editForm.ScheduleId = null
        }
        // 出发日期与订单一致且详情没回填到 ScheduleId 时，按出发时间兜底匹配
        if (
          !this.editOrderPast &&
          this.editForm.ScheduleId == null &&
          this.editDeparture &&
          this.editDate === this.formatDay(this.editDeparture)
        ) {
          const hit = this.scheduleList.find(
            (item) =>
              String(item.DepartureTime || '') === String(this.editDeparture),
          )
          if (hit) {
            this.editForm.ScheduleId = hit.Id
          }
        }
      } catch (e) {
        this.scheduleList = []
        // 班次列表拿不到时同样清空，避免下拉框显示原始 Id
        this.editForm.ScheduleId = null
      } finally {
        this.scheduleLoading = false
      }
    },
    // 切换出发日期：清空已选班次，重新请求该日期的班次
    onEditDateChange() {
      this.editForm.ScheduleId = null
      this.scheduleList = []
      this.loadEditSchedules()
    },
    // 编辑弹窗换路线：清空班次并重新拉取
    onEditLineChange() {
      this.editForm.ScheduleId = null
      this.scheduleList = []
      this.loadEditSchedules()
    },
    // 出发/到达地点为只读展示，不再提供下拉选择
    // 取 yyyy-MM-dd（用于按日期查询班次），复用 formatDate 的多格式兼容
    formatDay(val) {
      if (val === null || val === undefined || val === '') return ''
      const s = this.formatDate(val)
      return /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : ''
    },
    // 相对今天偏移 n 天的 yyyy-MM-dd（0=今天，1=明天）
    dayOffset(n) {
      const d = new Date()
      d.setHours(0, 0, 0, 0)
      d.setDate(d.getDate() + (Number(n) || 0))
      const pad = (m) => (m < 10 ? '0' + m : '' + m)
      return (
        d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
      )
    },
    addEditPassenger() {
      this.editPassengers.push({ Name: '', Phone: '', IdCard: '' })
    },
    removeEditPassenger(index) {
      if (this.editPassengers.length <= 1) return
      this.editPassengers.splice(index, 1)
    },
    // 弹窗关闭后清空编辑状态
    handleEditClosed() {
      this.editForm = {
        Id: '',
        LineId: null,
        ScheduleId: null,
        PassengerPhone: '',
        TotalAmount: 0,
        DiscountAmount: 0,
        PayAmount: 0,
        TicketPrice: 0,
        PayStatus: 0,
        PayType: 1,
        CancelReason: '',
        Remark: '',
        OrderStatus: 0,
        StatingLocation: null,
        StatingLocation_Name: '',
        EndLocation: null,
        EndLocation_Name: '',
        AdultNum: 0,
        Children: 0,
        PersonNum: 0,
      }
      this.editPassengers = [{ Name: '', Phone: '', IdCard: '' }]
      this.editDeparture = ''
      this.editOrderPast = false
      this.editDate = this.dayOffset(0)
      this.scheduleList = []
    },
    // 保存修改：POST /BusOrder/UpdateBusOrderInfo
    async submitEdit() {
      const f = this.editForm
      if (f.LineId == null) {
        this.$message.warning('请选择巴士路线')
        return
      }
      if (f.ScheduleId == null) {
        this.$message.warning('请选择班次')
        return
      }
      if (f.StatingLocation == null || f.EndLocation == null) {
        // 站点不可修改，缺失说明订单数据不全，无法提交
        this.$message.warning('订单缺少出发/到达地点数据，无法修改')
        return
      }
      if (!/^1\d{10}$/.test(String(f.PassengerPhone || '').trim())) {
        this.$message.warning('请填写正确的乘客手机号')
        return
      }
      const phoneRe = /^1[3-9]\d{9}$/
      for (let i = 0; i < this.editPassengers.length; i++) {
        const p = this.editPassengers[i]
        if (!String(p.Name || '').trim()) {
          this.$message.warning(`第 ${i + 1} 位乘车人还没填姓名`)
          return
        }
        if (!phoneRe.test(String(p.Phone || '').trim())) {
          this.$message.warning(`第 ${i + 1} 位乘车人手机号不正确`)
          return
        }
      }
      const personalIds = this.editPassengers
        .map(
          (p) =>
            `${String(p.Name).trim()}|${String(p.Phone).trim()}|${String(
              p.IdCard || '',
            ).trim()}`,
        )
        .join(',')
      this.editSubmitting = true
      try {
        await request({
          url: '/BusOrder/UpdateBusOrderInfo',
          method: 'post',
          data: {
            LineId: f.LineId,
            ScheduleId: f.ScheduleId,
            PassengerPhone: String(f.PassengerPhone).trim(),
            TotalAmount: Number(f.TotalAmount) || 0,
            DiscountAmount: Number(f.DiscountAmount) || 0,
            PayAmount: Number(f.PayAmount) || 0,
            TicketPrice: Number(f.TicketPrice) || 0,
            PayStatus: f.PayStatus == null ? 0 : f.PayStatus,
            PayType: f.PayType == null ? 1 : f.PayType,
            CancelReason: f.CancelReason || '',
            Remark: f.Remark || '',
            OrderStatus: f.OrderStatus == null ? 0 : f.OrderStatus,
            StatingLocation: f.StatingLocation,
            EndLocation: f.EndLocation,
            TicketNum: this.editTicketNum,
            AdultNum: Number(f.AdultNum) || 0,
            Children: Number(f.Children) || 0,
            PersonalIds: personalIds,
            PersonNum: Number(f.PersonNum) || 0,
            Id: f.Id,
          },
        })
        this.$message.success('订单修改成功')
        this.editVisible = false
        this.getDataList()
      } catch (e) {
        // 错误提示由 request 拦截器统一弹出
      } finally {
        this.editSubmitting = false
      }
    },

    /* ===== 取消订单并退款：/BusOrder/CancelOrder（GET） ===== */
    handleCancelRefund(row) {
      if (!row || !row.Id) return
      this.cancelForm = {
        Id: row.Id,
        OrderNo: row.OrderNo || '-',
        PayAmount: Number(row.PayAmount) || 0,
        RefundType: false,
        tag: '',
      }
      this.cancelVisible = true
    },
    submitCancel() {
      const f = this.cancelForm
      if (!f.Id) return
      if (!String(f.tag || '').trim()) {
        this.$message.warning('请填写取消原因')
        return
      }
      const pay = Number(f.PayAmount) || 0
      if (pay <= 0) {
        this.$message.warning('该订单实付金额为 0，无法退款')
        return
      }
      this.cancelSubmitting = true
      request({
        url: '/BusOrder/CancelOrder',
        method: 'get',
        params: {
          Id: f.Id,
          tag: String(f.tag).trim(),
          RefundType: f.RefundType,
        },
      })
        .then(() => {
          this.$message.success('订单已取消，退款处理中')
          this.cancelVisible = false
          this.getDataList()
        })
        .catch(() => {
          // 错误提示由 request 拦截器统一弹出
        })
        .finally(() => {
          this.cancelSubmitting = false
        })
    },

    /* ===== 特殊退款：/BusOrder/TsRefund（GET） ===== */
    handleTsRefund(row) {
      if (!row || !row.Id) return
      const pay = Number(row.PayAmount) || 0
      this.tsRefundForm = {
        Id: row.Id,
        OrderNo: row.OrderNo || '-',
        PayAmount: pay,
        RefundAmount: pay,
      }
      this.tsRefundVisible = true
    },
    submitTsRefund() {
      const f = this.tsRefundForm
      if (!f.Id) return
      const amount = Number(f.RefundAmount)
      const pay = Number(f.PayAmount) || 0
      if (!(amount > 0)) {
        this.$message.warning('退款金额必须大于 0')
        return
      }
      if (amount > pay) {
        this.$message.warning('退款金额不能超过实付金额 ¥' + pay.toFixed(2))
        return
      }
      this.tsRefundSubmitting = true
      request({
        url: '/BusOrder/TsRefund',
        method: 'get',
        params: {
          Id: f.Id,
          RefundAmount: amount,
        },
      })
        .then(() => {
          this.$message.success('特殊退款提交成功')
          this.tsRefundVisible = false
          this.getDataList()
        })
        .catch(() => {
          // 错误提示由 request 拦截器统一弹出
        })
        .finally(() => {
          this.tsRefundSubmitting = false
        })
    },
  },
}
</script>

<style lang="scss" scoped>
/* 搜索筛选表单：强制一行铺开，缩小 label 与控件宽度 */
.search-form {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 0;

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
  /* 下拉 / 输入：给够宽度，保证内容完整显示 */
  ::v-deep .el-select,
  ::v-deep .el-input {
    width: 180px;
  }
  /* 车牌搜索：车牌短，收窄节省横向空间 */

  /* 筛选时间段：日期范围，内容长，单独拉宽 */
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
.sec-title {
  font-size: 16px;
  color: $header-bg;
  margin-bottom: 8px;
}
.tip {
  color: #666;
  line-height: 1.8;
  code {
    background: #f0f2f5;
    padding: 1px 6px;
    border-radius: 4px;
    font-size: 13px;
  }
}
.feat-row {
  margin-top: 12px;
  .feat {
    background: lighten($primary, 42%);
    color: darken($primary, 15%);
    border: 1px solid lighten($primary, 30%);
    border-radius: $radius;
    padding: 10px;
    text-align: center;
    margin-bottom: 12px;
    font-weight: 600;
  }
}

/* —— 订单详情弹窗 —— */
.detail-body {
  min-height: 180px;
  max-height: 72vh;
  overflow-y: auto;
  padding-right: 6px;
}
.detail-head {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  padding: 10px 12px;
  margin-bottom: 16px;
  background: $page-bg;
  border: 1px solid #ebeef5;
  border-radius: $radius;

  &__no {
    flex: 1;
    min-width: 240px;
    font-size: 13px;
    color: #606266;
    .label {
      color: #909399;
      margin-right: 6px;
    }
    .no {
      font-weight: 600;
      color: $header-bg;
      letter-spacing: 0.3px;
    }
  }
  &__tags {
    margin-right: 16px;
    .el-tag + .el-tag {
      margin-left: 8px;
    }
  }
  &__amount {
    font-size: 13px;
    color: #909399;
    .amount {
      font-size: 18px;
      font-weight: 600;
      color: $danger;
    }
  }
}
.detail-section {
  & + & {
    margin-top: 18px;
  }
  &__title {
    margin-bottom: 10px;
    padding-left: 8px;
    border-left: 3px solid $primary;
    font-size: 13px;
    font-weight: 600;
    line-height: 14px;
    color: $header-bg;
  }
}
.detail-logs {
  padding-top: 4px;
  margin-bottom: 0;
}
.detail-empty {
  padding: 8px 0;
  font-size: 13px;
  color: #909399;
}
::v-deep .order-detail-dialog .el-dialog__body {
  padding-top: 12px;
  padding-bottom: 0;
}
::v-deep .el-descriptions-item__label {
  color: #909399;
}

/* —— 修改订单弹窗 —— */
.edit-body {
  max-height: 68vh;
  overflow-y: auto;
  padding-right: 6px;
}
.full {
  width: 100%;
}
/* 只读展示字段（出发/到达地点等不可修改项） */
.edit-static {
  min-height: 28px;
  line-height: 28px;
  padding: 0 10px;
  font-size: 13px;
  color: #606266;
  background: #f5f7fa;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  box-sizing: border-box;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.pax-add {
  margin-left: 10px;
}
.pax-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  .pax__name {
    width: 160px;
  }
  .pax__phone {
    width: 180px;
  }
  .pax__idcard {
    flex: 1;
  }
}
.refund-preview {
  padding: 8px 10px;
  background: #fff7e6;
  border: 1px solid #ffd591;
  border-radius: 4px;
  font-size: 13px;
  color: #613400;
  .amount {
    font-weight: 600;
    color: #f5222d;
    margin-left: 4px;
  }
}
</style>
