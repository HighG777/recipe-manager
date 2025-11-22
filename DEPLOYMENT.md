# Deployment Checklist

This document provides a comprehensive checklist for deploying the Recipe Manager application to production.

## Pre-Deployment Setup

### 1. Install New Dependencies

The updated backend requires additional security packages. Install them:

```bash
cd server
npm install
```

This will install:
- `helmet` - Security headers
- `express-rate-limit` - Rate limiting protection

### 2. Configure Environment Variables

#### Frontend Environment Variables

**Development (.env):**
Already created at project root with:
```env
VITE_API_URL=http://localhost:3001
```

**Production (.env.production):**
Update with your actual production backend URL:
```env
VITE_API_URL=https://your-backend-domain.com
```

#### Backend Environment Variables

**Development (server/.env):**
Create this file (NOT committed to git):
```env
ANTHROPIC_API_KEY=sk-ant-xxxxx
PORT=3001
ALLOWED_ORIGINS=http://localhost:5173
NODE_ENV=development
```

**Production (server/.env or environment config):**
Set these variables in your hosting platform:
```env
ANTHROPIC_API_KEY=sk-ant-xxxxx
PORT=3001
ALLOWED_ORIGINS=https://your-frontend-domain.com,https://www.your-frontend-domain.com
NODE_ENV=production
```

### 3. Update CLAUDE.md

The CLAUDE.md file has been created with deployment-relevant information. Review and update if needed.

## Security Checklist

- [x] ✅ API keys stored server-side only (never in frontend)
- [x] ✅ CORS configured with specific allowed origins
- [x] ✅ Rate limiting enabled (50 requests per 15 minutes in production)
- [x] ✅ Security headers added via helmet
- [x] ✅ Request body size limited to 1MB
- [x] ✅ Input validation on all API endpoints
- [x] ✅ Error messages sanitized in production (no internal details exposed)
- [x] ✅ Environment variables validated on startup
- [x] ✅ .env files excluded from git
- [ ] ⚠️ HTTPS enabled (configure on your hosting platform)
- [ ] ⚠️ API key rotation strategy implemented
- [ ] ⚠️ Monitoring and alerting configured

## Build Process

### Frontend Build

```bash
# Build for production
npm run build

# Test production build locally
npm run preview
```

This creates a `dist/` folder with optimized static files ready for deployment.

### Backend Preparation

No build step required for the backend - it runs directly with Node.js.

## Deployment Options

### Option 1: Static Hosting (Frontend) + Serverless/VPS (Backend)

**Frontend Options:**
- Vercel
- Netlify
- Cloudflare Pages
- AWS S3 + CloudFront
- GitHub Pages (requires HTTPS backend)

**Backend Options:**
- Railway
- Render
- Fly.io
- AWS EC2/ECS
- DigitalOcean App Platform
- Heroku

### Option 2: Full-Stack Platform

- Render (can host both)
- Railway (can host both)
- Fly.io (can host both)

## Step-by-Step Deployment

### Frontend Deployment (Example: Vercel)

1. **Build the frontend:**
   ```bash
   npm run build
   ```

2. **Deploy to Vercel:**
   ```bash
   # Install Vercel CLI
   npm i -g vercel

   # Deploy
   vercel
   ```

3. **Configure environment variables in Vercel dashboard:**
   - Add `VITE_API_URL` with your backend URL

### Backend Deployment (Example: Render)

1. **Create new Web Service on Render**

2. **Configure build settings:**
   - Build Command: `cd server && npm install`
   - Start Command: `cd server && npm start`

3. **Set environment variables in Render dashboard:**
   ```
   ANTHROPIC_API_KEY=sk-ant-xxxxx
   ALLOWED_ORIGINS=https://your-frontend-domain.vercel.app
   NODE_ENV=production
   PORT=3001
   ```

4. **Deploy and note the backend URL** (e.g., `https://recipe-backend.onrender.com`)

5. **Update frontend environment variable:**
   - Go back to Vercel
   - Update `VITE_API_URL` to your Render backend URL
   - Redeploy frontend

## Post-Deployment Verification

### 1. Health Check

Test the backend health endpoint:
```bash
curl https://your-backend-url.com/health
```

Expected response:
```json
{
  "status": "healthy",
  "timestamp": "2024-11-20T...",
  "environment": "production"
}
```

### 2. CORS Verification

Open browser console on your frontend and check for CORS errors. Should see no CORS-related errors.

### 3. API Functionality Test

1. Open your deployed frontend
2. Try scaling a recipe
3. Try searching for recipes
4. Check browser Network tab for successful API calls

### 4. Rate Limiting Test

Make 51+ requests within 15 minutes to verify rate limiting works:
```bash
for i in {1..60}; do
  curl -X POST https://your-backend-url.com/api/claude \
    -H "Content-Type: application/json" \
    -d '{"messages":[{"role":"user","content":"test"}],"max_tokens":100}'
  sleep 1
done
```

Should see "Too many requests" error after 50 requests.

### 5. Security Headers Check

