import React, { useState } from 'react';
import { Layout, Menu, Breadcrumb, theme } from 'antd';
import {
  PieChartOutlined,
  UserOutlined,
  BookOutlined,
  PictureOutlined,
} from '@ant-design/icons';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import type { MenuProps } from 'antd';
import { usePermission } from '../hooks/usePermission';

const { Header, Content, Footer, Sider } = Layout;


const items: any[] = [
  {
    key: "/",
    icon: <PieChartOutlined />,
    label: "Dashboard",
    permission: "admin"
  },
  {
    key: "system",
    label: "系统管理",
    icon: <UserOutlined />,
    permission: "admin",
    children: [
      {
        label: "用户管理",
        key: "/system/user",
        permission: "admin",
      },
      {
        label: "角色管理",
        key: "/system/role",
        permission: "admin",
      },
      {
        label: "菜单管理",
        key: "/system/menu",
        permission: "admin",
      }
    ]
  },
  {
    key: "course",
    label: "课程管理",
    icon: <BookOutlined />,
    permission: "admin",
    children: [
      {
        label: "添加课程",
        key: "/course/add",
        permission: "admin",
      },
      {
        label: "课程列表",
        key: "/course/list",
        permission: "admin",
      }
    ]
  },
  {
    key: "banner",
    label: "Banner管理",
    icon: <PictureOutlined />,
    permission: "admin",
    children: [
      {
        label: "Banner列表",
        key: "/banner/list",
        permission: "admin",
      }
    ]
  }
];

// 过滤用户拥有的菜单


const MainLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();
  const navigate = useNavigate();
  const location = useLocation();

  const handleMenuClick: MenuProps['onClick'] = ({ key }) => {
    if (key.startsWith('/')) {
      navigate(key);
    }
  };



  //2. 从所有菜单中过滤出当前用户能看到的
  const { filterMenu } = usePermission()
  const visibleMenus = filterMenu(items);  
  console.log(visibleMenus);
  
  console.log("--------------");



  return (
    <Layout
      style={{
        minWidth: "100vw",
        minHeight: '100vh',
      }}
    >
      <Sider collapsible collapsed={collapsed} onCollapse={(value) => setCollapsed(value)}>
        <div className="demo-logo-vertical" style={{ height: 32, margin: 16, background: 'rgba(255, 255, 255, 0.2)' }} />
        <Menu
          theme="dark"
          defaultSelectedKeys={['/']}
          selectedKeys={[location.pathname]}
          mode="inline"
          items={visibleMenus}
          onClick={handleMenuClick}
        />
      </Sider>
      <Layout>
        <Header
          style={{
            padding: 0,
            background: colorBgContainer,
          }}
        />
        <Content
          style={{
            margin: '0 16px',
          }}
        >
          <Breadcrumb
            style={{
              margin: '16px 0',
            }}
            items={[
              { title: 'User' },
              { title: 'Bill' },
            ]}
          />
          <div
            style={{
              padding: 24,
              minHeight: 360,
              background: colorBgContainer,
              borderRadius: borderRadiusLG,
            }}
          >
            <Outlet />
          </div>
        </Content>
        <Footer
          style={{
            textAlign: 'center',
          }}
        >
          Ant Design ©{new Date().getFullYear()} Created by Ant UED
        </Footer>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
