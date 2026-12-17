/**
 * Hợp đồng kiểu dữ liệu TypeScript (API Contracts) đồng bộ 1-1 với 7 Microservices của Backend:
 * Identity, DeviceManagement, SessionManagement, Billing, SmartCharging, Ocpp.Gateway, Notification.
 */

// ==========================================
// 1. IDENTITY.API (Xác thực & Phân quyền RBAC)
// ==========================================
export type UserRole = 'Driver' | 'Admin';

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  role: UserRole;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  role?: UserRole;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface AuthResponse {
  message: string;
  userId: string;
  username: string;
  email: string;
  role: UserRole;
  token: string;
}

// ==========================================
// 2. DEVICEMANAGEMENT.API (Trạm sạc & Địa lý Haversine)
// ==========================================
export type ChargerStatus = 'Available' | 'Connected' | 'Charging' | 'Faulted' | 'Offline';

export interface Charger {
  id: string;
  code: string;
  name: string;
  status: ChargerStatus;
  latitude: number;
  longitude: number;
  address: string;
  powerKw: number;
  connectorType: string;
  lastUpdatedAt: string;
}

export interface NearbyStation extends Omit<Charger, 'lastUpdatedAt'> {
  distanceKm: number;
}

export interface NearbyStationsResponse {
  searchCenter: { latitude: number; longitude: number };
  radiusKm: number;
  totalFound: number;
  stations: NearbyStation[];
}

export interface CreateChargerRequest {
  name: string;
  code?: string;
  latitude: number;
  longitude: number;
  address?: string;
  powerKw?: number;
  connectorType?: string;
}

// ==========================================
// 3. SESSIONMANAGEMENT.API (Phiên sạc & SignalR Telemetry)
// ==========================================
export interface StartSessionResponse {
  chargerId: string;
  userId: string;
  startTime: string;
  message: string;
}

export interface ActiveSessionResponse {
  chargerId: string;
  userId: string;
  startTimeUtc: string;
  elapsedMinutes: number;
  estimatedEnergyKWh: number;
  status: string;
}

export interface StopSessionResponse {
  chargerId: string;
  userId: string;
  durationMinutes: number;
  energyKWh: number;
  message: string;
}

export interface ChargingTelemetry {
  chargerId: string;
  voltage: number;
  current: number;
  power: number;
  totalKWh: number;
  batterySoC: number;
  timestamp: string;
}

// ==========================================
// 4. BILLING.API (Ví điện tử & Hóa đơn)
// ==========================================
export interface WalletBalance {
  id: string;
  userId: string;
  balance: number;
  updatedAt: string;
}

export interface TopUpResponse {
  message: string;
  userId: string;
  newBalance: number;
  updatedAt: string;
}

export interface Invoice {
  id: string;
  chargerId: string;
  userId: string;
  durationMinutes: number;
  energyKWh: number;
  totalAmount: number;
  status: 'Pending' | 'Paid' | 'Unpaid';
  createdAt: string;
}

// ==========================================
// 5. SMARTCHARGING.API (Cân bằng tải lưới điện)
// ==========================================
export interface PowerAllocationResult {
  chargerId: string;
  allocatedPowerKw: number;
  activeChargersCount: number;
  stationGridLimitKw: number;
}

export interface GridLoadSnapshot {
  maxStationPowerKw: number;
  maxChargerPowerKw: number;
  minChargerPowerKw: number;
  totalAllocatedPowerKw: number;
  gridUtilizationPercent: number;
  activeChargers: PowerAllocationResult[];
}

// ==========================================
// 6. OCPP.GATEWAY (Phần cứng OCPP 1.6-J)
// ==========================================
export interface ConnectedOcppChargersResponse {
  totalConnected: number;
  chargers: string[];
}

export interface SimulateOcppFrameResponse {
  chargerId: string;
  action: string;
  responseFrame: string;
}

// ==========================================
// 7. NOTIFICATION.API (Lịch sử thông báo)
// ==========================================
export interface NotificationRecord {
  id: string;
  recipientId: string;
  channel: string;
  category: string;
  title: string;
  message: string;
  sentAtUtc: string;
}

export interface NotificationListResponse {
  recipientId?: string;
  total: number;
  notifications: NotificationRecord[];
}

// ==========================================
// 8. CHUẨN LỖI API & SỨC KHỎE GATEWAY
// ==========================================
export interface ApiError {
  status: number;
  message: string;
  correlationId?: string;
  detail?: string;
}

export interface GatewayHealthResult {
  healthy: boolean;
  statusText: string;
  latencyMs: number;
  correlationId?: string;
  checkedAt: string;
  gatewayUrl: string;
}
