# ============================================================
# Stage 1: deps — نصب وابستگی‌ها (با fallback به npm install)
# ============================================================
FROM node:20-alpine AS deps

RUN apk add --no-cache libc6-compat

WORKDIR /app

# کپی فایل‌های قفل — اگر package-lock.json نیست، از npm install استفاده می‌شود
COPY package.json package-lock.json* ./

# npm ci سریع‌تر و reproducible است؛ اگر lock نبود، npm install
RUN if [ -f package-lock.json ]; then npm ci; else npm install; fi

# ============================================================
# Stage 2: builder — بیلد پروژه
# ============================================================
FROM node:20-alpine AS builder

WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# متغیرهای build-time (NEXT_PUBLIC_* در کد تزریق می‌شوند)
ARG NEXT_PUBLIC_BACKEND_URL
ENV NEXT_PUBLIC_BACKEND_URL=${NEXT_PUBLIC_BACKEND_URL}
ENV NEXT_TELEMETRY_DISABLED=1

# بیلد
RUN npm run build

# ============================================================
# Stage 3: runner — ایمیج نهایی
# ============================================================
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs

# کپی خروجی standalone
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# متغیرهای runtime (Route Handlers از اینها استفاده می‌کنند)
# این‌ها را در docker run -e یا docker-compose environment پاس بده
# BACKEND_URL (پیش‌فرض: http://host.docker.internal:8000)

CMD ["node", "server.js"]