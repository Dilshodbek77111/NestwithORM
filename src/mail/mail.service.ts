import { Injectable } from '@nestjs/common';
import { createTransport } from 'nodemailer';

@Injectable()
export class MailService {
  private transporter;

  constructor() {
    this.transporter = createTransport({
      service: 'gmail',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  async sendOtp(email: string, otp: string) {
    await this.transporter.sendMail({
      from: `"Auth System" <${process.env.SMTP_USER}>`,
      to: email,
      subject: 'OTP Code',
      html: `<h1>${otp}</h1><p>Bu kod 5 daqiqa amal qiladi</p>`,
    });
  }
}
