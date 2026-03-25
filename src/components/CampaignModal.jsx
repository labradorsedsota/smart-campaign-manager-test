import React, { useEffect, useState } from 'react'
import {
  Modal, Form, Input, Radio, Checkbox, Select, InputNumber,
  DatePicker, Button, Space, Divider, message
} from 'antd'
import dayjs from 'dayjs'

const { TextArea } = Input
const { RangePicker } = DatePicker

// 营销类型选项
const marketingTypes = [
  { label: '优惠券', value: 'coupon' },
  { label: '直降', value: 'direct' },
  { label: '满减', value: 'reduction' }
]

// 投放渠道选项
const channelOptions = [
  { label: 'iOS', value: 'ios' },
  { label: 'Android', value: 'android' },
  { label: '移动网页 (H5)', value: 'h5' },
  { label: 'PC 官网', value: 'pc' }
]

// 目标人群标签
const audienceTags = [
  { label: '新用户', value: 'new_user' },
  { label: '高潜付费用户', value: 'high_potential' },
  { label: '30天未登录用户', value: 'inactive_30d' },
  { label: '会员用户', value: 'member' },
  { label: '活跃用户', value: 'active' }
]

// 触发时机选项
const triggerOptions = [
  { label: '用户登录时', value: 'login' },
  { label: '进入首页时', value: 'homepage' },
  { label: '点击指定 SKU 时', value: 'sku_click' },
  { label: '支付成功后', value: 'payment_success' }
]

// 预算方案选项
const budgetSchemeOptions = [
  { label: '不设限', value: 'unlimited' },
  { label: '指定金额', value: 'limited' }
]

