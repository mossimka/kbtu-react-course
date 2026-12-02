import { ClearOutlined, SearchOutlined } from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  Col,
  Input,
  Pagination,
  Row,
  Select,
  Slider,
  Space,
  Typography,
} from 'antd';
import { useEffect, useState } from 'react';
import { AdoptModal } from '../../components/common/AdoptModal.tsx';
import { CreatureCard } from '../../components/common/CreatureCard.tsx';
import { EmptyState } from '../../components/common/EmptyState.tsx';
import { ErrorState } from '../../components/common/ErrorState.tsx';
import { LoadingState } from '../../components/common/LoadingState.tsx';
import { OfflineRedirect } from '../../components/common/OfflineRedirect.tsx';
import { useCreatureFilters } from '../../hooks/useCreatureFilters.ts';
import { useCreatureFacets, useCreatures } from '../../hooks/useCreatures.ts';
import { useDebounce } from '../../hooks/useDebounce.ts';
import { useFavorites } from '../../hooks/useFavorites.ts';
import type {
  Creature,
  CreatureSize,
  CreatureSortBy,
  Diet,
  Environment,
  SortOrder,
  Temperament,
} from '../../types/creature.ts';
import styles from './Creatures.module.css';

const SORT_OPTIONS: Array<{ label: string; value: CreatureSortBy }> = [
  { label: 'Name', value: 'name' },
  { label: 'Danger Level', value: 'dangerLevel' },
  { label: 'Lifespan (Years)', value: 'lifespanYears' },
  { label: 'Daily Food Cost', value: 'dailyFoodCost' },
];

