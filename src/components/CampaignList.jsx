import React, { useState, useEffect } from 'react'
import {
  Table, Button, Input, Select, Space, Tag, Progress, Switch,
  Modal, message, Popconfirm, Empty, Tooltip
} from 'antd'
import {
  PlusOutlined, SearchOutlined, DeleteOutlined, ExportOutlined,
  AppstoreOutlined, MobileOutlined, DesktopOutlined
} from '@ant-design/icons'
import CampaignModal from './CampaignModal'
import { mockCampaigns } from '../data/mockData'

const { Option } = Select

// BUG #7: 状态配置颜色错误 - 进行中(active)显示红色而不是绿色
const statusConfig = {
  draft: { color: 'default', text: '草稿' },
  pending: { color: 'processing', text: '审核中' },
  active: { color: 'error', text: '进行中' },  // BUG: 应该是 'success'
  paused: { color: 'warning', text: '已暂停' },
  ended: { color: 'success', text: '已结束' }   // BUG: 应该是 'error'
}

// 类型配置
const typeOptions = [
  { label: '满减优惠', value: 'reduction' },
  { label: '折扣促销', value: 'discount' },
  { label: '拉新礼包', value: 'newbie' },
  { label: '会员专属', value: 'member' }
]

const typeTextMap = {
  reduction: '满减优惠',
  discount: '折扣促销',
  newbie: '拉新礼包',
  member: '会员专属'
}

