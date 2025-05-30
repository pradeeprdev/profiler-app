import { Document, Schema, model, models } from 'mongoose';

export interface UserR extends Document {
  username: string;
  email: string;
  password: string;
  confirmPassword?: string;
}

const RegisterSchema = new Schema<UserR>({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  confirmPassword: { type: String },
}, {
  timestamps: true,
});

const Register = models.Register || model<UserR>('Register', RegisterSchema);
export default Register;