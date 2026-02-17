import jwt from "jsonwebtoken";


const protect = (req, res, next) => {
  console.log("Authorization header:", req.headers.authorization);

  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Not authorized" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log("Decoded token:", decoded);
    req.user = { userId: decoded.userId };
    next();
  } catch (err) {
    console.log("JWT Error:", err.message);
    res.status(401).json({ message: "Invalid token" });
  }
};
export default protect;