Verify security headers are present:
```bash
curl -I https://your-backend-url.com/health
```

Should see headers like:
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: SAMEORIGIN`
- `Strict-Transport-Security: max-age=...`

## Monitoring & Maintenance

### What to Monitor

1. **Backend health endpoint:** `/health`
2. **API error rates:** Check logs for 500 errors
3. **Rate limit hits:** Monitor how often users hit rate limits
4. **API costs:** Track Anthropic API usage and costs
5. **Response times:** Monitor API latency

### Logging

The backend logs the following:
- API errors (with sanitized messages in production)
- Server startup information
- CORS configuration
- Rate limit violations (via express-rate-limit)

### Cost Management

**Anthropic API Costs:**
- Claude Sonnet 4: ~$3 per million input tokens, ~$15 per million output tokens
- Monitor usage via Anthropic Console: https://console.anthropic.com
- Set up billing alerts
- Consider implementing usage quotas per user if costs are high

### Security Updates

1. **Update dependencies regularly:**
   ```bash
   npm audit
   npm update
   ```

2. **Rotate API keys periodically**
   - Generate new Anthropic API key
   - Update environment variable
   - Redeploy backend
   - Delete old key

3. **Review security logs**
   - Check for suspicious rate limit violations
   - Monitor for unusual API usage patterns

## Rollback Plan

If deployment issues occur:

### Frontend Rollback
- Vercel/Netlify: Use dashboard to rollback to previous deployment
- Or: `git revert` and redeploy

### Backend Rollback
1. Revert to previous git commit:
   ```bash
   git revert HEAD
   git push
   ```
2. Redeploy from hosting platform

## Common Deployment Issues

### Issue: Frontend can't connect to backend

**Solution:**
1. Check `VITE_API_URL` is set correctly
2. Verify backend is running (check `/health` endpoint)
3. Check CORS configuration includes frontend domain
4. Ensure frontend is using HTTPS if backend requires it

### Issue: CORS errors in production

**Solution:**
1. Add frontend domain to `ALLOWED_ORIGINS` in backend env vars
2. Include both `https://domain.com` AND `https://www.domain.com`
3. Redeploy backend

### Issue: "ANTHROPIC_API_KEY is required" error

**Solution:**
1. Verify environment variable is set in hosting platform
2. Check variable name spelling (case-sensitive)
3. Restart backend service

### Issue: Rate limiting too aggressive

**Solution:**
1. Adjust rate limit in `server/server.js` line 48:
   ```javascript
   max: 100, // Increase this number
   ```
2. Or adjust `windowMs` for longer time window

### Issue: Vite environment variables not working

**Solution:**
1. Ensure variables start with `VITE_`
2. Restart dev server after changing `.env`
3. For production, ensure `.env.production` exists and is loaded
4. Check build logs to verify env vars are being loaded

## Performance Optimization

### Frontend
- Build assets are automatically optimized by Vite
- Enable gzip/brotli compression in hosting platform
- Consider adding CDN for static assets
- Use `npm run preview` to test production build locally

### Backend
- Rate limiting already configured
- Consider adding caching for repeated recipe searches
- Monitor and optimize Claude API token usage
- Consider adding request queuing for high traffic

## Scaling Considerations

### If you need to scale:

1. **Frontend:** Already static, scales automatically on most platforms

2. **Backend scaling options:**
   - Horizontal: Add more server instances behind load balancer
   - Vertical: Increase server resources (CPU/RAM)
   - Caching: Add Redis for caching Claude responses
   - Database: Add database to store recipes and reduce API calls

3. **API cost optimization:**
   - Cache common recipe searches
   - Implement user authentication to prevent abuse
   - Add more aggressive rate limiting
   - Consider using Claude Haiku for simpler tasks

## Testing Checklist

Before going live:

- [ ] Frontend builds without errors (`npm run build`)
- [ ] Backend starts without errors (`npm start`)
- [ ] Health endpoint responds correctly
- [ ] Recipe scaling works end-to-end
- [ ] Recipe search works end-to-end
- [ ] File upload works
- [ ] CORS allows frontend domain
- [ ] Rate limiting triggers after threshold
- [ ] Error handling works (test with invalid inputs)
- [ ] Environment variables loaded correctly
- [ ] HTTPS enabled on both frontend and backend
- [ ] API key is not exposed in frontend code/network requests
- [ ] Security headers present in responses

## Support & Documentation

- **Anthropic API Docs:** https://docs.anthropic.com
- **Vite Deployment:** https://vitejs.dev/guide/static-deploy.html
- **Express Security Best Practices:** https://expressjs.com/en/advanced/best-practice-security.html

---

## Quick Reference Commands

```bash
# Frontend
npm run dev          # Development server
npm run build        # Production build
npm run preview      # Test production build

# Backend
cd server
npm start            # Start server
npm install          # Install dependencies

# Health check
curl https://your-backend.com/health

# Environment variables
# Frontend: .env and .env.production (in project root)
# Backend: server/.env or hosting platform env vars
```

---

**Last Updated:** 2024-11-20
**Version:** 1.0
