# ==========================================
# 1. 编译前端静态资源 Stage
# ==========================================
FROM node:18-alpine AS frontend-builder
WORKDIR /app/frontend
ENV NODE_ENV=development
RUN npm config set registry https://registry.npmjs.org/
COPY frontend/package*.json ./
COPY frontend/ ./
RUN echo "Build v3 - Multi-user cloud sync & lock persistence" && \
    npm install && \
    npm install --save-dev vite@5.2.11 @vitejs/plugin-react@4.3.0 autoprefixer@10.4.19 postcss@8.4.38 tailwindcss@3.4.3 && \
    npm run build

# ==========================================
# 2. 生产运行环境 Stage
# ==========================================
FROM node:18-alpine
WORKDIR /app
RUN npm config set registry https://registry.npmjs.org/

COPY package*.json ./
RUN npm install --only=production

COPY server/package*.json ./server/
RUN npm install --prefix server --only=production

COPY server/ ./server/
COPY --from=frontend-builder /app/frontend/dist ./frontend/dist

VOLUME [ "/data" ]
ENV PORT=3003
ENV DATA_DIR=/data
EXPOSE 3003

CMD ["node", "server/index.js"]
