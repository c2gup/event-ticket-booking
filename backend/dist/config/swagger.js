import path from "node:path";
import { fileURLToPath } from "node:url";
import swaggerJsdoc from "swagger-jsdoc";
const currentFilename = fileURLToPath(import.meta.url);
const currentDirname = path.dirname(currentFilename);
const fileExtension = path.extname(currentFilename);
const rootDir = path.resolve(currentDirname, "..");
const PORT = process.env.PORT || 5000;
const options = {
    definition: {
        openapi: "3.0.3",
        info: {
            title: "Event Ticket Booking API",
            version: "1.0.0",
            description: "REST API documentation for the Event Ticket Booking backend.",
        },
        servers: [
            {
                url: `http://localhost:${PORT}`,
                description: "Local development server",
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT",
                    description: "Provide a valid JWT token.",
                },
            },
        },
    },
    apis: [path.join(rootDir, "docs", "**", `*${fileExtension}`)],
};
const swaggerSpec = swaggerJsdoc(options);
export const swaggerUiOptions = {
    swaggerOptions: {
        persistAuthorization: true,
        responseInterceptor: (res) => {
            try {
                const url = typeof res?.url === "string" ? res.url : "";
                const isAuthEndpoint = /\/api\/auth\/(login|register)(\?.*)?$/.test(url);
                const isSuccess = res?.ok === true ||
                    (typeof res?.status === "number" && res.status >= 200 && res.status < 300);
                if (isAuthEndpoint && isSuccess) {
                    let body = res?.body;
                    if (!body && typeof res?.text === "string") {
                        body = JSON.parse(res.text);
                    }
                    const token = body?.data?.token;
                    const ui = globalThis.ui;
                    if (typeof token === "string" && token.length > 0 && ui?.preauthorizeApiKey) {
                        ui.preauthorizeApiKey("bearerAuth", token);
                    }
                }
            }
            catch {
                // Keep Swagger UI response flow intact if body parsing fails
            }
            return res;
        },
    },
};
export default swaggerSpec;
//# sourceMappingURL=swagger.js.map