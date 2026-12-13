import { describe, it, expect, jest } from "@jest/globals";
import vm from "node:vm";
import request from "supertest";
import app from "../../src/app.js";

describe("Swagger UI Automatic JWT Authorization", () => {
  it("should configure persistAuthorization and auto-authorize bearerAuth on login/register responses only", async () => {
    const htmlRes = await request(app).get("/api-docs/");
    expect(htmlRes.status).toBe(200);

    const initRes = await request(app).get("/api-docs/swagger-ui-init.js");
    expect(initRes.status).toBe(200);

    let capturedSwaggerOptions: Record<string, any> | undefined;
    const preauthorizeApiKey = jest.fn();

    const fakeWindow: Record<string, any> = {
      location: { search: "", origin: "http://localhost:5000" },
    };
    fakeWindow.ui = { preauthorizeApiKey };

    const context = {
      window: fakeWindow,
      globalThis: fakeWindow,
      SwaggerUIBundle: Object.assign(
        (opts: Record<string, any>) => {
          capturedSwaggerOptions = opts;
          return { preauthorizeApiKey };
        },
        {
          presets: { apis: {} },
          plugins: { DownloadUrl: {} },
        }
      ),
      SwaggerUIStandalonePreset: {},
    };

    vm.runInNewContext(initRes.text, context);
    expect(typeof fakeWindow.onload).toBe("function");
    fakeWindow.onload();

    expect(capturedSwaggerOptions).toBeDefined();
    expect(capturedSwaggerOptions?.persistAuthorization).toBe(true);
    expect(typeof capturedSwaggerOptions?.responseInterceptor).toBe("function");

    const interceptor = capturedSwaggerOptions!.responseInterceptor as (res: any) => any;

    interceptor({
      url: "http://localhost:5000/api/auth/login",
      status: 200,
      ok: true,
      body: { success: true, data: { token: "login-jwt-token" } },
    });
    expect(preauthorizeApiKey).toHaveBeenCalledTimes(1);
    expect(preauthorizeApiKey).toHaveBeenLastCalledWith("bearerAuth", "login-jwt-token");

    interceptor({
      url: "http://localhost:5000/api/auth/register",
      status: 201,
      ok: true,
      text: JSON.stringify({ success: true, data: { token: "register-jwt-token" } }),
    });
    expect(preauthorizeApiKey).toHaveBeenCalledTimes(2);
    expect(preauthorizeApiKey).toHaveBeenLastCalledWith(
      "bearerAuth",
      "register-jwt-token"
    );

    interceptor({
      url: "http://localhost:5000/api/auth/login",
      status: 401,
      ok: false,
      body: { success: false, message: "Invalid email or password" },
    });
    expect(preauthorizeApiKey).toHaveBeenCalledTimes(2);

    interceptor({
      url: "http://localhost:5000/api/events",
      status: 200,
      ok: true,
      body: { success: true, data: [] },
    });
    expect(preauthorizeApiKey).toHaveBeenCalledTimes(2);
  });
});
