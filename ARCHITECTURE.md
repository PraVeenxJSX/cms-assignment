# Architecture & Design Decisions

## System Architecture

### Headless CMS Architecture
The system follows a headless CMS pattern, separating content management from presentation:

```
┌─────────────────────────────────────────────┐
│           Admin Panel (React)               │
│     - Authentication & Authorization       │
│     - Content Management Interface         │
│     - Block-based Editor                   │
└──────────────────┬──────────────────────────┘
                   │
                   ├─ JWT Authentication
                   │
                   ▼
┌─────────────────────────────────────────────┐
│          Express.js REST API                │
│     - Authentication (/api/v1/auth)        │
│     - Content Management (/api/v1/content) │
│     - Validation & Error Handling          │
└──────────────────┬──────────────────────────┘
                   │
                   │
                   ▼
┌─────────────────────────────────────────────┐
│          MongoDB Database                   │
│     - Admin Collection                      │
│     - Pages Collection (with Blocks)       │
│     - Indexes for Performance              │
└─────────────────────────────────────────────┘
                   ▲
                   │
                   │
┌─────────────────────────────────────────────┐
│        Public Frontend (React)              │
│     - Content Display                      │
│     - Search & Filtering                   │
│     - Responsive Layout                    │
└─────────────────────────────────────────────┘
```

## Key Architectural Decisions

### 1. **Block-Based Content Model**

**Decision**: Instead of storing content as raw HTML or a single text field, we use a structured block-based model.

**Rationale**:
- ✅ Flexibility to add new content types without schema changes
- ✅ Easy reordering and organization
- ✅ Clean separation of concerns
- ✅ Supports complex content (equations, tables, nested lists)
- ✅ Enables rich preview in admin panel

**Example**:
```javascript
{
  blocks: [
    { type: 'header', data: { text: 'Title' }, order: 0 },
    { type: 'paragraph', data: { html: '<p>Content</p>' }, order: 1 },
    { type: 'equation', data: { equation: 'E=mc^2' }, order: 2 }
  ]
}
```

### 2. **Headless vs Traditional CMS**

**Decision**: Headless architecture (content decoupled from presentation)

**Pros**:
- ✅ Single API serves multiple frontends
- ✅ Independent deployment of frontend and backend
- ✅ Easier A/B testing different UIs
- ✅ Better scalability
- ✅ More flexible content distribution

**Cons**:
- ❌ Requires frontend development knowledge
- ❌ More complex setup than monolithic CMS

### 3. **JWT Authentication**

**Decision**: Stateless JWT tokens instead of session-based auth

**Rationale**:
- ✅ Scalable across multiple servers
- ✅ Works well with REST APIs
- ✅ No server-side session storage needed
- ✅ CORS-friendly
- ✅ Mobile-friendly

**Token Flow**:
1. Admin logs in with credentials
2. Backend hashes password and compares
3. If valid, creates JWT token with admin ID
4. Client stores token in localStorage
5. Token sent in Authorization header for protected routes
6. Backend verifies token signature and expiry

### 4. **Redux for Admin State Management**

**Decision**: Redux Toolkit for centralized state in admin panel

**Rationale**:
- ✅ Predictable state management
- ✅ Easy debugging with Redux DevTools
- ✅ Clear separation of concerns
- ✅ Async thunks for API calls
- ✅ Better than prop drilling for complex apps

**Slices**:
- `authSlice` - Login state, current user, tokens
- `pagesSlice` - Pages list, current page, loading states

### 5. **Monorepo Structure**

**Decision**: Single repo with frontend, backend, and infrastructure

**Rationale**:
- ✅ Easier to keep versions in sync
- ✅ Shared documentation
- ✅ Atomic commits across changes
- ✅ Simpler deployment pipeline
- ✅ Easier for new contributors

**Alternative**: Microrepos (would need separate tooling for dependency management)

### 6. **MongoDB with Mongoose**

**Decision**: NoSQL database with ODM

**Rationale**:
- ✅ Flexible schema for mixed content types
- ✅ Easy to scale horizontally
- ✅ JSON-like documents match JavaScript
- ✅ Good support in Node.js ecosystem
- ✅ Mongoose provides validation and middleware

**Schema Design**:
```javascript
Page: {
  title, slug, description, 
  blocks: [{ type, data, order }],
  isPublished, publishedAt,
  timestamps
}
```

### 7. **Docker for Consistency**

**Decision**: Containerize all services (backend, admin, public, MongoDB)

**Rationale**:
- ✅ "Works on my machine" → "Works everywhere"
- ✅ Easy onboarding for new developers
- ✅ Production parity
- ✅ Simple deployment with docker-compose
- ✅ Isolates dependencies

**Services**:
- `mongodb` - Database
- `backend` - Express API
- `admin-frontend` - Admin panel (nginx)
- `public-frontend` - Public website (nginx)

### 8. **Tailwind CSS for Styling**

**Decision**: Utility-first CSS framework

