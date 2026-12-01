import {
  IsEmail,
  IsEnum,
  IsMobilePhone,
  IsNotEmpty,
  IsOptional,
  IsString,
} from "class-validator";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Gender, RolesEnum } from "../../../constant";

export class AuthDto {
  @ApiProperty({
    example: "01712345678",
    description: "Phone number used for login",
  })
  @IsMobilePhone()
  @IsNotEmpty({ message: "Phone number is required and must be valid" })
  phone: string;

  @ApiProperty({
    example: "password123",
    description: "Password for authentication",
  })
  @IsString({ message: "Invalid password" })
  @IsNotEmpty({ message: "Password is required" })
  password: string;
}

export class RegisterDto {
  @ApiProperty({
    example: "John Doe",
    description: "Full name of the user",
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    example: "01712345678",
    description: "Phone number of the user",
  })
  @IsMobilePhone()
  @IsNotEmpty({ message: "Phone number is required and must be valid" })
  phone: string;

  @ApiPropertyOptional({
    example: "example@gmail.com",
    description: "Email address of the user",
  })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiProperty({
    example: "securePassword123",
    description: "Password for the user account",
  })
  @IsString({ message: "Invalid password" })
  @IsNotEmpty({ message: "Password is required" })
  password: string;

  @ApiPropertyOptional({
    enum: Gender,
    description: "Gender of the user",
  })
  @IsEnum(Gender)
  @IsOptional()
  gender?: Gender;

  @ApiPropertyOptional({
    example: "Rajshahi, Bangladesh",
    description: "Address of the user",
  })
  @IsString()
  @IsOptional()
  address?: string;

  @ApiPropertyOptional({
    enum: RolesEnum,
    description: "Role of the user",
  })
  @IsEnum(RolesEnum)
  @IsOptional()
  role?: RolesEnum;
}
