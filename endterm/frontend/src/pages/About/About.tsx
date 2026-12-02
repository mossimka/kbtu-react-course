import { Card, Descriptions, List, Typography } from 'antd';
import styles from './About.module.css';

const RULES = [
  'Hard Reject: Habitat at full capacity or creature size exceeds habitat size.',
  'Hard Reject: Carnivores and herbivores cannot share the same habitat.',
  'Hard Reject: Projected total daily feeding cost exceeds habitat daily budget.',
  'Happiness starts at 70: +15 for matching environment, -20 for mismatch.',
  'Happiness penalties: -15 per aggressive + shy pair, -5 per creature beyond half capacity.',
];

export default function AboutPage() {
  return (
    <div className={styles.page}>
      <Card>
        <Typography.Title level={2}>About StarPaws</Typography.Title>
        <Typography.Paragraph>
          StarPaws is a full-stack cosmic pet adoption platform built with React, TypeScript,
          TanStack Query, Redux Toolkit, Ant Design, Express, Drizzle ORM, and PostgreSQL.
        </Typography.Paragraph>

        <Descriptions bordered column={{ xs: 1, sm: 2 }}>
          <Descriptions.Item label="Catalog Size">180 seeded cosmic species</Descriptions.Item>
          <Descriptions.Item label="Compatibility">
            Server-verified before every adoption
          </Descriptions.Item>
          <Descriptions.Item label="State Split">
            TanStack Query (server) + Redux Toolkit (auth & guest favorites)
          </Descriptions.Item>
          <Descriptions.Item label="Offline Support">
            PWA precached shell + NetworkFirst API caching
          </Descriptions.Item>
        </Descriptions>
      </Card>

      <Card title="Adoption Compatibility Rules">
        <List dataSource={RULES} renderItem={(rule) => <List.Item>{rule}</List.Item>} />
      </Card>
    </div>
  );
}
