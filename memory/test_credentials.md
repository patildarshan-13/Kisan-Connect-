# KisanConnect Test Credentials

## Admin Account
- Email: admin@kisanconnect.com
- Password: Admin@123
- Role: admin

## Test User Accounts
- Email: vivademo@example.com / Password: DemoPass123 / Role: farmer
- Email: testfarmer2@example.com / Password: TestPass123 / Role: farmer

## Auth Endpoints
- POST /api/auth/register
- POST /api/auth/login
- POST /api/auth/logout
- GET /api/auth/me
- POST /api/auth/refresh

## All API Endpoints
- GET /api/health
- GET /api/weather?city=Mumbai
- GET /api/products
- POST /api/products (auth)
- PUT /api/products/:id (auth)
- DELETE /api/products/:id (auth)
- POST /api/recommendations/crop (auth)
- POST /api/recommendations/fertilizer (auth)
- POST /api/disease/detect (auth, image_base64)
- POST /api/chat (auth)
- GET /api/chat/sessions (auth)
- GET /api/chat/messages/:sessionId (auth)
- POST /api/payments/checkout (auth)
- GET /api/payments/status/:sessionId
- GET /api/dashboard/stats (auth)
- GET /api/dashboard/activity (auth)
- GET /api/dashboard/charts (auth)
