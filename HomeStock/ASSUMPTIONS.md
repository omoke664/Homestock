# HomeStock Development Assumptions

**Date:** 2025-08-31

This document lists all assumptions made during the development of HomeStock, based on the available instructions and open-source addendum.

## Core Product Assumptions

Since the main HomeStock development specification file was not accessible, the following assumptions were made based on the context and instructions provided:

### Entity Structure
- **Users**: Standard authentication with email/password, support for admin and regular user roles
- **Households**: Multi-user households with invite codes, admin-managed
- **Items**: Personal and shared household inventory items with expiry tracking
- **Bills**: Personal bill tracking with due dates and payment status
- **Transactions**: Personal financial transactions (income/expense)
- **Suggestions**: AI-generated or manual suggestions for household purchases
- **Reports**: Data reports with AI-powered insights

### User Flows
- User registration and authentication using JWT tokens
- Household creation and invitation system using shareable codes
- Personal inventory management with privacy controls
- Bill tracking with payment status management
- Financial transaction logging (personal only)
- AI-powered suggestions and reports using self-hosted models

## Technical Assumptions

### Backend Technology
- **Framework**: Hono (TypeScript) instead of FastAPI due to Cloudflare Worker environment
- **Database**: Cloudflare D1 (SQLite) instead of MongoDB/PostgreSQL
- **Authentication**: JWT tokens with password hashing using Web Crypto API
- **Deployment**: Cloudflare Workers environment

### Database Design
- No foreign key constraints (as per D1 limitations)
- Simple column types (TEXT, INTEGER, REAL, BOOLEAN, DATETIME)
- Nullable fields by default for flexibility
- Manual relationship management in application code

### Privacy Implementation
- **Personal Items**: Only accessible by owner (owner_id === user.id)
- **Personal Finance**: Strict user isolation, no cross-user access
- **Household Items**: Shared items visible to household members only
- **Admin Access**: Admins cannot access personal finance/inventory data

### AI/LLM Integration
- **Models**: Placeholder for self-hosted open-source models
- **Endpoints**: Stubs pointing to http://localhost:8000/model
- **Privacy**: On-device processing preferred for sensitive data
- **Recommendations**: 
  - Text generation: Llama-2-7b or Mistral-7b (self-hosted)
  - Embeddings: sentence-transformers/all-MiniLM-L6-v2
  - Vector DB: FAISS for local deployment

### SMS Parsing (Not Implemented)
- **Approach**: On-device parsing preferred
- **Server-side**: Requires explicit opt-in with encryption
- **Retention**: Immediate purging after parsing
- **Implementation**: Placeholder only, not in current version

## UI/UX Assumptions

### Design System
- **Colors**: Blue/indigo gradient theme for trust and professionalism
- **Layout**: Sidebar navigation with dashboard-style interface
- **Responsiveness**: Desktop-first with mobile considerations
- **Effects**: Glassmorphism with backdrop blur and gradients

### User Experience
- **Authentication**: Combined login/register form with tab switching
- **Navigation**: Persistent sidebar with clear visual hierarchy
- **Feedback**: Loading states, error handling, success notifications
- **Data Display**: Card-based layouts with status indicators

## Hardware Requirements (for AI features)

### Minimum (CPU-only inference)
- **CPU**: 4+ cores, 2.5GHz+
- **RAM**: 8GB+ (for small models like GPT4All)
- **Storage**: 10GB for model weights

### Recommended (GPU inference)
- **GPU**: 8GB+ VRAM (RTX 3070/4060 or equivalent)
- **CPU**: 8+ cores, 3.0GHz+
- **RAM**: 16GB+
- **Storage**: 50GB for multiple model variants

### Production Deployment
- **Container**: Docker with GPU support
- **Orchestration**: Kubernetes with GPU node pools
- **Scaling**: Horizontal scaling for API, vertical for model inference
- **Caching**: Redis for embedding cache, model response cache

## Security Assumptions

### Data Protection
- **Encryption**: TLS 1.3 for data in transit
- **Passwords**: SHA-256 hashing (basic implementation)
- **Tokens**: JWT with 7-day expiry
- **Secrets**: Environment variable storage

### Access Controls
- **Authentication**: Required for all API endpoints except auth
- **Authorization**: Role-based with user/admin levels
- **Data Isolation**: Strict user boundaries for personal data
- **Household Access**: Membership verification for shared resources

## Missing Items/Future Implementation

### Features Not Implemented
1. **Complete AI Integration**: Only stubs and placeholders
2. **SMS Parsing**: No implementation, requires native mobile components
3. **Advanced Reports**: Basic JSON reports only
4. **File Uploads**: No receipt/document upload functionality
5. **Notifications**: No push notifications or email alerts
6. **Mobile App**: Web-only implementation
7. **Advanced Search**: Basic text search only
8. **Data Export**: No CSV/PDF export functionality

### Technical Debt
1. **Password Security**: Should use bcrypt instead of SHA-256
2. **Database Migrations**: No rollback mechanisms
3. **Error Handling**: Basic error responses, needs improvement
4. **Logging**: No structured logging implementation
5. **Testing**: No test suite implemented
6. **API Versioning**: No version strategy
7. **Rate Limiting**: No request rate limiting

### Deployment Considerations
1. **Environment Management**: Development environment only
2. **CI/CD**: No automated deployment pipeline
3. **Monitoring**: No application monitoring
4. **Backup Strategy**: No database backup implementation
5. **Scaling**: Single-instance deployment assumption

## Next Steps for Production

### Immediate (Sprint 1-2)
1. Implement proper password hashing (bcrypt)
2. Add comprehensive error handling
3. Create test suite for API endpoints
4. Implement input validation on frontend

### Short-term (Sprint 3-4)
1. Set up AI model inference server
2. Implement file upload for receipts
3. Add email notifications for bills
4. Create data export functionality

### Long-term (Sprint 5-6)
1. Build React Native mobile app
2. Implement SMS parsing with proper consent
3. Add advanced analytics and reports
4. Set up production deployment pipeline

## Clarifications Needed

1. **Exact UI Requirements**: Specific layout preferences, branding guidelines
2. **AI Feature Priority**: Which AI features are most important for MVP
3. **Mobile Strategy**: React Native vs Progressive Web App
4. **Payment Integration**: Whether bill payment processing is needed
5. **Multi-language Support**: Internationalization requirements
6. **Compliance Requirements**: GDPR, CCPA, or other privacy regulations
