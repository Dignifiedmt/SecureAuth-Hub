import fs from 'fs';
import path from 'path';
import mongoose, { Schema, Document, Model } from 'mongoose';

// User Interface
export interface IUser {
  _id: string;
  fullName: string;
  email: string;
  password?: string; // Hashed password
  createdAt: string;
  updatedAt: string;
}

export interface IUserDocument extends Document {
  fullName: string;
  email: string;
  password?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Mongoose Schema
const UserSchema: Schema = new Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    password: { type: String, required: true },
  },
  {
    timestamps: true,
  }
);

let UserModel: Model<IUserDocument> | null = null;
try {
  UserModel = mongoose.models.User || mongoose.model<IUserDocument>('User', UserSchema);
} catch (e) {
  // Ignore schema re-registration errors during hot reload
}

// Local Fallback Storage File Path
const LOCAL_DB_FILE = path.join(process.cwd(), '.secureauth_db.json');

// Database Status Tracking
let dbStatus = {
  mode: 'embedded' as 'mongodb' | 'embedded',
  connected: false,
  uriConfigured: false,
  errorMessage: '',
};

// Initialize DB Connection
export async function initializeDatabase(): Promise<void> {
  const uri = process.env.MONGODB_URI?.trim();
  dbStatus.uriConfigured = Boolean(uri);

  if (uri) {
    try {
      console.log('Connecting to MongoDB Atlas...');
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 5000,
      });
      dbStatus.mode = 'mongodb';
      dbStatus.connected = true;
      dbStatus.errorMessage = '';
      console.log('Connected to MongoDB Atlas successfully.');
      return;
    } catch (err: any) {
      console.warn('MongoDB connection failed, falling back to embedded database:', err.message);
      dbStatus.mode = 'embedded';
      dbStatus.connected = true;
      dbStatus.errorMessage = err.message || 'Connection failed';
    }
  } else {
    dbStatus.mode = 'embedded';
    dbStatus.connected = true;
    dbStatus.errorMessage = '';
    console.log('No MONGODB_URI found. Using persistent embedded database (.secureauth_db.json).');
  }

  // Ensure local db file exists
  ensureLocalDb();
}

