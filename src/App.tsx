import { Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { ComingSoonPage } from './pages/ComingSoonPage';
import { DashboardPage } from './pages/DashboardPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';

/**
 * Cây định tuyến chính của ứng dụng EV-Web:
 * - Nhóm công khai: /login, /register
 * - Nhóm yêu cầu đăng nhập (DriverOrAdmin): /dashboard, /stations, /charging, /billing, /notifications
 * - Nhóm chỉ dành cho Admin (AdminOnly): /admin/smart-charging, /admin/ocpp, /admin/users
 */
export default function App() {
  return (
    <Routes>
      {/* Các trang xác thực công khai */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Các trang yêu cầu JWT hợp lệ (Driver hoặc Admin) */}
      <Route element={<ProtectedRoute allowedRoles={['Driver', 'Admin']} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route
            path="/stations"
            element={
              <ComingSoonPage
                phase="Phần 3"
                title="Bản đồ & Quản lý Trạm sạc (DeviceManagement.API)"
                description="Hiển thị bản đồ tương tác Leaflet, tìm trạm sạc gần nhất theo tọa độ GPS (công thức Haversine) và quản trị trụ sạc."
                endpoints={[
                  'GET /api/devices',
                  'GET /api/devices/nearby?lat=...&lng=...&radiusKm=5',
                  'POST /api/devices (AdminOnly)',
                  'PUT /api/devices/{id}/status (AdminOnly)',
                ]}
              />
            }
          />
          <Route
            path="/charging"
            element={
              <ComingSoonPage
                phase="Phần 4"
                title="Điều khiển Phiên sạc & Biểu đồ Real-time (SignalR)"
                description="Bắt đầu/Dừng phiên sạc lưu trên Redis và nhận thông số Volt, Ampe, kW, % Pin thời gian thực qua SignalR WebSocket."
                endpoints={[
                  'POST /api/sessions/start?chargerId=...',
                  'GET /api/sessions/{chargerId}',
                  'POST /api/sessions/stop?chargerId=...',
                  'WS /hubs/charging?access_token=<JWT>',
                ]}
              />
            }
          />
          <Route
            path="/billing"
            element={
              <ComingSoonPage
                phase="Phần 5"
                title="Ví Điện Tử & Lịch Sử Hóa Đơn (Billing.API)"
                description="Tra cứu số dư Ví điện tử, nạp tiền nhanh (TopUp) và theo dõi lịch sử hóa đơn Paid/Unpaid."
                endpoints={[
                  'GET /api/billing/wallets/{userId}',
                  'POST /api/billing/wallets/{userId}/topup',
                  'GET /api/billing/invoices',
                ]}
              />
            }
          />
          <Route
            path="/notifications"
            element={
              <ComingSoonPage
                phase="Phần 5"
                title="Trung Tâm Thông Báo (Notification.API)"
                description="Hiển thị lịch sử Push Notification, cảnh báo số dư ví và thông báo điều tiết công suất từ RabbitMQ."
                endpoints={['GET /api/notifications', 'GET /api/notifications/{recipientId}']}
              />
            }
          />

          {/* Phân khu chỉ dành riêng cho Quản trị viên (AdminOnly) */}
          <Route element={<ProtectedRoute allowedRoles={['Admin']} />}>
            <Route
              path="/admin/smart-charging"
              element={
                <ComingSoonPage
                  phase="Phần 6"
                  title="Cân Bằng Tải Lưới Điện Động (SmartCharging.API)"
                  description="Giám sát tổng công suất tiêu thụ toàn trạm, chỉnh hạn mức trạm biến áp và kích hoạt cân bằng tải Equal-Share."
                  endpoints={[
                    'GET /api/smart-charging/status',
                    'PUT /api/smart-charging/grid-limit',
                    'POST /api/smart-charging/rebalance',
                  ]}
                />
              }
            />
            <Route
              path="/admin/ocpp"
              element={
                <ComingSoonPage
                  phase="Phần 6"
                  title="Giám Sát Phần Cứng OCPP 1.6-J (Ocpp.Gateway)"
                  description="Theo dõi các trụ sạc đang kết nối WebSocket OCPP 1.6-J và gửi khung tin JSON-RPC giả lập."
                  endpoints={[
                    'GET /api/ocpp/chargers/connected',
                    'POST /api/ocpp/simulate-connection',
                    'POST /api/ocpp/simulate-frame',
                  ]}
                />
              }
            />
            <Route
              path="/admin/users"
              element={
                <ComingSoonPage
                  phase="Phần 6"
                  title="Quản Lý Tài Khoản Hệ Thống (Identity.API)"
                  description="Tra cứu danh sách tài khoản tài xế và quản trị viên trên hệ thống."
                  endpoints={['GET /api/identity/users (AdminOnly)']}
                />
              }
            />
          </Route>
        </Route>
      </Route>

      {/* Mặc định điều hướng về Dashboard */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
