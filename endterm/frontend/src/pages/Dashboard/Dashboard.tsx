import {
  DollarOutlined,
  FireOutlined,
  HeartOutlined,
  HomeOutlined,
  SmileOutlined,
} from '@ant-design/icons';
import { Card, Col, List, Progress, Row, Tag, Typography } from 'antd';
import { useNavigate } from 'react-router';
import { EmptyState } from '../../components/common/EmptyState.tsx';
import { LoadingState } from '../../components/common/LoadingState.tsx';
import { QueryErrorState } from '../../components/common/QueryErrorState.tsx';
import { StatCard } from '../../components/common/StatCard.tsx';
import { useDashboard } from '../../hooks/useDashboard.ts';
import styles from './Dashboard.module.css';

export default function DashboardPage() {
  const navigate = useNavigate();
  const dashboardQuery = useDashboard();

  if (dashboardQuery.isLoading) {
    return <LoadingState message="Crunching sanctuary telemetry..." />;
  }

  if (dashboardQuery.isError) {
    return (
      <QueryErrorState
        error={dashboardQuery.error}
        fallback="Unable to load dashboard"
        failed={!dashboardQuery.data}
        onRetry={() => void dashboardQuery.refetch()}
      />
    );
  }

  const dashboard = dashboardQuery.data;
  if (!dashboard) {
    return null;
  }

  const { stats, breakdowns } = dashboard;
  const totalAdoptions = Math.max(1, stats.totalAdoptedCreatures);
  const breakdownSections = [
    {
      title: 'Adoptions by Diet',
      emptyDescription: 'Adopt creatures to see your diet breakdown.',
      items: breakdowns.byDiet.map((item) => ({
        label: item.diet,
        count: item.count,
        to: `/creatures?diet=${encodeURIComponent(item.diet)}`,
      })),
    },
    {
      title: 'Adoptions by Planet',
      emptyDescription: 'Adopt creatures to see your origin planet breakdown.',
      items: breakdowns.byPlanet.map((item) => ({
        label: item.planet,
        count: item.count,
        to: `/creatures?planet=${encodeURIComponent(item.planet)}`,
      })),
    },
  ];

  return (
    <div className={styles.page}>
      <div>
        <Typography.Title level={2} className={styles.title}>
          Sanctuary Dashboard
        </Typography.Title>
        <Typography.Paragraph className={styles.subtitle}>
          Live server-side telemetry across your habitats, adoptions, and feeding budget. Click any
          breakdown item to explore matching creatures.
        </Typography.Paragraph>
      </div>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="Total Habitats"
            value={stats.totalHabitats}
            prefix={<HomeOutlined />}
            subtitle={`Combined budget: ${stats.totalDailyBudget.toFixed(2)} cr/day`}
            onClick={() => navigate('/habitats')}
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="Adopted Creatures"
            value={stats.totalAdoptedCreatures}
            prefix={<HeartOutlined />}
            subtitle={`${stats.totalFavorites} saved favorites`}
            onClick={() => navigate('/profile')}
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="Average Happiness"
            value={stats.averageHappiness !== null ? stats.averageHappiness : 'N/A'}
            suffix={stats.averageHappiness !== null ? '/ 100' : undefined}
            prefix={<SmileOutlined />}
            subtitle="Across all adopted companions"
            onClick={() => navigate('/habitats')}
          />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title="Daily Feeding Cost"
            value={stats.totalDailyFeedCost.toFixed(2)}
            suffix="cr"
            prefix={<DollarOutlined />}
            subtitle={
              stats.mostDangerousPet
                ? `Top threat: ${stats.mostDangerousPet.icon} ${stats.mostDangerousPet.name} (${stats.mostDangerousPet.dangerLevel}/10)`
                : 'No adopted threats yet'
            }
            onClick={
              stats.mostDangerousPet
                ? () => navigate(`/creatures/${stats.mostDangerousPet?.creatureId}`)
                : undefined
            }
          />
        </Col>
      </Row>

      {stats.mostDangerousPet ? (
        <Card
          className={styles.dangerHighlight}
          hoverable
          onClick={() => navigate(`/creatures/${stats.mostDangerousPet?.creatureId}`)}
        >
          <div className={styles.dangerRow}>
            <div>
              <Typography.Text type="secondary">
                <FireOutlined /> Most Dangerous Adopted Pet
              </Typography.Text>
              <Typography.Title level={4} className={styles.dangerTitle}>
                {stats.mostDangerousPet.icon} {stats.mostDangerousPet.name}
              </Typography.Title>
              <Typography.Text type="secondary">
                Housed in {stats.mostDangerousPet.habitatName} · From{' '}
                {stats.mostDangerousPet.planet}
              </Typography.Text>
            </div>
            <Tag color="volcano">Danger {stats.mostDangerousPet.dangerLevel}/10</Tag>
          </div>
        </Card>
      ) : null}

      <Row gutter={[16, 16]}>
        {breakdownSections.map((section) => (
          <Col key={section.title} xs={24} lg={12}>
            <Card title={section.title}>
              {section.items.length === 0 ? (
                <EmptyState
                  description={section.emptyDescription}
                  actionLabel="Browse Creatures"
                  onAction={() => navigate('/creatures')}
                />
              ) : (
                <List
                  dataSource={section.items}
                  renderItem={(item) => (
                    <List.Item className={styles.clickableRow} onClick={() => navigate(item.to)}>
                      <div className={styles.breakdownItem}>
                        <div className={styles.breakdownHeader}>
                          <span className={styles.breakdownLabel}>{item.label}</span>
                          <span>{item.count}</span>
                        </div>
                        <Progress
                          percent={Math.round((item.count / totalAdoptions) * 100)}
                          showInfo={false}
                        />
                      </div>
                    </List.Item>
                  )}
                />
              )}
            </Card>
          </Col>
        ))}
      </Row>
    </div>
  );
}
