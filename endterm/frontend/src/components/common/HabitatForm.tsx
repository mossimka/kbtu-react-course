import { Alert, Form, Input, InputNumber, Modal, Select } from 'antd';
import { useEffect } from 'react';
import type { CreatureSize, Environment } from '../../types/creature.ts';
import type { Habitat, HabitatFormValues } from '../../types/habitat.ts';

interface HabitatFormProps {
  open: boolean;
  habitat: Habitat | null;
  submitting: boolean;
  errorMessage?: string | null;
  onCancel: () => void;
  onSubmit: (values: HabitatFormValues) => Promise<void>;
}

const ENVIRONMENT_OPTIONS: Array<{ label: string; value: Environment }> = [
  { label: 'Forest', value: 'forest' },
  { label: 'Desert', value: 'desert' },
  { label: 'Ocean', value: 'ocean' },
  { label: 'Ice', value: 'ice' },
  { label: 'Crystal', value: 'crystal' },
  { label: 'Void', value: 'void' },
];

const SIZE_OPTIONS: Array<{ label: string; value: CreatureSize }> = [
  { label: 'Small (S)', value: 'S' },
  { label: 'Medium (M)', value: 'M' },
  { label: 'Large (L)', value: 'L' },
  { label: 'Extra Large (XL)', value: 'XL' },
];

export function HabitatForm({
  open,
  habitat,
  submitting,
  errorMessage,
  onCancel,
  onSubmit,
}: HabitatFormProps) {
  const [form] = Form.useForm<HabitatFormValues>();

  useEffect(() => {
    if (!open) {
      return;
    }

    if (habitat) {
      form.setFieldsValue({
        name: habitat.name,
        environment: habitat.environment,
        size: habitat.size,
        capacity: habitat.capacity,
        dailyBudget: habitat.dailyBudget,
        description: habitat.description,
      });
    } else {
      form.resetFields();
      form.setFieldsValue({
        environment: 'forest',
        size: 'L',
        capacity: 4,
        dailyBudget: 150,
      });
    }
  }, [open, habitat, form]);

  const handleOk = () => {
    form.submit();
  };

  return (
    <Modal
      open={open}
      title={habitat ? `Edit Habitat: ${habitat.name}` : 'Create New Habitat'}
      okText={habitat ? 'Save Changes' : 'Create Habitat'}
      confirmLoading={submitting}
      onOk={handleOk}
      onCancel={onCancel}
      destroyOnHidden
    >
      {errorMessage ? (
        <Alert type="error" showIcon message={errorMessage} style={{ marginBottom: 16 }} />
      ) : null}

      <Form
        form={form}
        layout="vertical"
        requiredMark="optional"
        onFinish={(values) => void onSubmit(values)}
      >
        <Form.Item
          name="name"
          label="Habitat Name"
          rules={[
            { required: true, message: 'Please enter a habitat name' },
            { min: 2, max: 80, message: 'Name must be 2–80 characters' },
          ]}
        >
          <Input placeholder="e.g. Emerald Canopy Dome" />
        </Form.Item>

        <Form.Item
          name="environment"
          label="Environment"
          rules={[{ required: true, message: 'Select an environment' }]}
        >
          <Select options={ENVIRONMENT_OPTIONS} />
        </Form.Item>

        <Form.Item
          name="size"
          label="Maximum Size"
          rules={[{ required: true, message: 'Select habitat size' }]}
        >
          <Select options={SIZE_OPTIONS} />
        </Form.Item>

        <Form.Item
          name="capacity"
          label="Capacity (creatures)"
          rules={[
            { required: true, message: 'Enter capacity' },
            { type: 'number', min: 1, max: 50, message: 'Capacity must be 1–50' },
          ]}
        >
          <InputNumber min={1} max={50} style={{ width: '100%' }} />
        </Form.Item>

        <Form.Item
          name="dailyBudget"
          label="Daily Feed Budget (credits)"
          rules={[
            { required: true, message: 'Enter daily budget' },
            { type: 'number', min: 1, max: 10000, message: 'Budget must be 1–10000' },
          ]}
        >
          <InputNumber min={1} max={10000} step={10} style={{ width: '100%' }} />
        </Form.Item>

        <Form.Item
          name="description"
          label="Description"
          rules={[
            { required: true, message: 'Enter a description' },
            { min: 4, max: 400, message: 'Description must be 4–400 characters' },
          ]}
        >
          <Input.TextArea rows={3} placeholder="Describe climate, shielding, and amenities..." />
        </Form.Item>
      </Form>
    </Modal>
  );
}
