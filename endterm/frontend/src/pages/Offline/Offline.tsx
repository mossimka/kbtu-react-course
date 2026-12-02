import { WifiOutlined } from '@ant-design/icons';
import { Button, Result, Space } from 'antd';
import { Link, useLocation, useNavigate } from 'react-router';
import { useOnlineStatus } from '../../hooks/useOnlineStatus.ts';
import styles from './Offline.module.css';

export default function OfflinePage() {
  const isOnline = useOnlineStatus();
  const location = useLocation();
  const navigate = useNavigate();
  const retryPath = (location.state as { retryPath?: string } | null)?.retryPath;

  const handleRetry = () => {
    if (retryPath) {
      navigate(retryPath, { replace: true });
    } else {
      window.location.reload();
    }
  };

  return (
    <div className={styles.page}>
      <Result
        icon={<WifiOutlined />}
        status={isOnline ? 'success' : 'warning'}
        title={isOnline ? 'Connection Restored' : 'You Are Offline'}
        subTitle={
          isOnline
            ? 'Your connection is back. You can return to the live catalog.'
            : 'This page requires data that has not been cached yet. Previously visited creature lists and details remain available offline.'
        }
        extra={
          <Space>
            <Link to="/creatures">
              <Button type="primary">Browse Cached Creatures</Button>
            </Link>
            <Button onClick={handleRetry}>Retry</Button>
          </Space>
        }
      />
    </div>
  );
}
