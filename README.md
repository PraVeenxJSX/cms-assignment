# Production-Ready CMS with Frontend Integration

A complete, production-ready Content Management System built with React, Express, MongoDB, and Docker. This solution provides authenticated administrators with a powerful admin panel to manage dynamic content displayed on a public-facing website.

## 🎯 Overview

This CMS implements a **headless architecture** where:
- **Admin Panel** (`/admin-frontend`) - React-based interface for content management
- **Backend API** (`/backend`) - Express.js REST API with JWT authentication
- **Public Frontend** (`/public-frontend`) - React website consuming content from the API
- **Database** - MongoDB for persistent content storage

## ✨ Key Features

### Content Management
- ✅ Rich block-based content editor with multiple content types
- ✅ Support for complex content: headers, paragraphs, lists, nested lists, tables, and LaTeX equations
- ✅ Draft and publish workflow
- ✅ SEO-friendly slug URLs and metadata

### Admin Panel
- ✅ Secure authentication with JWT tokens
- ✅ Responsive dashboard with content statistics
- ✅ Page CRUD operations (Create, Read, Update, Delete)
- ✅ Block-based content editor with preview
- ✅ Support for mathematical equations (KaTeX)
- ✅ Drag-to-reorder content blocks

### Public Website
- ✅ Dynamic content rendering from backend API
- ✅ Responsive design with Tailwind CSS
- ✅ Search functionality across pages
- ✅ SEO-optimized page display
- ✅ Mathematical equation rendering

### Infrastructure
- ✅ Docker containerization for all services
- ✅ MongoDB persistence layer
- ✅ CORS-enabled API
- ✅ Error handling and validation
- ✅ Environment-based configuration

## 🛠️ Technology Stack

### Frontend
- **React 18** - UI framework
- **Redux Toolkit** - State management (admin panel)
- **React Router** - Client-side routing
- **TipTap** - Rich text editor
- **Tailwind CSS** - Utility-first CSS framework
- **KaTeX** - Mathematical equation rendering
- **Lucide React** - Icon library

### Backend
- **Express.js** - REST API framework
- **MongoDB** - NoSQL database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing

### DevOps
- **Docker** - Containerization
- **Docker Compose** - Orchestration
- **Nginx** - Reverse proxy

## 📋 Prerequisites

- **Node.js** v18+ (for development)
- **Docker** and **Docker Compose**
- **MongoDB Atlas Account** (cloud-hosted MongoDB with connection string)

## 🚀 Quick Start

### Option 1: Docker (Recommended)

```bash
# Clone the repository
git clone <repo-url>
cd cms-assignment

# Create environment file
cp .env.example .env

# Update .env with your MongoDB Atlas connection string
# MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/cms

# Start all services
docker-compose up --build

# Seed admin user (in another terminal)
docker exec cms-backend npm run seed
```

**MongoDB Atlas Setup:**
1. Create a free cluster at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Create a database user (e.g., `db_username` / password)
3. Get your connection string: `mongodb+srv://<username>:<password>@<cluster>.mongodb.net/cms`
4. Update `.env` with this connection string

Access the applications:
- Admin Panel: http://localhost:3001
- Public Website: http://localhost:3000
- Backend API: http://localhost:5000/api/v1/health

### Option 2: Local Development

#### Backend

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Update MONGODB_URI in .env with your MongoDB Atlas connection string
# MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/cms

# Start backend
npm run dev

# In another terminal, seed admin user:
npm run seed
```

#### Admin Frontend

```bash
cd admin-frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

#### Public Frontend

```bash
cd public-frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

## 📝 Default Credentials

After seeding the database:
- **Email**: `admin@example.com`
- **Password**: `admin123`

⚠️ **Change these credentials in production!**

## 🏗️ Project Structure

```
cms-assignment/
├── docker-compose.yml          # Docker orchestration
├── .env.example                # Environment variables template
├── README.md                   # This file
│
├── backend/
│   ├── src/
│   │   ├── config/db.js        # MongoDB connection
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   └── pageController.js
│   │   ├── middleware/
│   │   │   ├── auth.js         # JWT authentication
│   │   │   └── errorHandler.js
│   │   ├── models/
│   │   │   ├── Admin.js        # Admin user model
│   │   │   └── Page.js         # Page/content model
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   └── pageRoutes.js
│   │   ├── seeds/seedAdmin.js  # Database seeding
│   │   └── server.js           # Express app entry point
│   ├── package.json
│   ├── Dockerfile
│   └── .env.example
│
├── admin-frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Sidebar.jsx
│   │   │   ├── Header.jsx
│   │   │   ├── Layout.jsx
│   │   │   └── BlockRenderer.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Pages.jsx
│   │   │   ├── PageEditor.jsx
│   │   │   └── PageView.jsx
│   │   ├── store/
│   │   │   ├── index.js        # Redux store config
│   │   │   └── slices/
│   │   │       ├── authSlice.js
│   │   │       └── pagesSlice.js
│   │   ├── utils/api.js        # Axios instance
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── Dockerfile
│   └── nginx.conf
│
└── public-frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   ├── Footer.jsx
    │   │   └── BlockRenderer.jsx
    │   ├── pages/
    │   │   ├── Home.jsx
    │   │   ├── PagesList.jsx
    │   │   └── PageDetail.jsx
    │   ├── utils/api.js
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── Dockerfile
    └── nginx.conf
