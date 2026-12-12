/**
 * Responds with the service health status.
 */
export const getHealth = (_req, res) => {
    res.status(200).json({
        success: true,
        message: "Server is running",
    });
};
//# sourceMappingURL=health.controller.js.map