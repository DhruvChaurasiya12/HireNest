require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { createProxyMiddleware } = require("http-proxy-middleware");

const services = require("./config/services");

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  }),
);

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "HireNest API Gateway is running",
  });
});

services.forEach(({ prefix, target }) => {
  if (!target) {
    throw new Error(`Target URL missing for ${prefix}`);
  }

  app.use(
    createProxyMiddleware({
      target,
      changeOrigin: true,

      pathFilter: (path) => path === prefix || path.startsWith(`${prefix}/`),

      proxyTimeout: 30000,
      timeout: 30000,

      on: {
        proxyReq: (proxyReq, req) => {
          console.log(
            `[Gateway] ${req.method} ${req.originalUrl} -> ${target}${req.url}`,
          );
        },

        proxyRes: (proxyRes, req) => {
          console.log(
            `[Gateway Response] ${req.method} ${req.originalUrl} -> ${proxyRes.statusCode}`,
          );
        },

        error: (error, req, res) => {
          console.error(`Proxy error for ${prefix}:`, error.message);

          if (!res.headersSent) {
            res.status(502).json({
              success: false,
              message: "Service temporarily unavailable",
            });
          }
        },
      },
    }),
  );
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`HireNest API Gateway running on port ${PORT}`);
});
