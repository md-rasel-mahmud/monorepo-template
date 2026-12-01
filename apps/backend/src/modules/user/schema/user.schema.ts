import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document } from "mongoose";
import * as bcrypt from "bcrypt";
import { Gender, RolesEnum, Status } from "../../../constant";

@Schema({ versionKey: false, timestamps: true })
export class User extends Document {
  @Prop({ type: String, required: false, trim: true })
  name?: string;

  @Prop({ type: String, required: true, unique: true, trim: true })
  phone: string;

  @Prop({ type: String, required: true })
  password: string;

  @Prop({ type: String, required: false, sparse: true, trim: true })
  email?: string;

  @Prop({
    type: String,
    enum: Object.values(RolesEnum),
    default: RolesEnum.USER,
  })
  role: RolesEnum;

  @Prop({
    type: String,
    enum: Object.values(Gender),
    required: false,
  })
  gender?: Gender;

  @Prop({ type: String, required: false, trim: true })
  address?: string;

  @Prop({ type: String, required: false })
  avatar?: string;

  @Prop({
    type: String,
    enum: Object.values(Status),
    default: Status.ACTIVE,
  })
  status: Status;

  @Prop({ type: Boolean, default: true })
  isActive: boolean;
}

const UserSchema = SchemaFactory.createForClass(User);
UserSchema.index({ role: 1 });

UserSchema.pre<User>("save", async function (next) {
  if (!this.isModified("password")) {
    return next();
  }
  const saltRounds = 10;
  this.password = await bcrypt.hash(this.password, saltRounds);
  next();
});

export { UserSchema };
