import { DeleteOutlined, HeartFilled, RocketOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  Col,
  Descriptions,
  List,
  Popconfirm,
  Row,
  Space,
  Tag,
  Typography,
} from 'antd';
import { useState } from 'react';
import { Link } from 'react-router';
import { AdoptModal } from '../../components/common/AdoptModal.tsx';
import { ErrorState } from '../../components/common/ErrorState.tsx';
import { LoadingState } from '../../components/common/LoadingState.tsx';
import { OfflineRedirect } from '../../components/common/OfflineRedirect.tsx';
import { useAdoption } from '../../hooks/useAdoption.ts';
import { useAdoptions } from '../../hooks/useAdoptions.ts';
import { useFavorites } from '../../hooks/useFavorites.ts';
import { useOnlineStatus } from '../../hooks/useOnlineStatus.ts';
import { useAppSelector } from '../../store/hooks.ts';
import type { Creature } from '../../types/creature.ts';
import styles from './Profile.module.css';

export default function ProfilePage() {
  const user = useAppSelector((state) => state.auth.user);
  const isOnline = useOnlineStatus();
  const {
    favorites,
    isLoading: favLoading,
    isError: favError,
    toggleFavorite,
    refetch,
  } = useFavorites();
  const adoptionsQuery = useAdoptions();
  const { releaseMutation } = useAdoption();

  const [adoptTarget, setAdoptTarget] = useState<Creature | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const handleUnfavorite = async (creature: Creature) => {
    setActionError(null);
    try {
      await toggleFavorite(creature);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Unable to remove favorite');
    }
  };

  const handleRelease = async (adoptionId: string) => {
    setActionError(null);
    try {
      await releaseMutation.mutateAsync(adoptionId);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Unable to release creature');
    }
  };

  return (
    <div className={styles.page}>
      <Card title="Keeper Account">
        {user ? (
          <Descriptions bordered column={{ xs: 1, sm: 3 }}>
            <Descriptions.Item label="Display Name">{user.displayName}</Descriptions.Item>
            <Descriptions.Item label="Email">{user.email}</Descriptions.Item>
            <Descriptions.Item label="Member Since">
              {new Date(user.createdAt).toLocaleDateString()}
            </Descriptions.Item>
          </Descriptions>
        ) : null}
      </Card>

      {actionError ? (
        <Alert
          type="error"
          showIcon
          closable
          message={actionError}
          onClose={() => setActionError(null)}
        />
      ) : null}

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card
            title={
              <Space>
                <HeartFilled className={styles.heartIcon} />
                <span>Saved Favorites ({favorites.length})</span>
              </Space>
            }
          >
            {favLoading ? (
              <LoadingState message="Loading favorites..." />
            ) : favError ? (
              <>
                <OfflineRedirect failed />
                <ErrorState
                  message="Unable to load saved favorites."
                  onRetry={() => void refetch()}
                />
              </>
            ) : (
              <List
                locale={{ emptyText: 'No favorite creatures saved yet.' }}
                dataSource={favorites}
                renderItem={(creature) => (
                  <List.Item
                    actions={[
                      <Button
                        key="adopt"
                        type="link"
                        size="small"
                        icon={<RocketOutlined />}
                        onClick={() => setAdoptTarget(creature)}
                      >
                        Adopt
                      </Button>,
                      <Button
                        key="remove"
                        type="link"
                        size="small"
                        danger
                        icon={<DeleteOutlined />}
                        disabled={!isOnline}
                        onClick={() => void handleUnfavorite(creature)}
                      >
                        Remove
                      </Button>,
                    ]}
                  >
                    <List.Item.Meta
                      title={
                        <Link to={`/creatures/${creature.id}`}>
                          {creature.icon} {creature.name}
                        </Link>
                      }
                      description={`${creature.planet} · ${creature.diet} · ${creature.dailyFoodCost.toFixed(2)} cr/day`}
                    />
                  </List.Item>
                )}
              />
            )}
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card
            title={`Adopted Creatures (${adoptionsQuery.data?.meta.total ?? 0})`}
            extra={<Link to="/habitats">Manage Habitats</Link>}
          >
            {adoptionsQuery.isLoading ? (
              <LoadingState message="Loading adoptions..." />
            ) : adoptionsQuery.isError ? (
              <>
                <OfflineRedirect failed />
                <ErrorState
                  message="Unable to load adoptions."
                  onRetry={() => void adoptionsQuery.refetch()}
                />
              </>
            ) : (
              <List
                locale={{ emptyText: 'You have not adopted any creatures yet.' }}
                dataSource={adoptionsQuery.data?.data ?? []}
                renderItem={(adoption) => (
                  <List.Item
                    actions={[
                      <Popconfirm
                        key="release"
                        title={`Release ${adoption.creature.name}?`}
                        disabled={!isOnline}
                        onConfirm={() => void handleRelease(adoption.id)}
                      >
                        <Button type="link" size="small" danger disabled={!isOnline}>
                          Release
                        </Button>
                      </Popconfirm>,
                    ]}
                  >
                    <List.Item.Meta
                      title={
                        <Space wrap>
                          <Link to={`/creatures/${adoption.creature.id}`}>
                            {adoption.creature.icon} {adoption.creature.name}
                          </Link>
                          <Tag color="purple">{adoption.habitat.name}</Tag>
                        </Space>
                      }
                      description={
                        <Typography.Text type="secondary">
                          Happiness: {adoption.happiness}/100 · Feed:{' '}
                          {adoption.dailyFeedCost.toFixed(2)} cr/day
                        </Typography.Text>
                      }
                    />
                  </List.Item>
                )}
              />
            )}
          </Card>
        </Col>
      </Row>

      <AdoptModal
        creature={adoptTarget}
        open={Boolean(adoptTarget)}
        onClose={() => setAdoptTarget(null)}
      />
    </div>
  );
}
