FROM node:22-alpine

WORKDIR /app

# Force npm to use the public registry. This prevents package-lock files or
# developer machines from accidentally using an unavailable private registry.
RUN npm config set registry https://registry.npmjs.org/

COPY package*.json ./
RUN npm ci --legacy-peer-deps

COPY . .

EXPOSE 5173
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]
