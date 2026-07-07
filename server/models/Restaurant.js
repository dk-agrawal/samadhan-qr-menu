const mongoose = require('mongoose');

const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;

const weekdayHoursSchema = new mongoose.Schema(
  {
    isOpen: { type: Boolean, default: true },
    open: { type: String, default: '10:00' },
    close: { type: String, default: '23:00' },
  },
  { _id: false }
);

const restaurantSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Restaurant name is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, 'Restaurant slug is required'],
      lowercase: true,
      trim: true,
      unique: true,
      index: true,
    },
    subtitle: {
      type: String,
      trim: true,
      default: '',
    },
    address: {
      type: String,
      trim: true,
      default: '',
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    logoUrl: {
      type: String,
      trim: true,
      default: '',
    },
    heroImageUrl: {
      type: String,
      trim: true,
      default: '',
    },
    theme: {
      primaryColor: {
        type: String,
        default: '#B91C1C',
        validate: {
          validator: (value) => HEX_COLOR_REGEX.test(value),
          message: 'primaryColor must be a valid HEX color (e.g. #B91C1C)',
        },
      },
      accentColor: {
        type: String,
        default: '#D4AF37',
        validate: {
          validator: (value) => HEX_COLOR_REGEX.test(value),
          message: 'accentColor must be a valid HEX color (e.g. #D4AF37)',
        },
      },
    },
    operatingHours: {
      monday: { type: weekdayHoursSchema, default: () => ({}) },
      tuesday: { type: weekdayHoursSchema, default: () => ({}) },
      wednesday: { type: weekdayHoursSchema, default: () => ({}) },
      thursday: { type: weekdayHoursSchema, default: () => ({}) },
      friday: { type: weekdayHoursSchema, default: () => ({}) },
      saturday: { type: weekdayHoursSchema, default: () => ({}) },
      sunday: { type: weekdayHoursSchema, default: () => ({}) },
    },
    tableConfig: {
      minTableNumber: {
        type: Number,
        required: [true, 'Minimum table number is required'],
        min: [1, 'minTableNumber must be at least 1'],
      },
      maxTableNumber: {
        type: Number,
        required: [true, 'Maximum table number is required'],
      },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

restaurantSchema.pre('validate', function (next) {
  const minTableNumber = this.tableConfig?.minTableNumber;
  const maxTableNumber = this.tableConfig?.maxTableNumber;

  if (
    minTableNumber !== undefined &&
    maxTableNumber !== undefined &&
    maxTableNumber < minTableNumber
  ) {
    this.invalidate(
      'tableConfig.maxTableNumber',
      'maxTableNumber must be greater than or equal to minTableNumber'
    );
  }

  next();
});

module.exports = mongoose.model('Restaurant', restaurantSchema);
