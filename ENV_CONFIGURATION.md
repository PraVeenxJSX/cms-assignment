# Environment Variables Configuration

## Backend (.env)

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017/cms

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=24h

# Frontend URLs (for CORS)
ADMIN_FRONTEND_URL=http://localhost:3001
PUBLIC_FRONTEND_URL=http://localhost:3000
```

## Admin Frontend (.env)

```env
VITE_API_URL=http://localhost:5000/api/v1
```

## Public Frontend (.env)

```env
VITE_API_URL=http://localhost:5000/api/v1
```

## Docker Environment

When using Docker Compose, environment variables are managed in `docker-compose.yml`. To override, create a `.env.docker` file:

```env
MONGODB_URI=mongodb://mongodb:27017/cms
JWT_SECRET=docker-secret-key-change-in-production
NODE_ENV=production
```

## Production Checklist

- [ ] Change `JWT_SECRET` to a strong random string
- [ ] Set `NODE_ENV=production`
- [ ] Update `ADMIN_FRONTEND_URL` and `PUBLIC_FRONTEND_URL`
- [ ] Use strong database credentials
- [ ] Enable HTTPS/SSL
- [ ] Set up error logging
- [ ] Configure backup strategy
- [ ] Enable rate limiting
- [ ] Set up monitoring and alerts
