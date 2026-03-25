import React, { useState } from 'react'
import { Layout, Menu, Breadcrumb, Avatar, Dropdown, Space } from 'antd'
import {
  DashboardOutlined,
  FundProjectionScreenOutlined,
  AppstoreOutlined,
  SettingOutlined,
  UserOutlined,
  LogoutOutlined
} from '@ant-design/icons'
import CampaignList from './components/CampaignList'

const { Header, Sider, Content } = Layout

const menuItems = [
  { key: 'dashboard', icon: <DashboardOutlined />, label: '工作台' },
  { key: 'campaigns', icon: <FundProjectionScreenOutlined />, label: '活动管理' },
  { key: 'assets', icon: <AppstoreOutlined />, label: '资产库' },
  { key: 'settings', icon: <SettingOutlined />, label: '系统设置' },
]

const userMenuItems = [
  { key: 'profile', icon: <UserOutlined />, label: '个人中心' },
  { type: 'divider' },
  { key: 'logout', icon: <LogoutOutlined />, label: '退出登录' },
]

function App() {
  const [selectedKey, setSelectedKey] = useState('campaigns')
  const [collapsed, setCollapsed] = useState(false)

  const getBreadcrumb = () => {
    const map = {
      dashboard: '工作台',
      campaigns: '活动管理',
      assets: '资产库',
      settings: '系统设置'
    }
    return map[selectedKey] || ''
  }

  const renderContent = () => {
    switch (selectedKey) {
      case 'campaigns':
        return <CampaignList />
      case 'dashboard':
        return <div style={{ padding: 24, textAlign: 'center', color: '#999' }}>工作台开发中...</div>
      case 'assets':
        return <div style={{ padding: 24, textAlign: 'center', color: '#999' }}>资产库开发中...</div>
      case 'settings':
        return <div style={{ padding: 24, textAlign: 'center', color: '#999' }}>系统设置开发中...</div>
      default:
        return null
    }
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider 
        collapsible 
        collapsed={collapsed} 
        onCollapse={setCollapsed}
        style={{ background: '#001529' }}
      >
        <div style={{ 
          height: 64, 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          color: '#fff',
          fontSize: collapsed ? 14 : 16,
          fontWeight: 'bold',
          borderBottom: '1px solid rgba(255,255,255,0.1)'
        }}>
          {collapsed ? 'SCM' : 'Smart Campaign'}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          items={menuItems}
          onClick={({ key }) => setSelectedKey(key)}
        />
      </Sider>
      <Layout>
        <Header style={{ 
          background: '#fff', 
          padding: '0 24px', 
          display: 'flex', 
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: '0 1px 4px rgba(0,0,0,0.08)'
        }}>
          <Breadcrumb items={[
            { title: '首页' },
            { title: getBreadcrumb() }
          ]} />
          <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
            <Space style={{ cursor: 'pointer' }}>
              <Avatar icon={<UserOutlined />} style={{ backgroundColor: '#1890ff' }} />
              <span>管理员</span>
            </Space>
          </Dropdown>
        </Header>
        <Content style={{ margin: 24, background: '#fff', borderRadius: 8, overflow: 'hidden' }}>
          {renderContent()}
        </Content>
      </Layout>
    </Layout>
  )
}

export default App
