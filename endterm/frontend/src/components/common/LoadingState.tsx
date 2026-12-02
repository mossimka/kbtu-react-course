import { Spin } from 'antd';
import styles from './StateView.module.css';

interface LoadingStateProps {
  message?: string;
}

export function LoadingState({ message = 'Scanning the cosmos...' }: LoadingStateProps) {
  return (
    <div className={styles.centered}>
      <Spin size="large" />
      <p className={styles.message}>{message}</p>
    </div>
  );
}
