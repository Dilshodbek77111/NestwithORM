import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { v4 as uuid } from 'uuid';
import { User } from 'src/user/entities/user.entity';
import { MailService } from '../mail/mail.service';

@Injectable()
export class AuthService {
    constructor(
        @InjectRepository(User) private repo: Repository<User>,
        private jwt: JwtService,
        private mail: MailService,
    ) { }

    async register(email: string, password: string) {
        const hash = await bcrypt.hash(password, 10);
        return this.repo.save({ email, password: hash });
    }

    async login(email: string, password: string) {
        const user = await this.repo.findOne({ where: { email } });
        if (!user || !(await bcrypt.compare(password, user.password)))
            throw new UnauthorizedException();

        const accessToken = this.jwt.sign({ id: user.id });
        const refreshToken = uuid();

        user.refreshToken = refreshToken;
        await this.repo.save(user);

        return { accessToken, refreshToken };
    }

    async refresh(token: string) {
        const user = await this.repo.findOne({ where: { refreshToken: token } });
        if (!user) throw new UnauthorizedException();

        return this.login(user.email, user.password);
    }

    async sendOtp(email: string) {
        const user = await this.repo.findOne({ where: { email } });
        if (!user) throw new BadRequestException();

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        user.otp = otp;
        user.otpExpiresAt = new Date(Date.now() + 5 * 60000);
        await this.repo.save(user);

        await this.mail.sendOtp(email, otp);
        return { message: 'OTP yuborildi' };
    }

    async verifyOtp(email: string, otp: string, newPassword: string) {
        const user = await this.repo.findOne({ where: { email } });
        if (
            !user ||user.otp !== otp || !user.otpExpiresAt ||user.otpExpiresAt < new Date()
        ) {
            throw new BadRequestException("OTP notog'ri yoki eskirgan");
        }


        user.password = await bcrypt.hash(newPassword, 10);
        user.otp = null;
        user.otpExpiresAt = null;
        await this.repo.save(user);
        return { message: 'Parol yangilandi' };
    }

    async changePassword(id: number, oldPass: string, newPass: string) {
        const user = await this.repo.findOne({ where: { id } });
        if (!user || !(await bcrypt.compare(oldPass, user.password)))
            throw new BadRequestException();

        user.password = await bcrypt.hash(newPass, 10);
        await this.repo.save(user);
        return { message: 'Parol uzgartirildi' };
    }
}
