require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const slugify = require('slugify');

const connectDB = require('../config/db');
const Restaurant = require('../models/Restaurant');
const MenuItem = require('../models/MenuItem');
const AdminUser = require('../models/AdminUser');

const RESTAURANT_SLUG = 'hotel-samadhan';

const buildDayHours = () => ({
  isOpen: true,
  open: '10:00',
  close: '23:00',
});

const buildOperatingHours = () => ({
  monday: buildDayHours(),
  tuesday: buildDayHours(),
  wednesday: buildDayHours(),
  thursday: buildDayHours(),
  friday: buildDayHours(),
  saturday: buildDayHours(),
  sunday: buildDayHours(),
});

const menuSeedData = [
  {
    category: 'Soups',
    items: [
      {
        name: 'Veg. Manchow Soup',
        half: 40,
        full: 70,
        description: 'Spicy vegetable soup topped with crispy fried noodles.',
      },
      {
        name: 'Veg. Clear Soup',
        half: 40,
        full: 70,
        description: 'Light clear broth with fresh vegetables.',
      },
      {
        name: 'Veg. Hong Kong Soup',
        half: 40,
        full: 80,
        description: 'Vegetable soup prepared in Hong Kong style.',
      },
      {
        name: 'Veg. Sweet Corn Soup',
        half: 40,
        full: 80,
        description: 'Creamy sweet corn soup with vegetables.',
      },
    ],
  },
  {
    category: 'Rice',
    items: [
      {
        name: 'Veg. Fried Rice',
        half: 50,
        full: 100,
        description: 'Stir-fried rice with mixed vegetables.',
      },
      {
        name: 'Veg. Sezwan Rice',
        half: 60,
        full: 110,
        description: 'Fried rice tossed in spicy schezwan sauce.',
      },
      {
        name: 'Veg. Manchurian Rice',
        half: 70,
        full: 130,
        description: 'Fried rice served with vegetable manchurian.',
      },
      {
        name: 'Veg. Tripal Rice',
        half: 70,
        full: 130,
        description: 'Triple-flavor vegetable fried rice.',
      },
      {
        name: 'Veg. Maleysian Rice',
        half: 70,
        full: 130,
        description: 'Malaysian-style vegetable fried rice.',
      },
      {
        name: 'Veg. Hong Kong Rice',
        half: 70,
        full: 130,
        description: 'Hong Kong-style vegetable fried rice.',
      },
      {
        name: 'Veg. Singapore Rice',
        half: 70,
        full: 130,
        description: 'Singapore-style vegetable fried rice.',
      },
    ],
  },
  {
    category: 'Noodles',
    items: [
      {
        name: 'Veg. Bhel',
        half: 50,
        full: 100,
        description: 'Crispy noodle bhel with vegetables and tangy dressing.',
      },
      {
        name: 'Veg. Hakka Noodles',
        half: 50,
        full: 100,
        description: 'Stir-fried hakka noodles with vegetables.',
      },
      {
        name: 'Veg. Manchurian Noodles',
        half: 70,
        full: 130,
        description: 'Noodles paired with vegetable manchurian.',
      },
      {
        name: 'Veg. Sezwan Noodles',
        half: 60,
        full: 110,
        description: 'Noodles tossed in spicy schezwan sauce.',
      },
      {
        name: 'Veg. Tripal Noodles',
        half: 70,
        full: 130,
        description: 'Triple-flavor vegetable noodles.',
      },
      {
        name: 'Veg. Maleysian Noodles',
        half: 70,
        full: 130,
        description: 'Malaysian-style vegetable noodles.',
      },
      {
        name: 'Veg. Hong Kong Noodles',
        half: 70,
        full: 130,
        description: 'Hong Kong-style vegetable noodles.',
      },
      {
        name: 'Veg. Singapore Noodles',
        half: 70,
        full: 130,
        description: 'Singapore-style vegetable noodles.',
      },
    ],
  },
  {
    category: 'Veg Dry & Gravy',
    items: [
      {
        name: 'Veg. Chilly Dry',
        half: 60,
        full: 110,
        description: 'Crispy vegetables tossed in dry chilli sauce.',
      },
      {
        name: 'Veg. Chilly Gravy',
        half: 70,
        full: 120,
        description: 'Vegetables in spicy chilli gravy.',
      },
      {
        name: 'Veg. Manchurian Dry',
        half: 60,
        full: 110,
        description: 'Crispy vegetable balls in dry manchurian sauce.',
      },
      {
        name: 'Veg. Manchurian Gravy',
        half: 70,
        full: 120,
        description: 'Vegetable manchurian balls in gravy.',
      },
      {
        name: 'Paneer Chilly Dry',
        halfAvailable: false,
        half: null,
        full: 150,
        description: 'Paneer cubes tossed in dry chilli sauce.',
      },
      {
        name: 'Paneer Chilly Gravy',
        halfAvailable: false,
        half: null,
        full: 160,
        description: 'Paneer cubes in spicy chilli gravy.',
      },
      {
        name: 'Gobi Manchurian',
        half: 60,
        full: 110,
        description: 'Cauliflower florets in manchurian sauce.',
      },
    ],
  },
];

