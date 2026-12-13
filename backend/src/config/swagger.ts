import path from "node:path";
import { fileURLToPath } from "node:url";
import swaggerJsdoc from "swagger-jsdoc";
import type { Options } from "swagger-jsdoc";
import type { SwaggerUiOptions } from "swagger-ui-express";

const currentFilename = fileURLToPath(import.meta.url);
const currentDirname = path.dirname(currentFilename);
const fileExtension = path.extname(currentFilename);
const rootDir = path.resolve(currentDirname, "..");

const PORT = process.env.PORT || 5000;

const options: Options = {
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

export const swaggerUiOptions: SwaggerUiOptions = {
  swaggerOptions: {
    persistAuthorization: true,
    responseInterceptor: (res: {
      url?: string;
      status?: number;
      ok?: boolean;
      body?: { data?: { token?: string } };
      text?: string;
    }) => {
      try {
        const url = typeof res?.url === "string" ? res.url : "";
        const isAuthEndpoint = /\/api\/auth\/(login|register)(\?.*)?$/.test(url);
        const isSuccess =
          res?.ok === true ||
          (typeof res?.status === "number" && res.status >= 200 && res.status < 300);

        if (isAuthEndpoint && isSuccess) {
          let body = res?.body;
          if (!body && typeof res?.text === "string") {
            body = JSON.parse(res.text) as { data?: { token?: string } };
          }
          const token = body?.data?.token;
          const ui = (
            globalThis as {
              ui?: { preauthorizeApiKey?: (key: string, value: string) => void };
            }
          ).ui;
          if (typeof token === "string" && token.length > 0 && ui?.preauthorizeApiKey) {
            ui.preauthorizeApiKey("bearerAuth", token);
          }
        }
      } catch {
        // Keep Swagger UI response flow intact if body parsing fails
      }
      return res;
    },
  },
};

export default swaggerSpec;
