import { Card, Layout } from 'antd';
import { Suspense } from 'react';
import { Link, Outlet } from 'react-router';
import { ColdStartBanner } from '../common/ColdStartBanner.tsx';
import { LoadingState } from '../common/LoadingState.tsx';
import { OnlineStatus } from '../common/OnlineStatus.tsx';
import styles from './AuthLayout.module.css';

const { Content } = Layout;

export function AuthLayout() {
  return (
    <Layout className={styles.layout}>
      <ColdStartBanner />
      <Content className={styles.content}>
        <div className={styles.topBar}>
          <Link to="/" className={styles.brand}>
            <span aria-hidden="true">🪐</span> StarPaws
          </Link>
          <OnlineStatus />
        </div>
        <Card className={styles.card}>
          <Suspense fallback={<LoadingState />}>
            <Outlet />
          </Suspense>
        </Card>
      </Content>
    </Layout>
  );
}
