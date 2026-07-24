# Demo Credentials & Setup

## Default Credentials

### Admin User
- **Email**: `admin@example.com`
- **Password**: `admin123`
- **Username**: `admin`
- **Role**: `admin`

**⚠️ IMPORTANT**: These are for **demo purposes only**. Change them in production.

## Quick Setup Instructions

### Method 1: Docker (Recommended)

```bash
# 1. Clone and navigate
git clone <repository-url>
cd cms-assignment

# 2. Setup environment
cp .env.example .env

# 3. Start services
docker-compose up --build

# 4. Seed admin user (in another terminal)
docker exec cms-backend npm run seed

# 5. Access URLs:
# - Admin Panel: http://localhost:3001
# - Public Website: http://localhost:3000
# - API Health Check: http://localhost:5000/api/v1/health
```

### Method 2: Local Development

```bash
# Backend
cd backend
cp .env.example .env
npm install
npm run dev

# Admin Frontend (new terminal)
cd admin-frontend
npm install
npm run dev

# Public Frontend (new terminal)
cd public-frontend
npm install
npm run dev

# Seed admin user
cd backend
npm run seed
```

## Services & Ports

| Service | URL | Port | Purpose |
|---------|-----|------|---------|
| Admin Panel | http://localhost:3001 | 3001 | Content management interface |
| Public Website | http://localhost:3000 | 3000 | Public-facing content display |
| Backend API | http://localhost:5000 | 5000 | REST API for content management |
| MongoDB | mongodb://localhost:27017 | 27017 | Database |

## Getting Started Guide

### 1. First Login
1. Navigate to http://localhost:3001
2. Use credentials: admin@example.com / admin123
3. You'll be redirected to the dashboard

### 2. Create Your First Page
1. Click "Create Page" in sidebar or top navigation
2. Enter:
   - **Title**: "Getting Started"
   - **Slug**: Will auto-generate from title
   - **Description**: "My first CMS page"
3. Add content blocks:
   - Click "H" for a header
   - Click "List" for bullet points
   - Click "Table" to add a simple table
   - Click "∑" to add an equation (try: `E=mc^2`)
4. Click "Publish page"
5. Click "Save Page"

### 3. View Your Page
1. Navigate to http://localhost:3000
2. Your new page should appear in "Recent Pages"
3. Click to view the full page

### 4. Additional Features to Try

#### Content Blocks
- **Headers**: Section headings
- **Paragraphs**: Rich text with formatting
- **Lists**: Simple bullet points
- **Nested Lists**: Hierarchical lists
- **Tables**: Add structured data
- **Equations**: LaTeX mathematical formulas

#### Page Management
- Edit existing pages
- Unpublish/re-publish pages
- Delete pages
- Search through pages

## Sample Content

### Example Page Structure

**Title**: Welcome to CMS
**Slug**: welcome-to-cms
**Blocks**:
1. Header: "Welcome to Our CMS"
2. Paragraph: "This is a production-ready content management system..."
3. List:
   - "Easy content management"
   - "Rich text editor"
   - "Mathematical equation support"
   - "Responsive design"
4. Table:
   ```
   Feature | Status | Description
   Rich Text | ✅ | Full formatting support
   Equations | ✅ | LaTeX rendering
   Tables | ✅ | Structured data display
   Mobile | ✅ | Responsive design
   ```
5. Equation: `a^2 + b^2 = c^2`

## Common Issues & Solutions

### Admin Panel Won't Load
- **Check**: Is backend running? `curl http://localhost:5000/api/v1/health`
- **Fix**: Start backend service first

### Can't Login
- **Check**: Have you seeded the admin user? `npm run seed` in backend
- **Fix**: Seed the database with admin user

### Pages Not Showing on Public Site
- **Check**: Is the page published?
- **Fix**: In admin panel, edit page and check "Publish page"

### MongoDB Connection Issues
- **Check**: Is MongoDB running? `docker ps | grep mongodb`
- **Fix**: Start Docker Compose with `docker-compose up`

### Port Conflicts
If ports are in use, modify in:
- `docker-compose.yml` (ports section)
- `backend/.env` (PORT variable)
- Vite configs in frontend directories

## Development Notes

### API Endpoints

```bash
# Health check
curl http://localhost:5000/api/v1/health

# Login
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}'

# List pages
curl http://localhost:5000/api/v1/content/pages

# Get specific page
curl http://localhost:5000/api/v1/content/pages/welcome-to-cms
```

### Database Structure

```javascript
// Admins collection
{
  _id: ObjectId,
  username: "admin",
  email: "admin@example.com",
  password: "$2a$12$...",
  role: "admin",
  isActive: true
}

// Pages collection
{
  _id: ObjectId,
  title: "Welcome to CMS",
  slug: "welcome-to-cms",
  blocks: [...],
  isPublished: true,
  publishedAt: ISODate()
}
```

## Security Notes

1. **Default Password**: `admin123` is for demo only
2. **JWT Secret**: Change in `.env` for production
3. **CORS**: Configure allowed origins in production
4. **HTTPS**: Enable SSL in production

## Reset Everything

```bash
# Docker cleanup
docker-compose down -v  # Removes volumes too
docker-compose up --build
docker exec cms-backend npm run seed
```

## Getting Help

- Check console logs for error messages
- Verify all services are running
- Ensure environment variables are set
- Review the README.md for detailed setup

## Next Steps After Demo

1. **Change Default Credentials**
2. **Add Production Environment Variables**
3. **Configure SSL/HTTPS**
4. **Set Up Backups**
5. **Implement Monitoring**
6. **Scale for Production Traffic**
