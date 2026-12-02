import { Alert } from 'antd';
import { useEffect, useState } from 'react';
import { subscribeColdStart } from '../../services/apiClient.ts';

export function ColdStartBanner() {
  const [wakingUp, setWakingUp] = useState(false);

  useEffect(() => subscribeColdStart(setWakingUp), []);

  if (!wakingUp) {
    return null;
  }

  return (
    <Alert
      type="info"
      showIcon
      banner
      message="StarPaws server is waking up from sleep — your request will finish in a few seconds."
    />
  );
}
