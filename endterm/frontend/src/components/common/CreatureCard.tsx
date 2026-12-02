import { HeartFilled, HeartOutlined } from '@ant-design/icons';
import { Button, Card, Space, Tag, Tooltip } from 'antd';
import { Link } from 'react-router';
import type { Creature } from '../../types/creature.ts';
import styles from './CreatureCard.module.css';

interface CreatureCardProps {
  creature: Creature;
  isFavorite: boolean;
  onToggleFavorite: (creature: Creature) => void;
  favoriteDisabled?: boolean;
  onAdopt?: (creature: Creature) => void;
}

const DIET_COLOR: Record<Creature['diet'], string> = {
  herbivore: 'green',
  carnivore: 'volcano',
  omnivore: 'blue',
  energy: 'purple',
};

export function CreatureCard({
  creature,
  isFavorite,
  onToggleFavorite,
  favoriteDisabled,
  onAdopt,
}: CreatureCardProps) {
  return (
    <Card
      className={styles.card}
      hoverable
      actions={[
        <Link key="details" to={`/creatures/${creature.id}`}>
          View Details
        </Link>,
        ...(onAdopt
          ? [
              <Button key="adopt" type="link" size="small" onClick={() => onAdopt(creature)}>
                Adopt
              </Button>,
            ]
          : []),
      ]}
    >
      <div className={styles.header}>
        <Link to={`/creatures/${creature.id}`} className={styles.identity}>
          <span className={styles.icon} aria-hidden="true">
            {creature.icon}
          </span>
          <div>
            <h3 className={styles.name}>{creature.name}</h3>
            <span className={styles.planet}>{creature.planet}</span>
          </div>
        </Link>

        <Tooltip title={isFavorite ? 'Remove favorite' : 'Save to favorites'}>
          <Button
            type="text"
            shape="circle"
            aria-label={isFavorite ? `Unfavorite ${creature.name}` : `Favorite ${creature.name}`}
            disabled={favoriteDisabled}
            icon={isFavorite ? <HeartFilled className={styles.heartActive} /> : <HeartOutlined />}
            onClick={() => onToggleFavorite(creature)}
          />
        </Tooltip>
      </div>

      <Space size={[4, 6]} wrap className={styles.tags}>
        <Tag color={DIET_COLOR[creature.diet]}>{creature.diet}</Tag>
        <Tag>{creature.temperament}</Tag>
        <Tag>Size {creature.size}</Tag>
        <Tag>{creature.preferredEnvironment}</Tag>
      </Space>

      <div className={styles.metrics}>
        <span>Danger: {creature.dangerLevel}/10</span>
        <span>Feed: {creature.dailyFoodCost.toFixed(2)} cr/day</span>
      </div>
    </Card>
  );
}
