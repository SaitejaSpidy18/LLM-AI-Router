FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --only=production
COPY src ./src
COPY logs ./logs
ENV NODE_ENV=production
EXPOSE 3000
CMD [\"node\", \"src/index.js\"]
