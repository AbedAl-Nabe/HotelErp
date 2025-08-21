function adminMiddleware(req, res, next) {
  // If user is missing, authMiddleware was not applied or token was invalid
  if (!req.user) {
    return res.status(401).json({ error: "Unauthorized. Please login first." });
  }

  // If user exists but is not admin
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Access denied. Admin role required." });
  }

  // User is authenticated and an admin
  next();
}

module.exports = adminMiddleware;
