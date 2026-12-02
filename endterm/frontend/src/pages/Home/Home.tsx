import {
  CompassOutlined,
  HeartOutlined,
  RocketOutlined,
  SafetyCertificateOutlined,
} from '@ant-design/icons';
import { Button, Card, Col, Row, Space, Typography } from 'antd';
import { Link } from 'react-router';
import { useAppSelector } from '../../store/hooks.ts';
import styles from './Home.module.css';

const FEATURES = [
  {
    icon: <CompassOutlined className={styles.featureIcon} />,
    title: '180+ Cosmic Creatures',
    description:
      'Browse creatures from across ten star systems with server-side search, multi-filter discovery, and detailed care profiles.',
  },
  {
    icon: <RocketOutlined className={styles.featureIcon} />,
    title: 'Custom Habitats',
    description:
      'Design biome-matched sanctuaries with capacity limits, size tiers, and daily feeding budgets.',
  },
  {
    icon: <SafetyCertificateOutlined className={styles.featureIcon} />,
    title: 'Live Compatibility Engine',
    description:
      'Preview diet conflicts, temperament clashes, crowding penalties, and projected happiness before adopting.',
  },
  {
    icon: <HeartOutlined className={styles.featureIcon} />,
    title: 'Offline-Ready Catalog',
    description:
      'Installed service worker caches visited creature lists and profiles so you can plan adoptions anywhere.',
  },
];

export default function HomePage() {
  const isAuthenticated = useAppSelector((state) => state.auth.status === 'authenticated');

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <Typography.Title level={1} className={styles.heroTitle}>
          Adopt Across the Galaxy with StarPaws
        </Typography.Title>
        <Typography.Paragraph className={styles.heroSubtitle}>
          Discover cosmic companions, engineer balanced habitats, and verify compatibility before
          welcoming creatures aboard.
        </Typography.Paragraph>
        <Space wrap size="middle">
          <Link to="/creatures">
            <Button type="primary" size="large">
              Explore Creatures
            </Button>
          </Link>
          <Link to={isAuthenticated ? '/habitats' : '/signup'}>
            <Button size="large" ghost>
              {isAuthenticated ? 'Manage Habitats' : 'Create Sanctuary'}
            </Button>
          </Link>
        </Space>
      </section>

      <Row gutter={[16, 16]}>
        {FEATURES.map((feature) => (
          <Col key={feature.title} xs={24} sm={12} lg={6}>
            <Card className={styles.featureCard}>
              {feature.icon}
              <Typography.Title level={4} className={styles.featureTitle}>
                {feature.title}
              </Typography.Title>
              <Typography.Paragraph className={styles.featureText}>
                {feature.description}
              </Typography.Paragraph>
            </Card>
          </Col>
        ))}
      </Row>
    </div>
  );
}
