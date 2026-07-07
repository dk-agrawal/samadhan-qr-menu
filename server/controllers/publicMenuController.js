const Restaurant = require('../models/Restaurant');
const MenuItem = require('../models/MenuItem');
const AppError = require('../utils/AppError');

const formatMenuItem = (item) => ({
  id: item._id,
  name: item.name,
  slug: item.slug,
  description: item.description,
  category: item.category,
  isVeg: item.isVeg,
  pricing: item.pricing,
  imageUrl: item.imageUrl,
  isFeatured: item.isFeatured,
});

const getPublicMenu = async (req, res) => {
  const restaurant = await Restaurant.findOne({
    slug: req.params.slug,
    isActive: true,
  }).lean();

  if (!restaurant) {
    throw new AppError('Restaurant not found', 404);
  }

  const menuItems = await MenuItem.find({
    restaurant: restaurant._id,
    isAvailable: true,
    isArchived: false,
  })
    .sort({ category: 1, sortOrder: 1, name: 1 })
    .lean();

  const categoryMap = new Map();

  for (const item of menuItems) {
    if (!categoryMap.has(item.category)) {
      categoryMap.set(item.category, []);
    }
    categoryMap.get(item.category).push(formatMenuItem(item));
  }

  const categories = Array.from(categoryMap.entries()).map(([name, items]) => ({
    name,
    items,
  }));

  res.status(200).json({
    success: true,
    data: {
      restaurant: {
        name: restaurant.name,
        slug: restaurant.slug,
      },
      categories,
    },
  });
};

module.exports = {
  getPublicMenu,
};