function ensureLocalDb(): void {
  if (!fs.existsSync(LOCAL_DB_FILE)) {
    const initialData = {
      users: [],
    };
    fs.writeFileSync(LOCAL_DB_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
  }
}

function getLocalUsers(): IUser[] {
  ensureLocalDb();
  try {
    const content = fs.readFileSync(LOCAL_DB_FILE, 'utf-8');
    const parsed = JSON.parse(content);
    return parsed.users || [];
  } catch (e) {
    return [];
  }
}

function saveLocalUsers(users: IUser[]): void {
  ensureLocalDb();
  fs.writeFileSync(
    LOCAL_DB_FILE,
    JSON.stringify({ users, lastUpdated: new Date().toISOString() }, null, 2),
    'utf-8'
  );
}

// Database Helpers
export async function findUserByEmail(email: string): Promise<IUser | null> {
  const normalizedEmail = email.toLowerCase().trim();

  if (dbStatus.mode === 'mongodb' && UserModel && mongoose.connection.readyState === 1) {
    const doc = await UserModel.findOne({ email: normalizedEmail }).exec();
    if (!doc) return null;
    return {
      _id: doc._id.toString(),
      fullName: doc.fullName,
      email: doc.email,
      password: doc.password,
      createdAt: doc.createdAt.toISOString(),
      updatedAt: doc.updatedAt.toISOString(),
    };
  }

  // Fallback to embedded DB
  const users = getLocalUsers();
  const user = users.find((u) => u.email.toLowerCase() === normalizedEmail);
  return user || null;
}

export async function findUserById(id: string): Promise<IUser | null> {
  if (dbStatus.mode === 'mongodb' && UserModel && mongoose.connection.readyState === 1) {
    try {
      const doc = await UserModel.findById(id).exec();
      if (!doc) return null;
      return {
        _id: doc._id.toString(),
        fullName: doc.fullName,
        email: doc.email,
        password: doc.password,
        createdAt: doc.createdAt.toISOString(),
        updatedAt: doc.updatedAt.toISOString(),
      };
    } catch (e) {
      return null;
    }
  }

  // Fallback to embedded DB
  const users = getLocalUsers();
  const user = users.find((u) => u._id === id);
  return user || null;
}

export async function createUser(data: {
  fullName: string;
  email: string;
  passwordHash: string;
}): Promise<IUser> {
  const normalizedEmail = data.email.toLowerCase().trim();

  if (dbStatus.mode === 'mongodb' && UserModel && mongoose.connection.readyState === 1) {
    const doc = await UserModel.create({
      fullName: data.fullName.trim(),
      email: normalizedEmail,
      password: data.passwordHash,
    });
    return {
      _id: doc._id.toString(),
      fullName: doc.fullName,
      email: doc.email,
      password: doc.password,
      createdAt: doc.createdAt.toISOString(),
      updatedAt: doc.updatedAt.toISOString(),
    };
  }

  // Fallback to embedded DB
  const users = getLocalUsers();
  const now = new Date().toISOString();
  const id = 'user_' + Math.random().toString(36).substring(2, 11) + '_' + Date.now();
  const newUser: IUser = {
    _id: id,
    fullName: data.fullName.trim(),
    email: normalizedEmail,
    password: data.passwordHash,
    createdAt: now,
    updatedAt: now,
  };
  users.push(newUser);
  saveLocalUsers(users);
  return newUser;
}

export async function getDatabaseStatus(): Promise<{
  mode: string;
  connected: boolean;
  uriConfigured: boolean;
  userCount: number;
  errorMessage?: string;
}> {
  let count = 0;
  if (dbStatus.mode === 'mongodb' && UserModel && mongoose.connection.readyState === 1) {
    try {
      count = await UserModel.countDocuments().exec();
    } catch (e) {
      count = 0;
    }
  } else {
    count = getLocalUsers().length;
  }

  return {
    mode: dbStatus.mode,
    connected: dbStatus.connected,
    uriConfigured: dbStatus.uriConfigured,
    userCount: count,
    errorMessage: dbStatus.errorMessage,
  };
}

export async function testAndConnectMongo(uri: string): Promise<{
  success: boolean;
  message: string;
}> {
  try {
    await mongoose.disconnect();
    await mongoose.connect(uri.trim(), {
      serverSelectionTimeoutMS: 5000,
    });
    dbStatus.mode = 'mongodb';
    dbStatus.connected = true;
    dbStatus.uriConfigured = true;
    dbStatus.errorMessage = '';
    return { success: true, message: 'Successfully connected to MongoDB Atlas!' };
  } catch (err: any) {
    dbStatus.mode = 'embedded';
    dbStatus.connected = true;
    dbStatus.errorMessage = err.message || 'Failed to connect';
    return {
      success: false,
      message: err.message || 'Failed to connect to MongoDB Atlas URI. Reverting to embedded DB.',
    };
  }
}

export async function getAllUsersSafe(): Promise<
  Array<{ _id: string; fullName: string; email: string; createdAt: string }>
> {
  if (dbStatus.mode === 'mongodb' && UserModel && mongoose.connection.readyState === 1) {
    const docs = await UserModel.find({}, { password: 0 }).sort({ createdAt: -1 }).limit(25).exec();
    return docs.map((d) => ({
      _id: d._id.toString(),
      fullName: d.fullName,
      email: d.email,
      createdAt: d.createdAt.toISOString(),
    }));
  }

  return getLocalUsers().map((u) => ({
    _id: u._id,
    fullName: u.fullName,
    email: u.email,
    createdAt: u.createdAt,
  }));
}
