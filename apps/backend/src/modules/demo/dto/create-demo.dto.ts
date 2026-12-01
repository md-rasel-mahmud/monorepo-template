import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsEnum, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { ActiveInactiveStatus } from "../../../constant/enums/status.enum";

export class CreateDemoDto {
  @ApiProperty({
    example: "Sample Item",
    description: "Title of the demo item",
  })
  @IsString()
  @IsNotEmpty({ message: "Title is required" })
  title: string;

  @ApiPropertyOptional({
    example: "Starter template demo item description",
    description: "Optional description for the demo item",
  })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({
    enum: ActiveInactiveStatus,
    default: ActiveInactiveStatus.ACTIVE,
  })
  @IsEnum(ActiveInactiveStatus)
  @IsOptional()
  status?: ActiveInactiveStatus;
}
