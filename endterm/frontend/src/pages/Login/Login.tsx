import { LockOutlined, MailOutlined } from '@ant-design/icons';
import { Alert, Button, Form, Input, Typography } from 'antd';
import { Link, useLocation } from 'react-router';
import { useAuthPage } from '../../hooks/useAuthPage.ts';
import { useOnlineStatus } from '../../hooks/useOnlineStatus.ts';
import { loginUser } from '../../store/authSlice.ts';
import { useAppDispatch } from '../../store/hooks.ts';
import type { LoginCredentials } from '../../types/auth.ts';
import styles from './Login.module.css';

export default function LoginPage() {
  const dispatch = useAppDispatch();
  const location = useLocation();
  const isOnline = useOnlineStatus();

  const from = (location.state as { from?: { pathname?: string; search?: string } } | null)?.from;
  const fromPath = from?.pathname ? `${from.pathname}${from.search ?? ''}` : '/dashboard';
  const { error, isSubmitting } = useAuthPage(fromPath);

  const handleFinish = async (values: LoginCredentials) => {
    await dispatch(loginUser(values));
  };

  return (
    <div className={styles.container}>
      <Typography.Title level={2} className={styles.title}>
        Welcome Back
      </Typography.Title>
      <Typography.Paragraph className={styles.subtitle}>
        Sign in to access your habitats, favorites, and dashboard.
      </Typography.Paragraph>

      {!isOnline ? (
        <Alert
          type="warning"
          showIcon
          message="You are offline. Reconnect to sign in."
          className={styles.alert}
        />
      ) : null}

      {error ? <Alert type="error" showIcon message={error} className={styles.alert} /> : null}

      <Form
        layout="vertical"
        onFinish={(values) => void handleFinish(values)}
        requiredMark="optional"
      >
        <Form.Item
          name="email"
          label="Email"
          rules={[
            { required: true, message: 'Please enter your email' },
            { type: 'email', message: 'Please enter a valid email address' },
          ]}
        >
          <Input
            prefix={<MailOutlined />}
            placeholder="captain@starpaws.space"
            autoComplete="email"
          />
        </Form.Item>

        <Form.Item
          name="password"
          label="Password"
          rules={[{ required: true, message: 'Please enter your password' }]}
        >
          <Input.Password
            prefix={<LockOutlined />}
            placeholder="Your password"
            autoComplete="current-password"
          />
        </Form.Item>

        <Button
          type="primary"
          htmlType="submit"
          block
          size="large"
          loading={isSubmitting}
          disabled={!isOnline}
        >
          Log In
        </Button>
      </Form>

      <div className={styles.footer}>
        Need an account? <Link to="/signup">Create one</Link>
      </div>
    </div>
  );
}
