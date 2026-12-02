import {
  CompassOutlined,
  DashboardOutlined,
  HeartOutlined,
  HomeOutlined,
  InfoCircleOutlined,
  LogoutOutlined,
  RocketOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useQueryClient } from '@tanstack/react-query';
import { Badge, Button, Layout, Menu, Space } from 'antd';
import { Suspense } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router';
import { queryKeys } from '../../services/queryKeys.ts';
import { logoutUser } from '../../store/authSlice.ts';
import { useAppDispatch, useAppSelector } from '../../store/hooks.ts';
import { ColdStartBanner } from '../common/ColdStartBanner.tsx';
import { LoadingState } from '../common/LoadingState.tsx';
import { OnlineStatus } from '../common/OnlineStatus.tsx';
import styles from './MainLayout.module.css';

const { Header, Content, Footer } = Layout;
const CURRENT_YEAR = new Date().getFullYear();

export function MainLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();

  const { user, status } = useAppSelector((state) => state.auth);
  const guestFavoritesCount = useAppSelector((state) => state.guestFavorites.items.length);

  const navItems = [
    { key: '/', icon: <HomeOutlined />, label: <Link to="/">Home</Link> },
    { key: '/creatures', icon: <CompassOutlined />, label: <Link to="/creatures">Creatures</Link> },
    {
      key: '/dashboard',
      icon: <DashboardOutlined />,
      label: <Link to="/dashboard">Dashboard</Link>,
    },
    { key: '/habitats', icon: <RocketOutlined />, label: <Link to="/habitats">Habitats</Link> },
    { key: '/profile', icon: <UserOutlined />, label: <Link to="/profile">Profile</Link> },
    { key: '/about', icon: <InfoCircleOutlined />, label: <Link to="/about">About</Link> },
  ];

  const selectedKey =
    navItems.find((item) =>
      item.key === '/' ? location.pathname === '/' : location.pathname.startsWith(item.key),
    )?.key ?? '';

  const handleLogout = () => {
    void dispatch(logoutUser());
    for (const queryKey of [
      queryKeys.habitats.all,
      queryKeys.favorites.all,
      queryKeys.adoptions.all,
      queryKeys.dashboard.all,
    ]) {
      queryClient.removeQueries({ queryKey });
    }
    navigate('/');
  };

  return (
    <Layout className={styles.layout}>
      <ColdStartBanner />
      <Header className={styles.header}>
        <div className={styles.headerInner}>
          <Link to="/" className={styles.brand}>
            <span aria-hidden="true">🪐</span>
            <span>StarPaws</span>
          </Link>

          <Menu
            theme="dark"
            mode="horizontal"
            selectedKeys={selectedKey ? [selectedKey] : []}
            items={navItems}
            className={styles.menu}
          />

          <Space size="middle" className={styles.actions}>
            <OnlineStatus />
            {status === 'authenticated' && user ? (
              <>
                <Link to="/profile" className={styles.userLink}>
                  <UserOutlined /> {user.displayName}
                </Link>
                <Button size="small" icon={<LogoutOutlined />} onClick={handleLogout} ghost>
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Badge count={guestFavoritesCount} size="small" offset={[-2, 2]}>
                  <Link to="/creatures" className={styles.guestFavLink} title="Guest favorites">
                    <HeartOutlined />
                  </Link>
                </Badge>
                <Link to="/login">
                  <Button size="small" ghost>
                    Login
                  </Button>
                </Link>
                <Link to="/signup">
                  <Button size="small" type="primary">
                    Sign Up
                  </Button>
                </Link>
              </>
            )}
          </Space>
        </div>
      </Header>

      <Content className={styles.content}>
        <div className={styles.container}>
          <Suspense fallback={<LoadingState />}>
            <Outlet />
          </Suspense>
        </div>
      </Content>

      <Footer className={styles.footer}>StarPaws Cosmic Pet Adoption &copy; {CURRENT_YEAR}</Footer>
    </Layout>
  );
}
