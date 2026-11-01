import { client } from "../generated/prisma/client";
import { prisma } from "../lib/prisma";

export class ResetUserRepository {
    findByEmail(email: string): Promise<Omit<client, 'password'> | null> {
        return prisma.client.findUnique({where : { email }})
    }

    updatePassword(email: string, newPass: string): Promise<Omit<client, 'password'>> {
        return prisma.client.update({ where : {email},  data: { password: newPass }})
    }
}
