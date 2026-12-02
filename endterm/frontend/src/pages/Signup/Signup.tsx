import { LockOutlined, MailOutlined, UserOutlined } from '@ant-design/icons';
import { Alert, Button, Form, Input, Typography } from 'antd';
import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { useOnlineStatus } from '../../hooks/useOnlineStatus.ts';
import { clearAuthError, signupUser } from '../../store/authSlice.ts';
import { useAppDispatch, useAppSelector } from '../../store/hooks.ts';
import type { SignupCredentials } from '../../types/auth.ts';
import styles from './Signup.module.css';

interface SignupFormValues extends SignupCredentials {
  confirmPassword: string;
}

export default function SignupPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const isOnline = useOnlineStatus();
  const { status, error } = useAppSelector((state) => state.auth);

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  useEffect(() => {
    if (status === 'authenticated') {
      navigate('/dashboard', { replace: true });
    }
  }, [status, navigate]);

  const handleFinish = async (values: SignupFormValues) => {
    await dispatch(signupUser(values));
  };

  return (
    <div className={styles.container}>
      <Typography.Title level={2} className={styles.title}>
        Join StarPaws
      </Typography.Title>
      <Typography.Paragraph className={styles.subtitle}>
        Create your cosmic keeper account to build habitats and adopt creatures.
      </Typography.Paragraph>

      {!isOnline ? (
        <Alert
          type="warning"
          showIcon
          message="You are offline. Reconnect to create an account."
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
          name="displayName"
          label="Display Name"
          rules={[
            { required: true, message: 'Please enter a display name' },
            { min: 2, max: 60, message: 'Display name must be 2–60 characters' },
          ]}
        >
          <Input prefix={<UserOutlined />} placeholder="Captain Nova" autoComplete="name" />
        </Form.Item>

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
          rules={[
            { required: true, message: 'Please enter a password' },
            { min: 8, message: 'Password must be at least 8 characters' },
            {
              pattern: /[0-9]/,
              message: 'Password must contain at least one number',
            },
            {
              pattern: /[^A-Za-z0-9]/,
              message: 'Password must contain at least one special character',
            },
          ]}
        >
          <Input.Password
            prefix={<LockOutlined />}
            placeholder="8+ chars, 1 number, 1 symbol"
            autoComplete="new-password"
          />
        </Form.Item>

        <Form.Item
          name="confirmPassword"
          label="Confirm Password"
          dependencies={['password']}
          rules={[
            { required: true, message: 'Please confirm your password' },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue('password') === value) {
                  return Promise.resolve();
                }
                return Promise.reject(new Error('Passwords do not match'));
              },
            }),
          ]}
        >
          <Input.Password
            prefix={<LockOutlined />}
            placeholder="Repeat your password"
            autoComplete="new-password"
          />
        </Form.Item>

        <Button
          type="primary"
          htmlType="submit"
          block
          size="large"
          loading={status === 'loading'}
          disabled={!isOnline}
        >
          Create Account
        </Button>
      </Form>

      <div className={styles.footer}>
        Already registered? <Link to="/login">Log in</Link>
      </div>
    </div>
  );
}
