import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { createProxyMiddleware } from "http-proxy-middleware";

dotenv.config();

const app = express();
const PORT = 3000;

const {
    AUTH_API_URL,
    CORE_API_URL,
    PAYMENT_API_URL
} = process.env;

if (!AUTH_API_URL || !CORE_API_URL || !PAYMENT_API_URL) {
    throw new Error("API URL environment variables are missing");
}

app.use(
    cors({
        origin: "http://localhost:5500",
        credentials: true,
        methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
        allowedHeaders: [
            "Content-Type",
            "Authorization",
            "X-CLIENT-IP"
        ]
    })
);

app.use((req, _res, next) => {
    console.log(`[GATEWAY] ${req.method} ${req.originalUrl}`);
    next();
});


const createProxy = (target: string) =>
    createProxyMiddleware({
        target,
        changeOrigin: true,
        ws: true,
        logger: console,
        on: {
            proxyReq: (proxyReq, req) => {
                const clientIp =
                    (req.headers["x-forwarded-for"] as string | undefined)
                        ?.split(",")[0]
                        ?.trim() || req.socket.remoteAddress;

                if (clientIp) {
                    proxyReq.setHeader("X-CLIENT-IP", clientIp);
                }
            }
        }
    });

app.use("/api/auth", createProxy(AUTH_API_URL));

app.use("/api/core", createProxy(CORE_API_URL));


app.use("/api/payment", createProxy(PAYMENT_API_URL));

app.get("/health", (_req, res) => {
    res.json({
        status: "OK",
        message: "Gateway Server Running"
    });
});

app.listen(PORT, () => {
    console.log(`Gateway running on port ${PORT}`);
    console.log("=== Proxy Targets ===");
    console.log(`AUTH    -> ${AUTH_API_URL}`);
    console.log(`CORE    -> ${CORE_API_URL}`);
    console.log(`PAYMENT -> ${PAYMENT_API_URL}`);
});