function CampaignList() {
  const [campaigns, setCampaigns] = useState([])
  const [loading, setLoading] = useState(false)
  const [selectedRowKeys, setSelectedRowKeys] = useState([])
  const [modalVisible, setModalVisible] = useState(false)
  const [editingCampaign, setEditingCampaign] = useState(null)
  
  // 筛选状态
  const [searchKeyword, setSearchKeyword] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState([])
  
  // 分页
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0
  })

  // 加载数据
  useEffect(() => {
    loadCampaigns()
  }, [searchKeyword, statusFilter, typeFilter, pagination.current, pagination.pageSize])

  const loadCampaigns = () => {
    setLoading(true)
    // 模拟 API 请求
    setTimeout(() => {
      let filtered = [...mockCampaigns]
      
      // 关键词搜索
      if (searchKeyword) {
        filtered = filtered.filter(c => 
          c.name.includes(searchKeyword) || c.id.includes(searchKeyword)
        )
      }
      
      // 状态筛选
      if (statusFilter !== 'all') {
        filtered = filtered.filter(c => c.status === statusFilter)
      }
      
      // 类型筛选
      if (typeFilter.length > 0) {
        filtered = filtered.filter(c => typeFilter.includes(c.type))
      }
      
      setPagination(prev => ({ ...prev, total: filtered.length }))
      
      // 分页
      const start = (pagination.current - 1) * pagination.pageSize
      const end = start + pagination.pageSize
      setCampaigns(filtered.slice(start, end))
      setLoading(false)
    }, 300)
  }

  // 开关切换
  const handleToggle = (record, checked) => {
    // BUG #4: 移除时间范围校验 - 活动时间外也能开启
    // const now = new Date()
    // const startTime = new Date(record.startTime)
    // const endTime = new Date(record.endTime)
    // 
    // if (checked && (now < startTime || now > endTime)) {
    //   message.warning('当前时间不在活动范围内，无法开启')
    //   return
    // }
    
    setCampaigns(prev => prev.map(c => 
      c.id === record.id 
        ? { ...c, status: checked ? 'active' : 'paused' }
        : c
    ))
    // BUG #9: 移除 Toast 提示
    // message.success(checked ? '活动已开启' : '活动已暂停')
  }

  // 编辑活动
  const handleEdit = (record) => {
    // BUG #5: 移除已结束活动的编辑限制
    // if (record.status === 'ended') {
    //   Modal.warning({
    //     title: '无法编辑',
    //     content: '该活动已结束，不可编辑，请克隆后重新发布'
    //   })
    //   return
    // }
    setEditingCampaign(record)
    setModalVisible(true)
  }

  // 新建活动
  const handleCreate = () => {
    setEditingCampaign(null)
    setModalVisible(true)
  }

  // 批量删除
  const handleBatchDelete = () => {
    setCampaigns(prev => prev.filter(c => !selectedRowKeys.includes(c.id)))
    setSelectedRowKeys([])
    // BUG #9: 移除 Toast 提示
    // message.success('删除成功')
  }

  // 批量导出
  const handleBatchExport = () => {
    // BUG #9: 移除 Toast 提示
    // message.success(`已导出 ${selectedRowKeys.length} 条活动数据`)
    setSelectedRowKeys([])
  }

  // 保存活动
  const handleSave = (values, isDraft) => {
    if (editingCampaign) {
      // 编辑
      setCampaigns(prev => prev.map(c => 
        c.id === editingCampaign.id 
          ? { ...c, ...values, status: isDraft ? 'draft' : 'pending' }
          : c
      ))
      // BUG #9: 移除 Toast 提示
      // message.success(isDraft ? '草稿已保存' : '已提交审核')
    } else {
      // 新建
      const newCampaign = {
        id: `CP${Date.now()}`,
        ...values,
        status: isDraft ? 'draft' : 'pending',
        budgetUsed: 0,
        ctr: 0,
        cvr: 0
      }
      setCampaigns(prev => [newCampaign, ...prev])
      // BUG #9: 移除 Toast 提示
      // message.success(isDraft ? '草稿已保存' : '已提交审核')
    }
    setModalVisible(false)
    setEditingCampaign(null)
  }

  // 平台图标
  const renderPlatformIcons = (channels) => {
    const icons = {
      ios: <MobileOutlined style={{ color: '#999' }} />,
      android: <MobileOutlined style={{ color: '#52c41a' }} />,
      h5: <AppstoreOutlined style={{ color: '#1890ff' }} />,
      pc: <DesktopOutlined style={{ color: '#722ed1' }} />
    }
    return (
      <Space size={4}>
        {channels?.map(c => (
          <Tooltip key={c} title={c.toUpperCase()}>
            {icons[c]}
          </Tooltip>
        ))}
      </Space>
    )
  }

  const columns = [
    {
      title: '活动信息',
      dataIndex: 'name',
      key: 'name',
      width: 280,
      render: (text, record) => (
        <Space direction="vertical" size={0}>
          <Space>
            <a onClick={() => handleEdit(record)}>{text}</a>
            {renderPlatformIcons(record.channels)}
          </Space>
          <span style={{ color: '#999', fontSize: 12 }}>ID: {record.id}</span>
        </Space>
      )
    },
    {
      title: '活动类型',
      dataIndex: 'type',
      key: 'type',
      width: 120,
      render: type => typeTextMap[type] || type
    },
    {
      title: '预算进度',
      key: 'budget',
      width: 200,
      render: (_, record) => {
        // BUG #8: 预算进度条永远显示 0%
        const percent = 0  // 原本是计算的百分比
        // const percent = record.budget 
        //   ? Math.round((record.budgetUsed / record.budget) * 100)
        //   : 0
        return (
          <Space direction="vertical" size={0} style={{ width: '100%' }}>
            <Progress percent={percent} size="small" />
            <span style={{ color: '#999', fontSize: 12 }}>
              ${record.budgetUsed?.toLocaleString()} / ${record.budget?.toLocaleString() || '不限'}
            </span>
          </Space>
        )
      }
    },
    {
      title: '转化指标',
      key: 'metrics',
      width: 150,
      render: (_, record) => (
        <Space direction="vertical" size={0}>
          <span>CTR: {(record.ctr * 100).toFixed(2)}%</span>
          <span>CVR: {(record.cvr * 100).toFixed(2)}%</span>
        </Space>
      )
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: status => {
        const config = statusConfig[status]
        return <Tag color={config?.color}>{config?.text || status}</Tag>
      }
    },
    {
      title: '开关',
      key: 'toggle',
      width: 80,
      render: (_, record) => (
        <Switch
          checked={record.status === 'active'}
          disabled={record.status === 'ended' || record.status === 'draft' || record.status === 'pending'}
          onChange={(checked) => handleToggle(record, checked)}
        />
      )
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      render: (_, record) => (
        <Space>
          <a onClick={() => handleEdit(record)}>编辑</a>
          <Popconfirm
            title="确定删除此活动？"
            onConfirm={() => {
              setCampaigns(prev => prev.filter(c => c.id !== record.id))
              // BUG #9: 移除 Toast 提示
              // message.success('删除成功')
            }}
          >
            <a style={{ color: '#f5222d' }}>删除</a>
          </Popconfirm>
        </Space>
      )
    }
  ]

  return (
    <div style={{ padding: 24 }}>
      {/* 筛选工具栏 */}
      <Space style={{ marginBottom: 16 }} wrap>
        <Input
          placeholder="搜索活动名称或 ID"
          prefix={<SearchOutlined />}
          style={{ width: 240 }}
          value={searchKeyword}
          onChange={e => {
            setSearchKeyword(e.target.value)
            setPagination(prev => ({ ...prev, current: 1 }))
          }}
          allowClear
        />
        <Select
          placeholder="状态筛选"
          style={{ width: 140 }}
          value={statusFilter}
          onChange={v => {
            setStatusFilter(v)
            setPagination(prev => ({ ...prev, current: 1 }))
          }}
        >
          <Option value="all">全部状态</Option>
          <Option value="draft">草稿</Option>
          <Option value="pending">审核中</Option>
          <Option value="active">进行中</Option>
          <Option value="paused">已暂停</Option>
          <Option value="ended">已结束</Option>
        </Select>
        <Select
          placeholder="类型筛选"
          style={{ width: 200 }}
          mode="multiple"
          value={typeFilter}
          onChange={v => {
            setTypeFilter(v)
            setPagination(prev => ({ ...prev, current: 1 }))
          }}
          options={typeOptions}
          maxTagCount={1}
          allowClear
        />
        <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
          新建活动
        </Button>
      </Space>

      {/* 批量操作 */}
      {selectedRowKeys.length > 0 && (
        <Space style={{ marginBottom: 16 }}>
          <span>已选择 {selectedRowKeys.length} 项</span>
          <Popconfirm title="确定批量删除？" onConfirm={handleBatchDelete}>
            <Button icon={<DeleteOutlined />} danger>批量删除</Button>
          </Popconfirm>
          <Button icon={<ExportOutlined />} onClick={handleBatchExport}>批量导出</Button>
        </Space>
      )}

      {/* 数据列表 */}
      <Table
        rowKey="id"
        columns={columns}
        dataSource={campaigns}
        loading={loading}
        rowSelection={{
          selectedRowKeys,
          onChange: setSelectedRowKeys
        }}
        pagination={{
          ...pagination,
          showSizeChanger: true,
          showQuickJumper: true,
          showTotal: total => `共 ${total} 条`,
          onChange: (page, pageSize) => {
            setPagination(prev => ({ ...prev, current: page, pageSize }))
          }
        }}
        locale={{
          emptyText: <Empty description="暂无相关活动，请调整搜索条件" />
        }}
      />

      {/* 创建/编辑弹窗 */}
      <CampaignModal
        visible={modalVisible}
        campaign={editingCampaign}
        campaigns={campaigns}
        onCancel={() => {
          setModalVisible(false)
          setEditingCampaign(null)
        }}
        onSave={handleSave}
      />
    </div>
  )
}

export default CampaignList
