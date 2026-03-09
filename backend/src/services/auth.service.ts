import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import prisma from './db.service';

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret';

export class AuthService {
    async generateToken(userId: string): Promise<string> {
        return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '7d' });
    }

    async hashPassword(password: string): Promise<string> {
        return bcrypt.hash(password, 10);
    }

    async comparePasswords(password: string, hashed: string): Promise<boolean> {
        return bcrypt.compare(password, hashed);
    }

    async findUserByEmail(email: string) {
        return prisma.user.findUnique({ where: { email } });
    }

    async createUser(email: string, passwordHash: string) {
        return prisma.user.create({
            data: {
                email,
                password: passwordHash,
            },
        });
    }
}
