import { Button, Empty } from 'antd';
import styles from './StateView.module.css';

interface EmptyStateProps {
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  description = 'No cosmic records found.',
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className={styles.centered}>
      <Empty description={description}>
        {actionLabel && onAction ? (
          <Button type="primary" onClick={onAction}>
            {actionLabel}
          </Button>
        ) : null}
      </Empty>
    </div>
  );
}
