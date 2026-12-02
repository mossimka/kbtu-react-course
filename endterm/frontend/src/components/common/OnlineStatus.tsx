import { WifiOutlined } from '@ant-design/icons';
import { Tag } from 'antd';
import { useOnlineStatus } from '../../hooks/useOnlineStatus.ts';

export function OnlineStatus() {
  const isOnline = useOnlineStatus();

  return (
    <Tag color={isOnline ? 'success' : 'warning'} icon={<WifiOutlined />}>
      {isOnline ? 'Online' : 'Offline'}
    </Tag>
  );
}
