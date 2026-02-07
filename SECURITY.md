# Security Policy

## Overview

DynamicMetrics (A2UI) is a local-first application designed to run on your machine. Security is maintained through user-controlled API keys and local data processing.

## API Key Security

### How API Keys are Handled

- **Environment Variables**: Set `OPENAI_API_KEY` in your shell environment (recommended for local development)
- **UI Settings Panel**: Optionally store your key in browser localStorage for convenience
- **No Server Storage**: API keys are NEVER stored on the backend server
- **Direct API Calls**: Your key is sent directly from the backend to OpenAI's API only

### Best Practices

✅ **DO:**
- Use environment variables when possible
- Clear your browser's localStorage if sharing your computer
- Rotate your API keys regularly via OpenAI's dashboard
- Use separate API keys for different projects

❌ **DON'T:**
- Commit `.env` files to git (already excluded in `.gitignore`)
- Share screenshots that include your API key
- Use production API keys for testing

## Data Privacy

### Local-First Architecture

- **All data processing happens locally** on your machine
- **No cloud storage**: Uploaded tsdump files are stored in memory only
- **Session-based**: Data is cleared when the server restarts
- **No telemetry**: No analytics or tracking of any kind

### What Gets Sent to OpenAI

When you ask a question, the following is sent to OpenAI's API:
- Your natural language question
- A list of available metric names (e.g., "cpu_usage", "latency_p99")
- Time range metadata (start/end timestamps)
- Parse statistics (number of series, data points)

**NOT sent to OpenAI:**
- Raw timeseries data points
- Label values (node IDs, endpoint names, etc.)
- Any sensitive information from your tsdump files

The LLM generates chart specifications, then the backend retrieves the actual data locally.

## Dependency Security

### Regular Updates

We use standard npm packages from the public registry. Run periodically:

```bash
npm audit
npm audit fix
```

### Key Dependencies

**Backend:**
- `express` - Web framework
- `openai` - Official OpenAI SDK
- `multer` - File upload handling
- `adm-zip` - Zip file processing

**Frontend:**
- `react` - UI framework
- `recharts` - Charting library
- `vite` - Build tool

All dependencies are pinned in `package-lock.json` for reproducibility.

## Vulnerability Reporting

If you discover a security vulnerability, please:

1. **DO NOT** open a public GitHub issue
2. Email the maintainer privately (or use GitHub Security Advisories)
3. Include:
   - Description of the vulnerability
   - Steps to reproduce
   - Potential impact
   - Suggested fix (if any)

## Secure Deployment

### Local Development (Default)

```bash
# Safe for local development
export OPENAI_API_KEY=sk-...
npm run dev
```

### Production Considerations

⚠️ **This app is designed for local use only.** If you deploy it to a server:

- **Enable authentication**: Add login/auth middleware
- **Use HTTPS**: Never send API keys over HTTP
- **Restrict CORS**: Update `cors()` configuration in `server/src/index.ts`
- **Rate limiting**: Add rate limiting middleware to prevent abuse
- **Input validation**: All user inputs should be sanitized
- **File upload limits**: Configure `multer` size limits appropriately

### Example: Adding Basic Auth

```typescript
// server/src/index.ts
import basicAuth from 'express-basic-auth';

app.use(basicAuth({
  users: { 'admin': process.env.ADMIN_PASSWORD || 'changeme' },
  challenge: true,
}));
```

## Security Checklist

Before deploying or sharing:

- [ ] No API keys in code or config files
- [ ] `.env` files are gitignored
- [ ] Dependencies are up to date (`npm audit`)
- [ ] CORS is configured appropriately
- [ ] File upload size limits are set
- [ ] Authentication is enabled (if deployed publicly)
- [ ] HTTPS is configured (if deployed publicly)

## License

This security policy is part of the DynamicMetrics project and follows the same license as the main codebase.

---

**Last Updated:** 2026-02-07
