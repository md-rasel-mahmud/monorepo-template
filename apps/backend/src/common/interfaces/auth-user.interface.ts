import { Types } from "mongoose";

export interface IAuthUser {
  _id: Types.ObjectId;
  role?: string;
  name?: string;
  phone?: string;
  email?: string;
  permissions?: string[];
}
