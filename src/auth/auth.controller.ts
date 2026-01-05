import { Controller, Post, Body, UseGuards, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth/jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private service: AuthService) {}

  @Post('register') register(@Body() b) {
    return this.service.register(b.email, b.password);
  }

  @Post('login') login(@Body() b) {
    return this.service.login(b.email, b.password);
  }

  @Post('refresh') refresh(@Body() b) {
    return this.service.refresh(b.refreshToken);
  }

  @Post('forgot') forgot(@Body() b) {
    return this.service.sendOtp(b.email);
  }

  @Post('verify-otp') verify(@Body() b) {
    return this.service.verifyOtp(b.email, b.otp, b.newPassword);
  }

  @UseGuards(JwtAuthGuard)
  @Post('change-password') change(@Req() req, @Body() b) {
    return this.service.changePassword(req.user.id, b.oldPassword, b.newPassword);
  }
}
