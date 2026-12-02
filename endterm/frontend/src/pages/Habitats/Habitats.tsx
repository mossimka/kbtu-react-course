import { DeleteOutlined, EditOutlined, PlusOutlined, RocketOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  Col,
  List,
  Popconfirm,
  Progress,
  Row,
  Space,
  Tag,
  Typography,
} from 'antd';
import { useState } from 'react';
import { Link } from 'react-router';
import { EmptyState } from '../../components/common/EmptyState.tsx';
import { ErrorState } from '../../components/common/ErrorState.tsx';
import { HabitatForm } from '../../components/common/HabitatForm.tsx';
import { LoadingState } from '../../components/common/LoadingState.tsx';
import { OfflineRedirect } from '../../components/common/OfflineRedirect.tsx';
import { useAdoption } from '../../hooks/useAdoption.ts';
import { useHabitatMutations, useHabitats } from '../../hooks/useHabitats.ts';
import { useOnlineStatus } from '../../hooks/useOnlineStatus.ts';
import type { Habitat, HabitatFormValues } from '../../types/habitat.ts';
import styles from './Habitats.module.css';

export default function HabitatsPage() {
  const isOnline = useOnlineStatus();
  const habitatsQuery = useHabitats();
  const { createMutation, updateMutation, deleteMutation } = useHabitatMutations();
  const { releaseMutation } = useAdoption();

  const [formOpen, setFormOpen] = useState(false);
  const [editingHabitat, setEditingHabitat] = useState<Habitat | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const openCreateModal = () => {
    setEditingHabitat(null);
    setFormError(null);
    setFormOpen(true);
  };

  const openEditModal = (habitat: Habitat) => {
    setEditingHabitat(habitat);
    setFormError(null);
    setFormOpen(true);
  };

  const handleSubmit = async (values: HabitatFormValues) => {
    setFormError(null);
    try {
      if (editingHabitat) {
        await updateMutation.mutateAsync({ id: editingHabitat.id, values });
      } else {
        await createMutation.mutateAsync(values);
      }
      setFormOpen(false);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Unable to save habitat');
    }
  };

  const handleDeleteHabitat = async (id: string) => {
    setActionError(null);
    try {
      await deleteMutation.mutateAsync(id);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Unable to delete habitat');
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

  if (habitatsQuery.isLoading) {
    return <LoadingState message="Loading your habitats..." />;
  }

  if (habitatsQuery.isError) {
    return (
      <>
        <OfflineRedirect failed={!habitatsQuery.data} />
        <ErrorState
          message={
            habitatsQuery.error instanceof Error
              ? habitatsQuery.error.message
              : 'Unable to load habitats'
          }
          onRetry={() => void habitatsQuery.refetch()}
        />
      </>
    );
  }

  const habitats = habitatsQuery.data?.data ?? [];

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <Typography.Title level={2} className={styles.title}>
            My Habitats
          </Typography.Title>
          <Typography.Paragraph className={styles.subtitle}>
            Build biomes, monitor capacity and feeding budgets, and care for your adopted
            companions.
          </Typography.Paragraph>
        </div>

        <Space wrap>
          <Link to="/creatures">
            <Button icon={<RocketOutlined />}>Adopt Creatures</Button>
          </Link>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            disabled={!isOnline}
            onClick={openCreateModal}
          >
            New Habitat
          </Button>
        </Space>
      </div>

      {!isOnline ? (
        <Alert
          type="warning"
          showIcon
          message="You are offline. Creating, editing, or deleting habitats requires a connection."
        />
      ) : null}

      {actionError ? (
        <Alert
          type="error"
          showIcon
          closable
          message={actionError}
          onClose={() => setActionError(null)}
        />
      ) : null}

      {habitats.length === 0 ? (
        <EmptyState
          description="You haven't built any habitats yet."
          actionLabel={isOnline ? 'Create Your First Habitat' : undefined}
          onAction={isOnline ? openCreateModal : undefined}
        />
      ) : (
        <Row gutter={[16, 16]}>
          {habitats.map((habitat) => {
            const occupancyPercent = Math.round((habitat.occupancy / habitat.capacity) * 100);
            return (
              <Col key={habitat.id} xs={24} lg={12}>
                <Card
                  className={styles.habitatCard}
                  title={
                    <Space>
                      <span>{habitat.name}</span>
                      <Tag color="geekblue">{habitat.environment}</Tag>
                      <Tag>Size {habitat.size}</Tag>
                    </Space>
                  }
                  extra={
                    <Space>
                      <Button
                        size="small"
                        icon={<EditOutlined />}
                        disabled={!isOnline}
                        onClick={() => openEditModal(habitat)}
                      >
                        Edit
                      </Button>
                      <Popconfirm
                        title="Delete habitat?"
                        description="Any adopted creatures inside will also be released."
                        okText="Delete"
                        okButtonProps={{ danger: true }}
                        disabled={!isOnline}
                        onConfirm={() => void handleDeleteHabitat(habitat.id)}
                      >
                        <Button
                          size="small"
                          danger
                          icon={<DeleteOutlined />}
                          disabled={!isOnline}
                        />
                      </Popconfirm>
                    </Space>
                  }
                >
                  <Typography.Paragraph className={styles.description}>
                    {habitat.description}
                  </Typography.Paragraph>

                  <div className={styles.metrics}>
                    <div>
                      <Typography.Text type="secondary">Occupancy</Typography.Text>
                      <Progress
                        percent={occupancyPercent}
                        format={() => `${habitat.occupancy}/${habitat.capacity}`}
                      />
                    </div>

                    <div className={styles.statRow}>
                      <span>
                        Feed Cost: <strong>{habitat.totalDailyFeedCost.toFixed(2)}</strong> /{' '}
                        {habitat.dailyBudget.toFixed(2)} cr/day
                      </span>
                      <span>
                        Avg Happiness:{' '}
                        <strong>
                          {habitat.averageHappiness !== null
                            ? `${habitat.averageHappiness}/100`
                            : 'N/A'}
                        </strong>
                      </span>
                    </div>
                  </div>

                  <Typography.Text strong className={styles.residentsTitle}>
                    Residents ({habitat.adoptions.length})
                  </Typography.Text>
                  <List
                    size="small"
                    locale={{ emptyText: 'No creatures adopted here yet.' }}
                    dataSource={habitat.adoptions}
                    renderItem={(resident) => (
                      <List.Item
                        actions={[
                          <Popconfirm
                            key="release"
                            title={`Release ${resident.creature.name}?`}
                            disabled={!isOnline}
                            onConfirm={() => void handleRelease(resident.adoptionId)}
                          >
                            <Button type="link" size="small" danger disabled={!isOnline}>
                              Release
                            </Button>
                          </Popconfirm>,
                        ]}
                      >
                        <List.Item.Meta
                          title={
                            <Link to={`/creatures/${resident.creature.id}`}>
                              {resident.creature.icon} {resident.creature.name}
                            </Link>
                          }
                          description={`Happiness: ${resident.happiness}/100 · ${resident.dailyFeedCost.toFixed(2)} cr/day`}
                        />
                      </List.Item>
                    )}
                  />
                </Card>
              </Col>
            );
          })}
        </Row>
      )}

      <HabitatForm
        open={formOpen}
        habitat={editingHabitat}
        submitting={createMutation.isPending || updateMutation.isPending}
        errorMessage={formError}
        onCancel={() => setFormOpen(false)}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
