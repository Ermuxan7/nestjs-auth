import { IsString, MinLength, MaxLength, Matches } from 'class-validator';

export class RegisterDto {
  @IsString()
  @MinLength(3)
  @MaxLength(20)
  @Matches(/^[a-zA-Z0-9_]+$/, {
    message: "username faqat harf, raqam va _ dan iborat bo'lishi kerak",
  })
  username!: string;

  @IsString()
  @MinLength(6)
  @MaxLength(50)
  password!: string;
}
