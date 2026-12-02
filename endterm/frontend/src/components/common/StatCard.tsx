import { Card, Statistic } from 'antd';
import type { ReactNode } from 'react';
import styles from './StatCard.module.css';

interface StatCardProps {
  title: string;
  value: string | number;
  prefix?: ReactNode;
  suffix?: string;
  subtitle?: string;
  onClick?: () => void;
}

export function StatCard({ title, value, prefix, suffix, subtitle, onClick }: StatCardProps) {
  return (
    <Card
      hoverable={Boolean(onClick)}
      onClick={onClick}
      className={onClick ? styles.clickableCard : undefined}
    >
      <Statistic title={title} value={value} prefix={prefix} suffix={suffix} />
      {subtitle ? <p className={styles.subtitle}>{subtitle}</p> : null}
    </Card>
  );
}
