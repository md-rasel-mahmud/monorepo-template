import { OmitType, PartialType } from "@nestjs/swagger";
import { IsEnum, IsNotEmpty, IsString, MinLength } from "class-validator";
import { Status } from "../../../constant";
import { CreateUserDto } from "./create-user.dto";

export class UpdateUserDto extends PartialType(
  OmitType(CreateUserDto, ["role"] as const),
) {}

export class UpdateProfileDto extends PartialType(
  OmitType(CreateUserDto, ["role", "status", "phone", "password"] as const),
) {}

export class ChangePasswordDto {
  @IsString()
  @IsNotEmpty()
  currentPassword: string;

  @IsString()
  @MinLength(6)
  @IsNotEmpty()
  newPassword: string;
}

export class UpdateUserStatusDto {
  @IsEnum(Status)
  @IsNotEmpty()
  status: Status;
}
