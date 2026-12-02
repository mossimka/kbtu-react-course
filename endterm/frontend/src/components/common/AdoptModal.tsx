import { Alert, Button, Descriptions, Modal, Select, Space, Tag, Typography } from 'antd';
import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { useAdoption } from '../../hooks/useAdoption.ts';
import { useHabitats } from '../../hooks/useHabitats.ts';
import { useOnlineStatus } from '../../hooks/useOnlineStatus.ts';
import { useAppSelector } from '../../store/hooks.ts';
import type { Creature } from '../../types/creature.ts';
import { LoadingState } from './LoadingState.tsx';

interface AdoptModalProps {
  creature: Creature | null;
  open: boolean;
  onClose: () => void;
  onAdopted?: () => void;
}

export function AdoptModal({ creature, open, onClose, onAdopted }: AdoptModalProps) {
  const isAuthenticated = useAppSelector((state) => state.auth.status === 'authenticated');
  const isOnline = useOnlineStatus();
  const location = useLocation();
  const [selectedHabitatId, setSelectedHabitatId] = useState<string | undefined>(undefined);

  const habitatsQuery = useHabitats(open && isAuthenticated);
  const habitats = habitatsQuery.data?.data ?? [];
  const activeHabitatId =
    selectedHabitatId && habitats.some((item) => item.id === selectedHabitatId)
      ? selectedHabitatId
      : habitats[0]?.id;

  const { previewQuery, adoptMutation } = useAdoption({
    creatureId: open && isAuthenticated ? creature?.id : undefined,
    habitatId: open && isAuthenticated ? activeHabitatId : undefined,
  });

  const handleClose = () => {
    setSelectedHabitatId(undefined);
    onClose();
  };

  const handleConfirm = () => {
    if (!creature || !activeHabitatId) {
      return;
    }
    adoptMutation.mutate(
      { creatureId: creature.id, habitatId: activeHabitatId },
      {
        onSuccess: () => {
          onAdopted?.();
          handleClose();
        },
      },
    );
  };

  const report = previewQuery.data;
  const canConfirm = Boolean(
    isAuthenticated &&
    isOnline &&
    activeHabitatId &&
    report?.compatible &&
    !adoptMutation.isPending,
  );

  return (
    <Modal
      open={open}
      title={creature ? `Adopt ${creature.icon} ${creature.name}` : 'Adopt Creature'}
      onCancel={handleClose}
      footer={
        isAuthenticated && habitats.length > 0
          ? [
              <Button key="cancel" onClick={handleClose}>
                Cancel
              </Button>,
              <Button
                key="confirm"
                type="primary"
                disabled={!canConfirm}
                loading={adoptMutation.isPending}
                onClick={handleConfirm}
              >
                Confirm Adoption
              </Button>,
            ]
          : [
              <Button key="close" onClick={handleClose}>
                Close
              </Button>,
            ]
      }
    >
      {!isAuthenticated ? (
        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
          <Alert
            type="info"
            showIcon
            message="Sign in required to adopt creatures and assign them to habitats."
          />
          <Link to="/login" state={{ from: location }}>
            <Button type="primary" block>
              Go to Login
            </Button>
          </Link>
        </Space>
      ) : habitatsQuery.isLoading ? (
        <LoadingState message="Loading your habitats..." />
      ) : habitatsQuery.isError ? (
        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
          <Alert
            type="error"
            showIcon
            message={
              habitatsQuery.error instanceof Error
                ? habitatsQuery.error.message
                : 'Unable to load your habitats'
            }
          />
          <Button block onClick={() => void habitatsQuery.refetch()}>
            Retry
          </Button>
        </Space>
      ) : habitats.length === 0 ? (
        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
          <Alert
            type="warning"
            showIcon
            message="You need at least one habitat before adopting a creature."
          />
          <Link to="/habitats" onClick={handleClose}>
            <Button type="primary" block>
              Create a Habitat
            </Button>
          </Link>
        </Space>
      ) : (
        <Space direction="vertical" size="middle" style={{ width: '100%' }}>
          {!isOnline ? (
            <Alert
              type="warning"
              showIcon
              message="You are offline. Reconnect to preview or confirm adoptions."
            />
          ) : null}

          <div>
            <Typography.Text strong>Select Destination Habitat</Typography.Text>
            <Select
              style={{ width: '100%', marginTop: 8 }}
              value={activeHabitatId}
              onChange={(value) => setSelectedHabitatId(value)}
              options={habitats.map((habitat) => ({
                value: habitat.id,
                label: `${habitat.name} (${habitat.environment}, ${habitat.occupancy}/${habitat.capacity}, Size ${habitat.size})`,
              }))}
            />
          </div>

          {previewQuery.isFetching ? <LoadingState message="Checking compatibility..." /> : null}

          {previewQuery.error ? (
            <Alert
              type="error"
              showIcon
              message={
                previewQuery.error instanceof Error
                  ? previewQuery.error.message
                  : 'Unable to check compatibility'
              }
            />
          ) : null}

          {adoptMutation.error ? (
            <Alert
              type="error"
              showIcon
              message={
                adoptMutation.error instanceof Error
                  ? adoptMutation.error.message
                  : 'Adoption failed'
              }
            />
          ) : null}

          {report ? (
            <Space direction="vertical" size="small" style={{ width: '100%' }}>
              <Descriptions bordered size="small" column={2}>
                <Descriptions.Item label="Compatibility">
                  <Tag color={report.compatible ? 'success' : 'error'}>
                    {report.compatible ? 'Compatible' : 'Incompatible'}
                  </Tag>
                </Descriptions.Item>
                <Descriptions.Item label="Projected Happiness">
                  <strong>{report.happiness}/100</strong>
                </Descriptions.Item>
                <Descriptions.Item label="Daily Feed Cost" span={2}>
                  {report.dailyFeedCost.toFixed(2)} credits/day
                </Descriptions.Item>
              </Descriptions>

              {report.conflicts.map((conflict) => (
                <Alert key={conflict} type="error" showIcon message={conflict} />
              ))}
              {report.warnings.map((warning) => (
                <Alert key={warning} type="warning" showIcon message={warning} />
              ))}
            </Space>
          ) : null}
        </Space>
      )}
    </Modal>
  );
}
