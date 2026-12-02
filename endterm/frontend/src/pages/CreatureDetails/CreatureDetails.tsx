import { ArrowLeftOutlined, HeartFilled, HeartOutlined, RocketOutlined } from '@ant-design/icons';
import { Alert, Button, Card, Descriptions, Result, Space, Tag, Typography } from 'antd';
import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { AdoptModal } from '../../components/common/AdoptModal.tsx';
import { ErrorState } from '../../components/common/ErrorState.tsx';
import { LoadingState } from '../../components/common/LoadingState.tsx';
import { OfflineRedirect } from '../../components/common/OfflineRedirect.tsx';
import { useCreature } from '../../hooks/useCreature.ts';
import { useFavorites } from '../../hooks/useFavorites.ts';
import { ApiClientError } from '../../services/apiClient.ts';
import styles from './CreatureDetails.module.css';

export default function CreatureDetailsPage() {
  const { id } = useParams();
  const creatureQuery = useCreature(id);
  const { isFavorite, toggleFavorite, isMutating } = useFavorites();

  const [adoptOpen, setAdoptOpen] = useState(false);
  const [favoriteError, setFavoriteError] = useState<string | null>(null);

  if (creatureQuery.isLoading) {
    return <LoadingState message="Loading creature dossier..." />;
  }

  if (creatureQuery.isError) {
    const error = creatureQuery.error;
    if (error instanceof ApiClientError && error.status === 404) {
      return (
        <Result
          status="404"
          title="Creature Not Found"
          subTitle="No cosmic creature exists with that ID."
          extra={
            <Link to="/creatures">
              <Button type="primary">Back to Creatures</Button>
            </Link>
          }
        />
      );
    }

    return (
      <>
        <OfflineRedirect failed={!creatureQuery.data} />
        <ErrorState
          message={error instanceof Error ? error.message : 'Unable to load creature'}
          onRetry={() => void creatureQuery.refetch()}
        />
      </>
    );
  }

  const creature = creatureQuery.data;
  if (!creature) {
    return null;
  }

  const favorited = isFavorite(creature.id);

  const handleToggleFavorite = async () => {
    setFavoriteError(null);
    try {
      await toggleFavorite(creature);
    } catch (error) {
      setFavoriteError(error instanceof Error ? error.message : 'Unable to update favorites');
    }
  };

  return (
    <div className={styles.page}>
      <Link to="/creatures" className={styles.backLink}>
        <Button icon={<ArrowLeftOutlined />}>Back to Catalog</Button>
      </Link>

      {favoriteError ? (
        <Alert
          type="warning"
          showIcon
          closable
          message={favoriteError}
          onClose={() => setFavoriteError(null)}
        />
      ) : null}

      <Card>
        <div className={styles.header}>
          <div className={styles.identity}>
            <span className={styles.icon} aria-hidden="true">
              {creature.icon}
            </span>
            <div>
              <Typography.Title level={2} className={styles.title}>
                {creature.name}
              </Typography.Title>
              <Typography.Text type="secondary">Native to {creature.planet}</Typography.Text>
            </div>
          </div>

          <Space wrap>
            <Button
              icon={favorited ? <HeartFilled /> : <HeartOutlined />}
              loading={isMutating}
              onClick={() => void handleToggleFavorite()}
            >
              {favorited ? 'Favorited' : 'Add to Favorites'}
            </Button>
            <Button type="primary" icon={<RocketOutlined />} onClick={() => setAdoptOpen(true)}>
              Adopt Creature
            </Button>
          </Space>
        </div>

        <Typography.Paragraph className={styles.description}>
          {creature.description}
        </Typography.Paragraph>

        <Descriptions bordered column={{ xs: 1, sm: 2 }}>
          <Descriptions.Item label="Home Planet">{creature.planet}</Descriptions.Item>
          <Descriptions.Item label="Diet">
            <Tag color="blue">{creature.diet}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Temperament">
            <Tag>{creature.temperament}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Size">{creature.size}</Descriptions.Item>
          <Descriptions.Item label="Preferred Environment">
            <Tag color="purple">{creature.preferredEnvironment}</Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Danger Level">{creature.dangerLevel} / 10</Descriptions.Item>
          <Descriptions.Item label="Expected Lifespan">
            {creature.lifespanYears} Earth years
          </Descriptions.Item>
          <Descriptions.Item label="Daily Food Cost">
            {creature.dailyFoodCost.toFixed(2)} credits/day
          </Descriptions.Item>
          <Descriptions.Item label="Cataloged On" span={2}>
            {new Date(creature.createdAt).toLocaleDateString()}
          </Descriptions.Item>
        </Descriptions>
      </Card>

      <AdoptModal creature={creature} open={adoptOpen} onClose={() => setAdoptOpen(false)} />
    </div>
  );
}
