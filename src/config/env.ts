/// <reference types="vite/client" />

/**
 * Tầng cấu hình môi trường tập trung (Externalized Configuration - No Hardcoding).
 * Toàn bộ URL API Gateway và tham số vận hành được đọc từ tệp .env thông qua Vite.
 */
export const env = {
  // Địa chỉ duy nhất của Backend ApiGateway (YARP Reverse Proxy)
  apiGatewayUrl: (import.meta.env.VITE_API_GATEWAY_URL || 'http://localhost:5090').replace(/\/+$/, ''),

  // Tên ứng dụng hiển thị trên giao diện
  appName: import.meta.env.VITE_APP_NAME || 'EV Charging Platform',

  // Thời gian timeout mặc định cho mỗi HTTP Request (ms)
  requestTimeoutMs: Number(import.meta.env.VITE_REQUEST_TIMEOUT_MS || 15000),

  // Bán kính mặc định (km) khi tìm kiếm trạm sạc gần vị trí GPS (Haversine)
  defaultSearchRadiusKm: Number(import.meta.env.VITE_DEFAULT_SEARCH_RADIUS_KM || 5),
} as const;
