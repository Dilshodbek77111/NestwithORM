
export class RegisterDto {
  email: string;
  password: string;
}


export class LoginDto {
  email: string;
  password: string;
}


export class RefreshDto {
  refreshToken: string;
}


export class ForgotDto {
  email: string;
}


export class VerifyOtpDto {
  email: string;
  otp: string;
  newPassword: string;
}


export class ChangePasswordDto {
  oldPassword: string;
  newPassword: string;
}