const createSlug = (name) => slugify(name, { lower: true, strict: true });

const buildPricing = (item) => {
  const halfAvailable = item.halfAvailable !== false;

  return {
    half: {
      available: halfAvailable,
      price: halfAvailable ? item.half : null,
    },
    full: {
      available: true,
      price: item.full,
    },
  };
};

const seedRestaurant = async () => {
  return Restaurant.findOneAndUpdate(
    { slug: RESTAURANT_SLUG },
    {
      name: 'HOTEL SAMADHAN',
      slug: RESTAURANT_SLUG,
      subtitle: 'Chinese Restaurant',
      address: 'Panvel Railway Station Road, Panvel',
      phone: '',
      theme: {
        primaryColor: '#B91C1C',
        accentColor: '#D4AF37',
      },
      tableConfig: {
        minTableNumber: 1,
        maxTableNumber: 20,
      },
      operatingHours: buildOperatingHours(),
      isActive: true,
    },
    {
      upsert: true,
      returnDocument: 'after',
      setDefaultsOnInsert: true,
      runValidators: true,
    }
  );
};

const seedMenuItems = async (restaurantId) => {
  let seededCount = 0;

  for (const categoryGroup of menuSeedData) {
    let sortOrder = 1;

    for (const item of categoryGroup.items) {
      const itemSlug = createSlug(item.name);

      await MenuItem.findOneAndUpdate(
        {
          restaurant: restaurantId,
          slug: itemSlug,
        },
        {
          restaurant: restaurantId,
          name: item.name,
          slug: itemSlug,
          description: item.description,
          category: categoryGroup.category,
          isVeg: true,
          pricing: buildPricing(item),
          imageUrl: '',
          isAvailable: true,
          isFeatured: false,
          isArchived: false,
          sortOrder,
        },
        {
          upsert: true,
          returnDocument: 'after',
          setDefaultsOnInsert: true,
          runValidators: true,
        }
      );

      sortOrder += 1;
      seededCount += 1;
    }
  }

  return seededCount;
};

const validateAdminSeedEnv = () => {
  const email = process.env.SEED_ADMIN_EMAIL?.trim();
  const password = process.env.SEED_ADMIN_PASSWORD;

  if (!email) {
    throw new Error('SEED_ADMIN_EMAIL is required for admin seeding');
  }

  if (!password) {
    throw new Error('SEED_ADMIN_PASSWORD is required for admin seeding');
  }

  if (password.length < 12) {
    throw new Error('SEED_ADMIN_PASSWORD must be at least 12 characters long');
  }

  return { email: email.toLowerCase(), password };
};

const seedAdminOwner = async (restaurantId) => {
  const { email, password } = validateAdminSeedEnv();

  const existingAdmin = await AdminUser.findOne({
    restaurant: restaurantId,
    email,
  }).select('+passwordHash');

  if (existingAdmin) {
    return false;
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await AdminUser.create({
    restaurant: restaurantId,
    name: 'Hotel Samadhan Owner',
    email,
    passwordHash,
    role: 'OWNER',
    isActive: true,
  });

  return true;
};

const runSeed = async () => {
  try {
    await connectDB();

    const restaurant = await seedRestaurant();
    const menuItemCount = await seedMenuItems(restaurant._id);
    const adminSeeded = await seedAdminOwner(restaurant._id);

    console.log('Restaurant seeded.');
    console.log(`${menuItemCount} menu items seeded.`);

    if (adminSeeded) {
      console.log('Admin owner seeded.');
    } else {
      console.log('Admin owner already exists. Skipped duplicate creation.');
    }

    await mongoose.connection.close();
    process.exitCode = 0;
  } catch (error) {
    console.error('Seed failed:', error.message);
    await mongoose.connection.close();
    process.exitCode = 1;
  }
};

runSeed();
