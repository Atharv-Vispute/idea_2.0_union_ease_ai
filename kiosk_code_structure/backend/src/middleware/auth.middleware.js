import jwt from 'jsonwebtoken'
import dotenv from 'dotenv'

dotenv.config()

// Customer auth
export const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization']
  const token = authHeader && authHeader.split(' ')[1]

  if (!token) {
    return res.status(401).json({ message: 'Access denied. No token provided.' })
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.customer = decoded
    next()
  } catch (err) {
    return res.status(403).json({ message: 'Invalid or expired token.' })
  }
}

// Admin auth
export const verifyAdmin = (req, res, next) => {
  try {
    // 1. Check if the header exists
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      console.log("❌ ADMIN ACCESS DENIED: No Authorization header provided by frontend.");
      return res.status(401).json({ message: 'No token provided' });
    }

    // 2. Extract the token
    const token = authHeader.split(' ')[1];
    
    // 3. Verify the token against your secret
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // 4. Check the role
    if (decoded.role !== 'admin') {
      console.log(`❌ ADMIN ACCESS DENIED: Token is valid, but role is '${decoded.role}', not 'admin'.`);
      return res.status(403).json({ message: 'Requires admin role' });
    }

    // 5. Success! Pass to the controller
    console.log("✅ ADMIN ACCESS GRANTED: Verified user ->", decoded.username);
    req.admin = decoded;
    next();
    
  } catch (err) {
    console.log("❌ ADMIN ACCESS DENIED: JWT Verification Failed ->", err.message);
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

export default verifyToken