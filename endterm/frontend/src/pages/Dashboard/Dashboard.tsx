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
import { ErrorState } from '../../components/common/ErrorState.tsx';
import { LoadingState } from '../../components/common/LoadingState.tsx';
import { OfflineRedirect } from '../../components/common/OfflineRedirect.tsx';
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
      <>
        <OfflineRedirect failed={!dashboardQuery.data} />
        <ErrorState
          message={
            dashboardQuery.error instanceof Error
              ? dashboardQuery.error.message
              : 'Unable to load dashboard'
          }
          onRetry={() => void dashboardQuery.refetch()}
        />
      </>
    );
  }

  const dashboard = dashboardQuery.data;
  if (!dashboard) {
    return null;
  }

  const { stats, breakdowns } = dashboard;
  const totalAdoptions = Math.max(1, stats.totalAdoptedCreatures);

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
        <Col xs={24} lg={12}>
          <Card title="Adoptions by Diet">
            {breakdowns.byDiet.length === 0 ? (
              <EmptyState
                description="Adopt creatures to see your diet breakdown."
                actionLabel="Browse Creatures"
                onAction={() => navigate('/creatures')}
              />
            ) : (
              <List
                dataSource={breakdowns.byDiet}
                renderItem={(item) => (
                  <List.Item
                    className={styles.clickableRow}
                    onClick={() => navigate(`/creatures?diet=${encodeURIComponent(item.diet)}`)}
                  >
                    <div className={styles.breakdownItem}>
                      <div className={styles.breakdownHeader}>
                        <span className={styles.breakdownLabel}>{item.diet}</span>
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

        <Col xs={24} lg={12}>
          <Card title="Adoptions by Planet">
            {breakdowns.byPlanet.length === 0 ? (
              <EmptyState
                description="Adopt creatures to see your origin planet breakdown."
                actionLabel="Browse Creatures"
                onAction={() => navigate('/creatures')}
              />
            ) : (
              <List
                dataSource={breakdowns.byPlanet}
                renderItem={(item) => (
                  <List.Item
                    className={styles.clickableRow}
                    onClick={() => navigate(`/creatures?planet=${encodeURIComponent(item.planet)}`)}
                  >
                    <div className={styles.breakdownItem}>
                      <div className={styles.breakdownHeader}>
                        <span className={styles.breakdownLabel}>{item.planet}</span>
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
      </Row>
    </div>
  );
}