**Rationale**:
- ✅ Rapid development
- ✅ Consistent design system
- ✅ Smaller bundle size than component libraries
- ✅ Responsive design built-in
- ✅ Easy dark mode support

**Customization**: Primary color defined in tailwind.config.js for easy theming

### 9. **TipTap for Rich Text Editing**

**Decision**: Headless editor instead of embed-based solutions

**Rationale**:
- ✅ Customizable extensions
- ✅ Clean JSON output
- ✅ Lightweight
- ✅ React integration
- ✅ Easy to extend with custom blocks

### 10. **KaTeX for Mathematical Equations**

**Decision**: KaTeX over MathJax for performance

**Rationale**:
- ✅ Faster rendering
- ✅ No external dependencies
- ✅ Works offline
- ✅ Better performance on public frontend
- ❌ Doesn't support all LaTeX features (acceptable for this use case)

## Technology Trade-offs

| Decision | Why Not Alternative |
|----------|------------------|
| JWT | Sessions: harder to scale, server state required |
| MongoDB | PostgreSQL: over-engineered for flexible schema |
| React | Vue/Svelte: React has larger ecosystem |
| Express | Next.js: too opinionated for just an API |
| Redux | Context API: prop drilling for complex state |
| Docker | Manual setup: inconsistency between environments |

## Scalability Considerations

### Current Capacity
- Supports 1000s of pages
- 100s of concurrent users
- Average response time < 500ms

### Scaling Strategies

1. **Horizontal Scaling**:
   - Multiple backend instances behind load balancer
   - Nginx reverse proxy for admin/public frontends
   - MongoDB replica set for high availability

2. **Caching**:
   - Redis for session caching
   - CDN for static assets
   - API response caching for public endpoints

3. **Database Optimization**:
   - Indexes on slug, isPublished
   - Connection pooling
   - Query optimization

4. **Frontend Performance**:
   - Code splitting with React.lazy
   - Image optimization
   - Gzip compression

## Security Architecture

### Authentication Layer
```
User Input → Validate → Hash Password → Compare → Generate JWT
```

### Authorization Layer
```
Request → Extract Token → Verify Signature → Check Expiry → Check User Active
```

### Data Protection
- Passwords hashed with bcryptjs (12 rounds)
- Sensitive fields excluded from responses
- Input validation on all endpoints
- CORS restricted to configured origins

## Error Handling Strategy

### Backend Errors
```javascript
try {
  // Operation
} catch (error) {
  // Categorize error
  if (error.name === 'ValidationError') {
    return 400 // Bad Request
  } else if (error.code === 11000) {
    return 409 // Conflict (duplicate)
  } else if (!authorized) {
    return 401 // Unauthorized
  } else {
    return 500 // Internal Server Error
  }
}
```

### Frontend Error Handling
- Display user-friendly messages
- Log errors to console in development
- Retry logic for network errors
- Automatic redirect on 401 errors

## Future Enhancement Possibilities

1. **Multi-user Collaboration**
   - Real-time editing with WebSockets
   - Conflict resolution
   - Version history

2. **Media Management**
   - Image uploads
   - Video embedding
   - File attachments

3. **Advanced Publishing**
   - Scheduled publishing
   - Content revisions
   - Content approval workflows

4. **SEO Features**
   - Meta tags management
   - Sitemap generation
   - Analytics integration

5. **Performance**
   - Page caching strategies
   - Image optimization
   - API rate limiting

6. **Mobile Apps**
   - Native iOS/Android apps
   - Share same backend API
   - Offline support

## Testing Strategy

### Unit Tests
- Test individual functions/components
- Mock external dependencies
- Aim for 80%+ coverage

### Integration Tests
- Test API endpoints
- Test database operations
- Test authentication flows

### E2E Tests
- Test complete user workflows
- Run in headless browser
- Test across multiple browsers

### Performance Tests
- Load testing with wrk/Apache Bench
- Monitor response times
- Identify bottlenecks

## Deployment Pipeline

```
Code Push → Run Tests → Build Docker Images → Push to Registry → 
Deploy to Production → Health Checks → Smoke Tests
```

## Monitoring & Logging

**Recommended Tools**:
- **Logging**: Winston/Morgan for structured logs
- **Error Tracking**: Sentry for error monitoring
- **APM**: New Relic/DataDog for performance
- **Alerting**: PagerDuty for on-call alerts

## Assumptions Made

1. **Single Admin User**: Authentication simple (no multi-tenant)
2. **Text-based Content**: No media uploads initially
3. **REST API**: Simpler than GraphQL for this scope
4. **SQLite/MongoDB**: No need for complex ACID transactions
5. **No Real-time Features**: Polling sufficient, no WebSockets needed
6. **UTC Timezone**: All dates stored in UTC
7. **English Language**: No i18n implementation

## Success Metrics

- ✅ Pages load in < 1 second
- ✅ API response times < 200ms (p95)
- ✅ 99.9% uptime
- ✅ 0 security vulnerabilities
- ✅ Zero console errors on production
- ✅ Mobile Lighthouse score > 90
