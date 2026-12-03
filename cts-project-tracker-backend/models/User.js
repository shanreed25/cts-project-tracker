import { Schema, model } from 'mongoose';
import bcrypt from 'bcrypt';
import validator from 'validator';


//so the schema, the script, and the route all use the same list
export const ROLES = ['admin', 'instructor', 'student'];

const userSchema = new Schema(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      validate: {
        validator: (value) => validator.isEmail(value),
        message: 'Must use a valid email address',
      },
    },
    password: {
      type: String,
      required: true,
      minlength: [8, 'Password must be at least 8 characters long'],
      maxlength: [72, 'Password must be 72 characters or fewer'],
      select: false,
    },
    role: {
      type: String,
      enum: {
        values: ROLES,
        message: '{VALUE} is not a valid role',//Mongoose replaces {VALUE} with the value that was rejected.
      },
      default: 'student',
      lowercase: true,
      trim: true,
    },
  },
);

userSchema.set('toJSON', {
  transform: (doc, ret) => {
    delete ret.password;
    return ret;
  },
});

userSchema.pre('save', async function () {
  if (!this.isModified('password')) {
    return;
  }

  this.password = await bcrypt.hash(this.password, 10);
});

const User = model('User', userSchema);

export default User;