function CampaignModal({ visible, campaign, campaigns, onCancel, onSave }) {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [marketingType, setMarketingType] = useState('coupon')
  const [budgetScheme, setBudgetScheme] = useState('unlimited')

  const isEdit = !!campaign

  // 初始化表单
  useEffect(() => {
    if (visible) {
      if (campaign) {
        // 编辑模式
        const values = {
          ...campaign,
          timeRange: campaign.startTime && campaign.endTime 
            ? [dayjs(campaign.startTime), dayjs(campaign.endTime)]
            : undefined
        }
        form.setFieldsValue(values)
        setMarketingType(campaign.marketingType || 'coupon')
        setBudgetScheme(campaign.budget ? 'limited' : 'unlimited')
      } else {
        // 新建模式
        form.resetFields()
        form.setFieldsValue({
          timeRange: [dayjs().add(1, 'hour'), dayjs().add(8, 'day')]
        })
        setMarketingType('coupon')
        setBudgetScheme('unlimited')
      }
    }
  }, [visible, campaign, form])

  // 表单校验
  const validateForm = async () => {
    try {
      const values = await form.validateFields()
      
      // BUG #2: 减免金额校验被移除 - 减免金额 >= 门槛金额也能提交
      // if (marketingType === 'reduction') {
      //   if (values.discountAmount >= values.thresholdAmount) {
      //     message.error('减免金额必须小于门槛金额')
      //     return null
      //   }
      // }
      
      // 活动名称重复校验
      const existingNames = campaigns
        .filter(c => c.status !== 'ended' && (!campaign || c.id !== campaign.id))
        .map(c => c.name)
      if (existingNames.includes(values.name)) {
        message.error('活动名称不能与已有且未结束的活动重名')
        return null
      }
      
      // 日预算校验
      if (budgetScheme === 'limited' && values.dailyBudget > values.budget) {
        message.error('日预算上限需小于等于总预算')
        return null
      }
      
      return values
    } catch (error) {
      // 定位到第一个错误字段
      const firstErrorField = error.errorFields?.[0]?.name?.[0]
      if (firstErrorField) {
        form.scrollToField(firstErrorField)
      }
      return null
    }
  }

  // 保存草稿
  const handleSaveDraft = async () => {
    // 草稿不校验必填项，只获取当前值
    const values = form.getFieldsValue()
    const formattedValues = formatValues(values)
    onSave(formattedValues, true)
  }

  // 提交审核
  const handleSubmit = async () => {
    const values = await validateForm()
    if (!values) return
    
    // BUG #6: 移除 Loading 状态 - 无防抖，可重复点击
    // setLoading(true)
    const formattedValues = formatValues(values)
    onSave(formattedValues, false)
    // setLoading(false)
  }

  // 格式化表单值
  const formatValues = (values) => {
    const { timeRange, ...rest } = values
    return {
      ...rest,
      marketingType,
      startTime: timeRange?.[0]?.toISOString(),
      endTime: timeRange?.[1]?.toISOString(),
      budget: budgetScheme === 'unlimited' ? null : values.budget
    }
  }

  return (
    <Modal
      title={isEdit ? '编辑活动' : '新建活动'}
      open={visible}
      onCancel={onCancel}
      width={720}
      footer={
        <Space>
          <Button onClick={onCancel}>取消</Button>
          <Button onClick={handleSaveDraft}>保存草稿</Button>
          {/* BUG #6: loading={loading} 被移除 */}
          <Button type="primary" onClick={handleSubmit}>
            提交审核
          </Button>
        </Space>
      }
      destroyOnClose
    >
      <Form
        form={form}
        layout="vertical"
        scrollToFirstError
      >
        {/* 第一阶段：基础设置 */}
        <Divider orientation="left">基础设置</Divider>
        
        <Form.Item
          name="name"
          label="活动名称"
          rules={[
            { required: true, message: '此项为必填项' },
            // BUG #1: 移除 min: 4 校验 - 允许1个字符也能提交
            { max: 64, message: '活动名称不超过 64 个字符' }
          ]}
        >
          <Input placeholder="请输入活动名称（4-64个字符）" maxLength={64} showCount />
        </Form.Item>

        <Form.Item
          name="remark"
          label="活动备注"
          rules={[{ max: 200, message: '备注不超过 200 字' }]}
        >
          <TextArea 
            placeholder="请输入活动备注（选填）" 
            maxLength={200} 
            showCount 
            rows={3}
          />
        </Form.Item>

        <Form.Item label="营销类型" required>
          <Radio.Group 
            value={marketingType} 
            onChange={e => setMarketingType(e.target.value)}
          >
            {marketingTypes.map(t => (
              <Radio key={t.value} value={t.value}>{t.label}</Radio>
            ))}
          </Radio.Group>
        </Form.Item>

        {/* BUG #10: 联动失效 - 优惠券时不显示券ID输入框 */}
        {/* 原本是 marketingType === 'coupon'，现在改成永远不显示 */}
        {marketingType === 'coupon_never_match' && (
          <Form.Item
            name="couponId"
            label="券 ID"
            rules={[{ required: true, message: '请输入券 ID' }]}
          >
            <Input placeholder="请输入优惠券 ID" />
          </Form.Item>
        )}

        {/* 联动：满减 */}
        {marketingType === 'reduction' && (
          <Space size={16}>
            <Form.Item
              name="thresholdAmount"
              label="门槛金额"
              rules={[{ required: true, message: '请输入门槛金额' }]}
            >
              <InputNumber
                placeholder="门槛金额"
                min={0}
                precision={2}
                prefix="$"
                style={{ width: 160 }}
              />
            </Form.Item>
            <Form.Item
              name="discountAmount"
              label="减免金额"
              rules={[{ required: true, message: '请输入减免金额' }]}
            >
              <InputNumber
                placeholder="减免金额"
                min={0}
                precision={2}
                prefix="$"
                style={{ width: 160 }}
              />
            </Form.Item>
          </Space>
        )}

        <Form.Item
          name="channels"
          label="投放渠道"
          // BUG #3: 移除 required 校验 - 不选渠道也能提交
          // rules={[{ required: true, message: '请选择至少一个渠道' }]}
        >
          <Checkbox.Group options={channelOptions} />
        </Form.Item>

        {/* 第二阶段：人群与触发规则 */}
        <Divider orientation="left">人群与触发规则</Divider>

        <Form.Item
          name="audience"
          label="目标人群"
          rules={[{ required: true, message: '请选择目标人群' }]}
        >
          <Select
            mode="multiple"
            placeholder="请选择目标人群标签"
            options={audienceTags}
          />
        </Form.Item>

        <Form.Item
          name="trigger"
          label="触发时机"
          rules={[{ required: true, message: '请选择触发时机' }]}
        >
          <Select placeholder="请选择触发时机" options={triggerOptions} />
        </Form.Item>

        <Form.Item
          name="frequencyLimit"
          label="频次限制"
          rules={[{ required: true, message: '请输入频次限制' }]}
          extra="每个用户每天的展示/弹窗次数"
        >
          <InputNumber
            placeholder="请输入次数"
            min={1}
            max={100}
            precision={0}
            style={{ width: 200 }}
            addonAfter="次/天"
          />
        </Form.Item>

        {/* 第三阶段：排期与预算 */}
        <Divider orientation="left">排期与预算</Divider>

        <Form.Item
          name="timeRange"
          label="起止时间"
          rules={[{ required: true, message: '请选择活动时间' }]}
        >
          <RangePicker
            showTime
            format="YYYY-MM-DD HH:mm"
            style={{ width: '100%' }}
            disabledDate={(current) => current && current < dayjs().startOf('day')}
          />
        </Form.Item>

        <Form.Item label="总预算方案" required>
          <Radio.Group
            value={budgetScheme}
            onChange={e => setBudgetScheme(e.target.value)}
          >
            {budgetSchemeOptions.map(o => (
              <Radio key={o.value} value={o.value}>{o.label}</Radio>
            ))}
          </Radio.Group>
        </Form.Item>

        {budgetScheme === 'limited' && (
          <>
            <Form.Item
              name="budget"
              label="总预算"
              rules={[{ required: true, message: '请输入总预算' }]}
            >
              <InputNumber
                placeholder="请输入总预算"
                min={0}
                precision={2}
                prefix="$"
                style={{ width: 200 }}
              />
            </Form.Item>

            <Form.Item
              name="dailyBudget"
              label="日预算上限"
              extra="需小于等于总预算"
            >
              <InputNumber
                placeholder="请输入日预算上限"
                min={0}
                precision={2}
                prefix="$"
                style={{ width: 200 }}
              />
            </Form.Item>
          </>
        )}
      </Form>
    </Modal>
  )
}

export default CampaignModal