```

## 🔐 Authentication Flow

1. Admin submits credentials (email + password) via Login page
2. Backend validates credentials and returns JWT token
3. Token stored in localStorage on client
4. All subsequent API requests include token in Authorization header
5. Backend verifies token on protected routes
6. Expired/invalid tokens redirect to login

## 📦 Content Block Types

### Supported Block Types

| Type | Description | Use Case |
|------|-------------|----------|
| **header** | Page headers/titles | Section headings |
| **paragraph** | Rich text content | Regular text content |
| **list** | Bullet points | Simple lists |
| **nested-list** | Multi-level lists | Hierarchical content |
| **table** | Data tables | Structured data |
| **equation** | LaTeX equations | Mathematical formulas |

### Example Block Structure

```json
{
  "type": "table",
  "data": {
    "headers": ["Name", "Email", "Role"],
    "rows": [
      ["John Doe", "john@example.com", "Admin"],
      ["Jane Smith", "jane@example.com", "Editor"]
    ]
  },
  "order": 2
}
```

## 🔌 API Endpoints

### Authentication

```
POST   /api/v1/auth/login        - Login (public)
GET    /api/v1/auth/me           - Get current user (protected)
POST   /api/v1/auth/logout       - Logout (protected)
```

### Content Management

```
GET    /api/v1/content/pages           - List pages (public for published)
GET    /api/v1/content/pages/:slug     - Get single page (public for published)
POST   /api/v1/content/pages           - Create page (protected)
PUT    /api/v1/content/pages/:id       - Update page (protected)
DELETE /api/v1/content/pages/:id       - Delete page (protected)
PUT    /api/v1/content/pages/:id/blocks - Update page blocks (protected)
```

### Response Format

**Success:**
```json
{
  "success": true,
  "data": { ... }
}
```

**Error:**
```json
{
  "success": false,
  "message": "Error description"
}
```

## 🎨 Styling & Responsiveness

- **Tailwind CSS** for utility-first styling
- **Mobile-first** responsive design
- **Dark sidebar** in admin panel
- **Light theme** for public website
- Customizable color scheme (primary color defined in tailwind configs)

### Responsive Breakpoints
- **sm**: 640px
- **md**: 768px
- **lg**: 1024px
- **xl**: 1280px
- **2xl**: 1536px

## 🚢 Deployment

### Docker Deployment

1. **Build images:**
```bash
docker-compose build
```

2. **Start services:**
```bash
docker-compose up -d
```

3. **View logs:**
```bash
docker-compose logs -f
```

4. **Stop services:**
```bash
docker-compose down
```

### Environment Configuration

Create `.env` file from `.env.example`:

```env
# Server
PORT=5000
NODE_ENV=production

# Database
MONGODB_URI=mongodb://mongodb:27017/cms

# JWT
JWT_SECRET=your-secure-secret-key-here
JWT_EXPIRES_IN=24h

# CORS
ADMIN_FRONTEND_URL=https://admin.example.com
PUBLIC_FRONTEND_URL=https://www.example.com
```

## 🔒 Security Considerations

1. **Password Hashing** - bcryptjs with 12 salt rounds
2. **JWT Tokens** - Secure, expiring tokens
3. **CORS** - Restricted to configured origins
4. **Input Validation** - On all API endpoints
5. **Error Handling** - No sensitive information exposed
6. **Database Indexes** - On frequently queried fields

### Production Recommendations

- Change default admin credentials
- Use strong JWT_SECRET
- Enable HTTPS/SSL
- Set NODE_ENV=production
- Use environment-specific configurations
- Implement rate limiting
- Add request logging
- Set up backups for MongoDB
- Use a load balancer (nginx/HAProxy)

## 📊 Database Schema

### Admin Model

```javascript
{
  username: String,
  email: String (unique),
  password: String (hashed),
  role: String (admin|editor),
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Page Model

```javascript
{
  title: String,
  slug: String (unique),
  description: String,
  blocks: [{
    type: String,
    data: Mixed,
    order: Number
  }],
  isPublished: Boolean,
  publishedAt: Date,
  seoTitle: String,
  seoDescription: String,
  createdAt: Date,
  updatedAt: Date
}
```

## 🐛 Troubleshooting

### MongoDB Connection Failed
- Ensure MongoDB is running: `docker-compose ps mongodb`
- Check MONGODB_URI in .env
- Verify network connectivity

### API Returns 401/403
- Token may be expired - re-login
- Check Authorization header format: `Bearer <token>`
- Verify JWT_SECRET matches

### Pages not showing on public site
- Ensure pages are **published** (isPublished: true)
- Check API health: `http://localhost:5000/api/v1/health`
- Verify public frontend can reach backend (check VITE_API_URL)

### Build Errors
- Clear node_modules and npm cache: `rm -rf node_modules && npm cache clean --force`
- Reinstall: `npm install`
- Check Node.js version: `node --version` (should be v18+)

## 📚 Development Workflow

1. **Create a new page** via admin panel
2. **Add content blocks** (headers, text, lists, etc.)
3. **Preview content** in editor
4. **Publish the page**
5. **Visit public site** to see live content

### Adding New Features

1. **Backend**: Add routes, controllers, and models as needed
2. **Admin Frontend**: Create components and Redux slices
3. **Public Frontend**: Add pages and components
4. **Testing**: Test locally, then with Docker

## 🤝 Contributing

When adding features:
1. Follow existing code structure
2. Use consistent naming conventions
3. Add error handling
4. Document complex logic
5. Test thoroughly
6. Update this README if needed

## 📄 License

This project is provided as-is for educational purposes.

## 📞 Support

For issues or questions, please refer to the architecture and implementation details above.

---

**Built with ❤️ using React, Express, MongoDB, and Docker**
