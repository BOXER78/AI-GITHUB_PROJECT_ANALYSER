import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';
import { z } from 'zod';

const authService = new AuthService();

const authSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6),
});

export class AuthController {
    async signup(req: Request, res: Response) {
        try {
            const { email, password } = authSchema.parse(req.body);

            const existingUser = await authService.findUserByEmail(email);
            if (existingUser) {
                return res.status(400).json({ error: 'User already exists' });
            }

            const hash = await authService.hashPassword(password);
            const user = await authService.createUser(email, hash);
            const token = await authService.generateToken(user.id);

            res.status(201).json({ user: { id: user.id, email: user.email }, token });
        } catch (error: any) {
            if (error instanceof z.ZodError) {
                return res.status(400).json({ error: error.issues });
            }
            res.status(500).json({ error: error.message });
        }
    }

    async login(req: Request, res: Response) {
        try {
            const { email, password } = authSchema.parse(req.body);

            const user = await authService.findUserByEmail(email);
            if (!user) {
                return res.status(401).json({ error: 'Invalid credentials' });
            }

            const isValid = await authService.comparePasswords(password, user.password);
            if (!isValid) {
                return res.status(401).json({ error: 'Invalid credentials' });
            }

            const token = await authService.generateToken(user.id);
            res.json({ user: { id: user.id, email: user.email }, token });
        } catch (error: any) {
            if (error instanceof z.ZodError) {
                return res.status(400).json({ error: error.issues });
            }
            res.status(500).json({ error: error.message });
        }
    }
}