export default function CreaturesPage() {
  const { filters, updateFilters, resetFilters } = useCreatureFilters();
  const creaturesQuery = useCreatures(filters);
  const facetsQuery = useCreatureFacets();
  const { isFavorite, toggleFavorite, isMutating } = useFavorites();

  const [searchInput, setSearchInput] = useState(filters.q ?? '');
  const [prevUrlQ, setPrevUrlQ] = useState(filters.q);
  if (prevUrlQ !== filters.q) {
    setPrevUrlQ(filters.q);
    setSearchInput(filters.q ?? '');
  }
  const debouncedSearch = useDebounce(searchInput, 400);

  const [dangerOverride, setDangerOverride] = useState<[number, number] | null>(null);
  const dangerDraft: [number, number] = dangerOverride ?? [
    filters.dangerMin ?? 1,
    filters.dangerMax ?? 10,
  ];

  const [adoptTarget, setAdoptTarget] = useState<Creature | null>(null);
  const [favoriteError, setFavoriteError] = useState<string | null>(null);

  useEffect(() => {
    if (debouncedSearch !== searchInput) {
      return;
    }
    const normalized = debouncedSearch.trim() || undefined;
    if (normalized !== filters.q) {
      updateFilters({ q: normalized });
    }
  }, [debouncedSearch, searchInput, filters.q, updateFilters]);

  const handleToggleFavorite = async (creature: Creature) => {
    setFavoriteError(null);
    try {
      await toggleFavorite(creature);
    } catch (error) {
      setFavoriteError(error instanceof Error ? error.message : 'Unable to update favorites');
    }
  };

  const facets = facetsQuery.data;
  const creatures = creaturesQuery.data?.data ?? [];
  const meta = creaturesQuery.data?.meta;

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <Typography.Title level={2} className={styles.title}>
            Cosmic Creatures Catalog
          </Typography.Title>
          <Typography.Paragraph className={styles.subtitle}>
            Search, filter, and compare creatures across worlds. URL parameters stay synced for
            bookmarking and browser navigation.
          </Typography.Paragraph>
        </div>
        <Button icon={<ClearOutlined />} onClick={resetFilters}>
          Reset Filters
        </Button>
      </div>

      {favoriteError ? (
        <Alert
          type="warning"
          showIcon
          closable
          message={favoriteError}
          onClose={() => setFavoriteError(null)}
        />
      ) : null}

      <Card className={styles.filtersCard}>
        <Row gutter={[12, 12]}>
          <Col xs={24} md={8}>
            <Input
              allowClear
              prefix={<SearchOutlined />}
              placeholder="Search by name or description..."
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
            />
          </Col>

          <Col xs={24} sm={12} md={8}>
            <Select
              mode="multiple"
              allowClear
              style={{ width: '100%' }}
              placeholder="Planet"
              value={filters.planet ?? []}
              onChange={(values: string[]) => updateFilters({ planet: values })}
              options={(facets?.planets ?? []).map((planet) => ({ label: planet, value: planet }))}
            />
          </Col>

          <Col xs={24} sm={12} md={8}>
            <Select
              mode="multiple"
              allowClear
              style={{ width: '100%' }}
              placeholder="Diet"
              value={filters.diet ?? []}
              onChange={(values: Diet[]) => updateFilters({ diet: values })}
              options={(facets?.diets ?? ['herbivore', 'carnivore', 'omnivore', 'energy']).map(
                (diet) => ({ label: diet, value: diet }),
              )}
            />
          </Col>

          <Col xs={24} sm={12} md={6}>
            <Select
              mode="multiple"
              allowClear
              style={{ width: '100%' }}
              placeholder="Temperament"
              value={filters.temperament ?? []}
              onChange={(values: Temperament[]) => updateFilters({ temperament: values })}
              options={(facets?.temperaments ?? ['calm', 'playful', 'shy', 'aggressive']).map(
                (item) => ({ label: item, value: item }),
              )}
            />
          </Col>

          <Col xs={24} sm={12} md={6}>
            <Select
              mode="multiple"
              allowClear
              style={{ width: '100%' }}
              placeholder="Size"
              value={filters.size ?? []}
              onChange={(values: CreatureSize[]) => updateFilters({ size: values })}
              options={(facets?.sizes ?? ['S', 'M', 'L', 'XL']).map((size) => ({
                label: size,
                value: size,
              }))}
            />
          </Col>

          <Col xs={24} sm={12} md={6}>
            <Select
              mode="multiple"
              allowClear
              style={{ width: '100%' }}
              placeholder="Preferred Environment"
              value={filters.preferredEnvironment ?? []}
              onChange={(values: Environment[]) => updateFilters({ preferredEnvironment: values })}
              options={(
                facets?.environments ?? ['forest', 'desert', 'ocean', 'ice', 'crystal', 'void']
              ).map((env) => ({ label: env, value: env }))}
            />
          </Col>

          <Col xs={24} sm={12} md={6}>
            <div className={styles.sliderWrap}>
              <span className={styles.sliderLabel}>
                Danger: {dangerDraft[0]} – {dangerDraft[1]}
              </span>
              <Slider
                range
                min={1}
                max={10}
                value={dangerDraft}
                onChange={(value) => setDangerOverride([value[0], value[1]])}
                onChangeComplete={(value) => {
                  setDangerOverride(null);
                  updateFilters({ dangerMin: value[0], dangerMax: value[1] });
                }}
              />
            </div>
          </Col>
        </Row>

        <div className={styles.sortRow}>
          <Space wrap>
            <Typography.Text type="secondary">Sort by:</Typography.Text>
            <Select
              value={filters.sortBy}
              style={{ width: 170 }}
              options={SORT_OPTIONS}
              onChange={(sortBy: CreatureSortBy) => updateFilters({ sortBy })}
            />
            <Select
              value={filters.order}
              style={{ width: 130 }}
              options={[
                { label: 'Ascending', value: 'asc' },
                { label: 'Descending', value: 'desc' },
              ]}
              onChange={(order: SortOrder) => updateFilters({ order })}
            />
          </Space>

          {meta ? (
            <Typography.Text type="secondary">
              Showing {creatures.length} of {meta.total} creatures
            </Typography.Text>
          ) : null}
        </div>
      </Card>

      {creaturesQuery.isLoading ? (
        <LoadingState message="Loading creatures..." />
      ) : creaturesQuery.isError && !creaturesQuery.data ? (
        <>
          <OfflineRedirect failed />
          <ErrorState
            message={
              creaturesQuery.error instanceof Error
                ? creaturesQuery.error.message
                : 'Failed to load creatures'
            }
            onRetry={() => void creaturesQuery.refetch()}
          />
        </>
      ) : creatures.length === 0 ? (
        <EmptyState
          description="No creatures match your current filters."
          actionLabel="Clear Filters"
          onAction={resetFilters}
        />
      ) : (
        <>
          <Row gutter={[16, 16]}>
            {creatures.map((creature) => (
              <Col key={creature.id} xs={24} sm={12} lg={8}>
                <CreatureCard
                  creature={creature}
                  isFavorite={isFavorite(creature.id)}
                  favoriteDisabled={isMutating}
                  onToggleFavorite={(item) => void handleToggleFavorite(item)}
                  onAdopt={(item) => setAdoptTarget(item)}
                />
              </Col>
            ))}
          </Row>

          {meta && meta.total > 0 ? (
            <div className={styles.pagination}>
              <Pagination
                current={meta.page}
                pageSize={meta.pageSize}
                total={meta.total}
                showSizeChanger
                pageSizeOptions={['12', '24', '36', '48']}
                onChange={(page, pageSize) =>
                  updateFilters(pageSize !== filters.pageSize ? { page: 1, pageSize } : { page }, {
                    resetPage: false,
                  })
                }
              />
            </div>
          ) : null}
        </>
      )}

      <AdoptModal
        creature={adoptTarget}
        open={Boolean(adoptTarget)}
        onClose={() => setAdoptTarget(null)}
      />
    </div>
  );
}
