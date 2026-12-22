import bcrypt from 'bcrypt';
import { config } from '../config/env.js';

export const hashPassword = (plain) => bcrypt.hash(plain, config.BCRYPT_ROUNDS);
export const verifyPassword = (plain, hash) => bcrypt.compare(plain, hash);
