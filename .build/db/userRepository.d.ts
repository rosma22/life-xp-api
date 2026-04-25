import { User } from '../shared/types';
export declare function findUserByEmail(email: string): Promise<User | null>;
export declare function findUserById(id: string): Promise<User | null>;
export declare function createUser(user: Omit<User, 'createdAt'>): Promise<User>;
export declare function updateUsername(id: string, username: string): Promise<void>;
export declare function updateDescription(id: string, description: string): Promise<void>;
export declare function updatePassword(id: string, passwordHash: string): Promise<void>;
//# sourceMappingURL=userRepository.d.ts.map