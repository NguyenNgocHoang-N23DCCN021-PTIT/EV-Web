import { env } from '../config/env';
import { httpClient } from '../lib/httpClient';
import type { GatewayHealthResult } from '../types/api';

/**
 * Dịch vụ kiểm tra tình trạng kết nối sống tới Backend API Gateway (/health).
 */
export const gatewayService = {
  async checkHealth(): Promise<GatewayHealthResult> {
    const startedAt = performance.now();
    try {
      const response = await httpClient.get<string>('/health', {
        responseType: 'text',
      });
      const latencyMs = Math.round(performance.now() - startedAt);
      const correlationId = response.headers['x-correlation-id'] as string | undefined;

      return {
        healthy: response.status === 200,
        statusText: typeof response.data === 'string' && response.data.trim() ? response.data : 'Healthy',
        latencyMs,
        correlationId,
        checkedAt: new Date().toLocaleTimeString('vi-VN'),
        gatewayUrl: env.apiGatewayUrl,
      };
    } catch (err) {
      const latencyMs = Math.round(performance.now() - startedAt);
      const apiErr = err as { message?: string; correlationId?: string };

      return {
        healthy: false,
        statusText: apiErr.message || 'Unreachable',
        latencyMs,
        correlationId: apiErr.correlationId,
        checkedAt: new Date().toLocaleTimeString('vi-VN'),
        gatewayUrl: env.apiGatewayUrl,
      };
    }
  },
};
