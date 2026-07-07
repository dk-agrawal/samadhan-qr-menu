const mongoose = require('mongoose');

const isValidPrice = (value) =>
  value === null || value === undefined
    ? false
    : typeof value === 'number' && Number.isFinite(value) && value >= 0;

const portionSchema = new mongoose.Schema(
  {
    available: {
      type: Boolean,
      default: false,
    },
    price: {
      type: Number,
      default: null,
      set(value) {
        if (value === null || value === undefined || value === '') {
          return null;
        }

        if (typeof value !== 'number' || !Number.isFinite(value)) {
          return NaN;
        }

        return value;
      },
      validate: {
        validator: function (value) {
          if (!this.available) {
            return value === null || value === undefined;
          }

          return isValidPrice(value);
        },
        message:
          'Price must be a finite number greater than or equal to 0 when portion is available',
      },
    },
  },
  { _id: false }
);

const menuItemSchema = new mongoose.Schema(
  {
    restaurant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Restaurant',
      required: [true, 'Restaurant reference is required'],
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Menu item name is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, 'Menu item slug is required'],
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      index: true,
    },
    isVeg: {
      type: Boolean,
      default: true,
    },
    pricing: {
      half: {
        type: portionSchema,
        default: () => ({ available: false, price: null }),
      },
      full: {
        type: portionSchema,
        default: () => ({ available: false, price: null }),
      },
    },
    imageUrl: {
      type: String,
      trim: true,
      default: '',
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isArchived: {
      type: Boolean,
      default: false,
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

menuItemSchema.index({ restaurant: 1, slug: 1 }, { unique: true });

module.exports = mongoose.model('MenuItem', menuItemSchema);
