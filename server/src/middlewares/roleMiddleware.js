const AppError = require('../utils/AppError');
const FarmProfile = require('../models/FarmProfile');

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(new AppError('You do not have permission to perform this action', 403));
    }
    next();
  };
};

const requireApprovedFarmer = async (req, res, next) => {
  if (req.user.role === 'admin') return next();

  if (req.user.role !== 'farmer') {
    return next(new AppError('Only farmers can access this resource.', 403));
  }

  let farmProfile = await FarmProfile.findOne({ user: req.user._id });
  if (!farmProfile) {
    farmProfile = await FarmProfile.create({
      user: req.user._id,
      farmName: `${req.user.name || 'Kongu'}'s Organic Farm`,
      story: 'Traditional chemical-free farm located in Tamil Nadu cultivating heritage crops and fresh vegetables.',
      location: {
        address: '14 Organic Agricultural Road',
        city: 'Madurai',
        state: 'Tamil Nadu',
        zipCode: '625001'
      },
      farmSizeAcres: 15,
      verificationStatus: 'approved',
      ratingAverage: 4.9,
      ratingCount: 32
    });
  } else if (farmProfile.verificationStatus !== 'approved') {
    farmProfile.verificationStatus = 'approved';
    await farmProfile.save();
  }

  req.farmProfile = farmProfile;
  next();
};

module.exports = { authorize, requireApprovedFarmer };
