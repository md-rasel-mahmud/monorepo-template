import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
  IsDateString,
  IsEnum,
  IsIn,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
  ValidateIf,
} from "class-validator";
import { Status } from "../../../constant";
import { SubscriptionStatus } from "../../../constant/enums/status.enum";

export class UpdateMerchantStatusDto {
  @ApiProperty({ enum: Status })
  @IsEnum(Status)
  @IsNotEmpty()
  status: Status;
}

export class AssignMerchantSubscriptionDto {
  @ApiPropertyOptional({
    description: "Subscription plan ObjectId (or null to clear)",
  })
  @IsOptional()
  @ValidateIf((_, value) => value !== null && value !== "")
  @IsMongoId()
  subscriptionPackage?: string | null;

  @ApiProperty({ enum: SubscriptionStatus })
  @IsEnum(SubscriptionStatus)
  @IsNotEmpty()
  subscriptionStatus: SubscriptionStatus;

  @ApiPropertyOptional({
    enum: ["demo", "monthly", "half_yearly", "yearly", "custom"],
  })
  @IsOptional()
  @IsIn(["demo", "monthly", "half_yearly", "yearly", "custom"])
  billingCycle?: "demo" | "monthly" | "half_yearly" | "yearly" | "custom";

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  subscriptionStartDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  subscriptionEndDate?: string;
}

export class ResetMerchantPasswordDto {
  @ApiProperty({ minLength: 6 })
  @IsString()
  @IsNotEmpty()
  @MinLength(6, { message: "Password must be at least 6 characters long" })
  password: string;
}
