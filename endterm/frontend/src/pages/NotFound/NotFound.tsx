import { Button, Result } from 'antd';
import { Link } from 'react-router';
import styles from './NotFound.module.css';

export default function NotFoundPage() {
  return (
    <div className={styles.page}>
      <Result
        status="404"
        title="404"
        subTitle="This sector of the galaxy does not exist."
        extra={
          <Link to="/">
            <Button type="primary">Return Home</Button>
          </Link>
        }
      />
    </div>
  );
}
