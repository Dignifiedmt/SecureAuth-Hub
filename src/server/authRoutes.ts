import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import {
  findUserByEmail,
  findUserById,
  createUser,
  getDatabaseStatus,
  testAndConnectMongo,
  getAllUsersSafe,
} from './db';
import {
  generateToken,
  requireAuth,
  AuthenticatedRequest,
  inspectToken,
} from './jwt';

const router = Router();

// Validation Helper
function validateEmail(email: string): boolean {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

// 1. POST /api/auth/register
router.post('/register', async (req: Request, res: Response): Promise<void> => {
  try {
    const { fullName, email, password } = req.body;

    // Validate request inputs
    if (!fullName || typeof fullName !== 'string' || fullName.trim().length < 2) {
      res.status(400).json({
        success: false,
        error: 'Full Name is required and must be at least 2 characters long.',
      });
      return;
    }

    if (!email || typeof email !== 'string' || !validateEmail(email)) {
      res.status(400).json({
        success: false,
        error: 'A valid Email Address is required.',
      });
      return;
    }

    if (!password || typeof password !== 'string' || password.length < 6) {
      res.status(400).json({
        success: false,
        error: 'Password is required and must be at least 6 characters long.',
      });
      return;
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Check for duplicate email
    const existingUser = await findUserByEmail(normalizedEmail);
    if (existingUser) {
      res.status(409).json({
        success: false,
        error: 'An account with this email address already exists.',
        code: 'EMAIL_ALREADY_EXISTS',
      });
      return;
    }

    // Hash password with bcrypt (10 rounds)
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // Create user in database
    const newUser = await createUser({
      fullName: fullName.trim(),
      email: normalizedEmail,
      passwordHash,
    });

    // Generate JWT Access Token
    const token = generateToken({
      userId: newUser._id,
      email: newUser.email,
      fullName: newUser.fullName,
    });

    // Never expose password in response
    res.status(201).json({
      success: true,
      message: 'User registered successfully!',
      token,
      user: {
        _id: newUser._id,
        fullName: newUser.fullName,
        email: newUser.email,
        createdAt: newUser.createdAt,
        updatedAt: newUser.updatedAt,
      },
    });
  } catch (error: any) {
    console.error('Error in /api/auth/register:', error);
    res.status(500).json({
      success: false,
      error: 'An internal server error occurred during registration.',
      details: error.message,
    });
  }
});

// 2. POST /api/auth/login
router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({
        success: false,
        error: 'Both email and password are required.',
      });
      return;
    }

    const normalizedEmail = email.toString().toLowerCase().trim();

    // Look up user
    const user = await findUserByEmail(normalizedEmail);
    if (!user || !user.password) {
      res.status(401).json({
        success: false,
        error: 'Invalid email address or password.',
        code: 'INVALID_CREDENTIALS',
      });
      return;
    }

    // Verify password with bcrypt
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      res.status(401).json({
        success: false,
        error: 'Invalid email address or password.',
        code: 'INVALID_CREDENTIALS',
      });
      return;
    }

    // Generate JWT access token
    const token = generateToken({
      userId: user._id,
      email: user.email,
      fullName: user.fullName,
    });

    // Return response without password
    res.status(200).json({
      success: true,
      message: 'Login successful!',
      token,
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  } catch (error: any) {
    console.error('Error in /api/auth/login:', error);
    res.status(500).json({
      success: false,
      error: 'An internal server error occurred during login.',
      details: error.message,
    });
  }
});

// 3. GET /api/auth/profile (Protected Route)
router.get(
  '/profile',
  requireAuth,
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const userPayload = req.user;
      if (!userPayload || !userPayload.userId) {
        res.status(401).json({
          success: false,
          error: 'Unauthorized access to profile.',
        });
        return;
      }

      const userDoc = await findUserById(userPayload.userId);
      if (!userDoc) {
        res.status(404).json({
          success: false,
          error: 'User profile not found.',
        });
        return;
      }

      res.status(200).json({
        success: true,
        user: {
          _id: userDoc._id,
          fullName: userDoc.fullName,
          email: userDoc.email,
          createdAt: userDoc.createdAt,
          updatedAt: userDoc.updatedAt,
        },
      });
    } catch (error: any) {
      console.error('Error in /api/auth/profile:', error);
      res.status(500).json({
        success: false,
        error: 'An internal server error occurred while fetching user profile.',
        details: error.message,
      });
    }
  }
);

// 4. GET /api/auth/status (Database & System Status)
router.get('/status', async (_req: Request, res: Response): Promise<void> => {
  try {
    const dbStatus = await getDatabaseStatus();
    res.status(200).json({
      success: true,
      database: dbStatus,
      jwtConfigured: Boolean(process.env.JWT_SECRET),
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve server status',
    });
  }
});

// 5. POST /api/auth/db-test (Connect to custom MongoDB URI)
router.post('/db-test', async (req: Request, res: Response): Promise<void> => {
  try {
    const { uri } = req.body;
    if (!uri || typeof uri !== 'string') {
      res.status(400).json({
        success: false,
        error: 'Please provide a valid MongoDB Atlas connection URI.',
      });
      return;
    }

    const result = await testAndConnectMongo(uri);
    const updatedStatus = await getDatabaseStatus();
    res.status(result.success ? 200 : 400).json({
      success: result.success,
      message: result.message,
      database: updatedStatus,
    });
  } catch (err: any) {
    res.status(500).json({
      success: false,
      error: err.message || 'Connection test failed',
    });
  }
});

// 6. POST /api/auth/token/inspect (Inspect any JWT for the API Lab)
router.post('/token/inspect', (req: Request, res: Response): void => {
  const { token } = req.body;
  if (!token || typeof token !== 'string') {
    res.status(400).json({
      success: false,
      error: 'Token string is required for inspection.',
    });
    return;
  }

  const inspection = inspectToken(token);
  res.status(200).json({
    success: true,
    inspection,
  });
});

// 7. GET /api/auth/demo-users (List users without passwords for easy test account discovery)
router.get('/demo-users', async (_req: Request, res: Response): Promise<void> => {
  try {
    const users = await getAllUsersSafe();
    res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: 'Could not fetch demo users',
    });
  }
});

// 8. POST /api/auth/demo-seed (Seed default demo user for immediate login testing)
router.post('/demo-seed', async (_req: Request, res: Response): Promise<void> => {
  try {
    const demoEmail = 'alex.riviera@secureauth.com';
    const existing = await findUserByEmail(demoEmail);

    let user;
    if (!existing) {
      const passwordHash = await bcrypt.hash('SecurePass2026!', 10);
      user = await createUser({
        fullName: 'Alex Riviera',
        email: demoEmail,
        passwordHash,
      });
    } else {
      user = existing;
    }

    // Generate a fresh JWT for this demo account
    const token = generateToken({
      userId: user._id,
      email: user.email,
      fullName: user.fullName,
    });

    res.status(200).json({
      success: true,
      message: 'Demo account ready!',
      credentials: {
        email: demoEmail,
        password: 'SecurePass2026!',
      },
      token,
      user: {
        _id: user._id,
        fullName: user.fullName,
        email: user.email,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  } catch (error: any) {
    res.status(500).json({
      success: false,
      error: 'Could not seed demo account',
    });
  }
});

export default router;
