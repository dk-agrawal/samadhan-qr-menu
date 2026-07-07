const Restaurant = require('../models/Restaurant');
const MenuItem = require('../models/MenuItem');
const isRestaurantOpen = require('../utils/isRestaurantOpen');
const AppError = require('../utils/AppError');

const getPublicRestaurant = async (req, res) => {
  const restaurant = await Restaurant.findOne({
    slug: req.params.slug,
    isActive: true,
  }).lean();

  if (!restaurant) {
    throw new AppError('Restaurant not found', 404);
  }

  res.status(200).json({
    success: true,
    data: {
      name: restaurant.name,
      slug: restaurant.slug,
      subtitle: restaurant.subtitle,
      address: restaurant.address,
      phone: restaurant.phone,
      logoUrl: restaurant.logoUrl,
      heroImageUrl: restaurant.heroImageUrl,
      theme: restaurant.theme,
      operatingHours: restaurant.operatingHours,
      tableConfig: restaurant.tableConfig,
      isOpen: isRestaurantOpen(restaurant.operatingHours),
    },
  });
};

module.exports = {
  getPublicRestaurant,
};
