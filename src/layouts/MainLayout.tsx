import React, { useState } from 'react';
import type { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useLogoutMutation } from '../redux/services/userApi';
import { Layout, Menu, Button, theme } from "antd";
import { paths } from '../routes/paths';
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  HomeOutlined,
  InfoCircleOutlined,
  UserOutlined,
  LogoutOutlined,
} from '@ant-design/icons';

interface MainLayoutProps {
  children: ReactNode;
}

const { Header, Footer, Content, Sider } = Layout;

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const [logout, { isLoading }] = useLogoutMutation();
  const [collapsed, setCollapsed] = useState(false);
  const { token } = theme.useToken();
  const location = useLocation();
  const navigate = useNavigate();

  const toggleCollapsed = () => {
    setCollapsed(!collapsed);
  };

  const handleLogout = () => {
    logout({ refreshToken: localStorage.getItem('refreshToken') || '' }).unwrap().then(() => {
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');

      navigate(paths.login);
    });
  };

  const menuItems = [
    {
      key: paths.root,
      icon: <HomeOutlined />,
      label: <Link to={paths.root}>Accueil</Link>,
    },
    {
      key: paths.projet,
      icon: <InfoCircleOutlined />,
      label: <Link to={paths.projet}>Mes projets</Link>,
    },
    {
      key: 'user',
      icon: <UserOutlined />,
      label: 'Utilisateur',
      children: [
        {
          key: paths.login,
          icon: <LogoutOutlined className='!text-red-500' />,
          label: <Link className='!text-red-500' to={paths.login} onClick={handleLogout}>{isLoading ? 'Deconnexion...' : 'Se deconnecter'}</Link>,
        },
      ],
    },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        theme="light"
        style={{
          boxShadow: '2px 0 8px 0 rgba(29,35,41,.05)',
        }}
      >
        <div style={{ padding: '16px', textAlign: 'center' }}>
          <h2 style={{ margin: 0, fontSize: collapsed ? '14px' : '18px' }}>
            {collapsed ? 'TF' : 'Tasks Flow'}
          </h2>
        </div>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          style={{ borderRight: 0 }}
          items={menuItems}
        />
      </Sider>
      <Layout>
        <Header style={{ padding: '0 16px', background: token.colorBgContainer, borderBottom: '1px solid rgba(5,5,5,0.06)' }}>
          <Button
            type="text"
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={toggleCollapsed}
            style={{ fontSize: '16px', width: 64, height: 64 }}
          />
        </Header>
        <Content style={{ margin: '24px 16px', padding: 24, minHeight: 280, background: token.colorBgContainer }}>
          {children}
        </Content>
        <Footer style={{ textAlign: 'center' }}>
          Taks Flow ©{new Date().getFullYear()} Créé avec Ant Design
        </Footer>
      </Layout>
    </Layout>
  );
};

export default MainLayout;
