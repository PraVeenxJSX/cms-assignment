# Testing Guide for CMS

## Manual Testing Checklist

### 1. Authentication & Authorization

#### Admin Login
- [ ] Navigate to admin panel login page
- [ ] Test login with correct credentials (admin@example.com / admin123)
- [ ] Verify token is stored in localStorage
- [ ] Test login with incorrect credentials
- [ ] Verify error message displays
- [ ] Test logout functionality
- [ ] Verify redirect to login page after logout

### 2. Admin Panel - Dashboard

- [ ] Dashboard displays statistics correctly
- [ ] Total pages count matches database
- [ ] Published/draft counts are accurate
- [ ] Recent pages list shows latest updates
- [ ] All navigation links work

### 3. Admin Panel - Pages Management

#### List Pages
- [ ] All pages display in list view
- [ ] Search functionality filters correctly
- [ ] Pagination works (if implemented)
- [ ] Edit buttons navigate to editor
- [ ] Delete buttons prompt confirmation
- [ ] View buttons show page details

#### Create New Page
- [ ] Title field accepts input
- [ ] Slug auto-generates from title
- [ ] Slug is URL-safe (lowercase, hyphens)
- [ ] Description field works
- [ ] Can add multiple content blocks

#### Content Blocks
- [ ] Add header block - renders correctly
- [ ] Add paragraph block - accepts rich text
- [ ] Add list block - items display as bullet points
- [ ] Add nested list - hierarchy displays
- [ ] Add table - rows and columns display
- [ ] Add equation - LaTeX renders with KaTeX
- [ ] Reorder blocks (drag up/down)
- [ ] Delete blocks
- [ ] Preview shows final render
- [ ] Blocks save to database

#### Edit Page
- [ ] Load existing page data
- [ ] Update title and slug
- [ ] Modify content blocks
- [ ] Publish/unpublish page
- [ ] Changes save to database

#### Delete Page
- [ ] Delete confirmation modal appears
- [ ] Page removes from list after deletion
- [ ] Database record deleted

### 4. Public Frontend - Home Page

- [ ] Hero section displays correctly
- [ ] Recent pages grid shows published pages
- [ ] Page cards show title, description, date
- [ ] "Explore All Pages" button navigates to pages list
- [ ] Responsive design works on mobile

### 5. Public Frontend - Pages List

- [ ] All published pages display
- [ ] Search filters pages by title/description
- [ ] Pagination works correctly
- [ ] Page cards link to detail page
- [ ] Empty state shows when no pages

### 6. Public Frontend - Page Detail

- [ ] Page title displays
- [ ] All content blocks render correctly
- [ ] Headers display as h2
- [ ] Paragraphs show formatted text
- [ ] Lists display as bullet points
- [ ] Tables render with headers and rows
- [ ] Equations render with proper math notation
- [ ] Back button returns to pages list
- [ ] Responsive on all screen sizes

### 7. API Testing

#### Authentication Endpoints
```bash
# Login
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}'

# Expected: Returns token and admin info
# Status: 200
```

#### Content Endpoints
```bash
# Get all published pages
curl http://localhost:5000/api/v1/content/pages?published=true

# Get single page
curl http://localhost:5000/api/v1/content/pages/page-slug

# Create page (requires auth)
curl -X POST http://localhost:5000/api/v1/content/pages \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "title":"Test Page",
    "slug":"test-page",
    "blocks":[],
    "isPublished":true
  }'

# Update page
curl -X PUT http://localhost:5000/api/v1/content/pages/<page-id> \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"title":"Updated Title"}'

# Delete page
curl -X DELETE http://localhost:5000/api/v1/content/pages/<page-id> \
  -H "Authorization: Bearer <token>"
```

### 8. Data Validation

- [ ] Empty title rejected on create
- [ ] Duplicate slugs rejected
- [ ] Invalid email format rejected
- [ ] Short passwords rejected
- [ ] Block data validated
- [ ] Error messages are clear

### 9. Database Verification

```bash
# Connect to MongoDB
docker exec -it cms-mongodb mongosh

# Check collections
use cms
db.admins.find()
db.pages.find()

# Verify indexes
db.pages.getIndexes()
```

### 10. Performance & Responsiveness

- [ ] Admin panel responsive on mobile/tablet/desktop
- [ ] Public site responsive on all devices
- [ ] Images load quickly
- [ ] No console errors
- [ ] No memory leaks
- [ ] API requests complete in <500ms

### 11. Error Handling

- [ ] Network errors display gracefully
- [ ] Missing pages show 404
- [ ] Unauthorized access blocked
- [ ] Form validation prevents invalid data
- [ ] Loading states display during requests

## Automated Testing (Optional)

### Example Jest Test Structure

```javascript
// backend/src/__tests__/auth.test.js
describe('Authentication', () => {
  test('Login with valid credentials returns token', async () => {
    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'admin@example.com', password: 'admin123' });
    
    expect(response.status).toBe(200);
    expect(response.body.token).toBeDefined();
  });

  test('Login with invalid credentials returns 401', async () => {
    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'admin@example.com', password: 'wrong' });
    
    expect(response.status).toBe(401);
  });
});
```

## Browser Testing

### Desktop Browsers
- [ ] Chrome/Chromium - Latest
- [ ] Firefox - Latest
- [ ] Safari - Latest
- [ ] Edge - Latest

### Mobile Browsers
- [ ] Chrome Mobile
- [ ] Firefox Mobile
- [ ] Safari iOS

## Load Testing

```bash
# Using Apache Bench (ab)
ab -n 1000 -c 10 http://localhost:3000/

# Using wrk
wrk -t12 -c400 -d30s http://localhost:3000/
```

## Security Testing

- [ ] CORS headers present
- [ ] Tokens expire correctly
- [ ] Invalid tokens rejected
- [ ] Passwords hashed in database
- [ ] No sensitive data in error messages
- [ ] SQL/NoSQL injection prevention
- [ ] XSS protection

## Deployment Testing

- [ ] Docker images build successfully
- [ ] Services start with docker-compose up
- [ ] Services communicate correctly
- [ ] Database persists data
- [ ] Environment variables load correctly
- [ ] Health check endpoint responds

## Test Results Template

```
TEST DATE: 2024-01-15
TESTER: John Doe
ENVIRONMENT: Local Development

AUTHENTICATION
├── Login ✓
├── Logout ✓
└── Protected Routes ✓

ADMIN PANEL
├── Dashboard ✓
├── Pages List ✓
├── Create Page ✓
├── Edit Page ✓
└── Delete Page ✓

PUBLIC FRONTEND
├── Home Page ✓
├── Pages List ✓
└── Page Detail ✓

API ENDPOINTS
├── GET /pages ✓
├── POST /pages ✓
├── PUT /pages/:id ✓
└── DELETE /pages/:id ✓

BROWSER COMPATIBILITY
├── Chrome ✓
├── Firefox ✓
└── Safari ✓

RESPONSIVE DESIGN
├── Mobile ✓
├── Tablet ✓
└── Desktop ✓

OVERALL: PASS ✓
```
