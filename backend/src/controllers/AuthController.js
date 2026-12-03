import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { User } from '../models/User.js';
import { Student } from '../models/Student.js';

// PC-SP-08 │ UC-SP-01 │ SD-SP-04 │ AUTH-FR-01
export class AuthController {
  constructor(p) {
    this.pool = p;
    this.user = new User(p);
    this.student = new Student(p);
  }

  async login(email, password) {
    const user = await this.user.findByEmail(email);
    if (!user) return { errorType: 'INVALID_CREDENTIALS' };
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return { errorType: 'INVALID_CREDENTIALS' };
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      config.jwtSecret,
      { expiresIn: config.jwtExpiresIn }
    );
    return {
      status: 'success',
      token,
      user: { id: user.id, email: user.email, role: user.role },
    };
  }

  // PC-SP-09 │ UC-SP-01 │ AUTH-FR-02
  async activate(email, password) {
    const existing = await this.user.findByEmail(email);
    if (existing) return { errorType: 'ACCOUNT_EXISTS' };
    const student = await this.student.findByEmail(email);
    if (!student) return { errorType: 'STUDENT_NOT_FOUND' };
    const passwordHash = await bcrypt.hash(password, 10);
    const created = await this.user.create({
      email,
      passwordHash,
      role: 'student',
      fullName: student.fullName,
    });
    const token = jwt.sign(
      { id: created.id, email, role: 'student' },
      config.jwtSecret,
      { expiresIn: config.jwtExpiresIn }
    );
    return {
      status: 'success',
      token,
      user: { id: created.id, email, role: 'student' },
    };
  }

  // PC-SP-10 │ UC-SP-01 │ AUTH-FR-01
  async me(userId) {
    const user = await this.user.findById(userId);
    if (!user) return { errorType: 'INVALID_CREDENTIALS' };
    return {
      status: 'success',
      user: { id: user.id, email: user.email, role: user.role },
    };
  }
}
