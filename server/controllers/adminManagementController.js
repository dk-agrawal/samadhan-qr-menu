const QRCode = require('qrcode');
const slugify = require('slugify');
const MenuItem = require('../models/MenuItem');
const Restaurant = require('../models/Restaurant');
const asyncHandler = require('../middleware/asyncHandler');
const AppError = require('../utils/AppError');

const hex = /^#[0-9A-Fa-f]{6}$/;
const time = /^([01]\d|2[0-3]):[0-5]\d$/;
const days = ['monday','tuesday','wednesday','thursday','friday','saturday','sunday'];
const clean = v => String(v ?? '').trim();
const portion = (raw = {}) => {
  const available = Boolean(raw.available);
  if (!available) return { available:false, price:null };
  if (typeof raw.price !== 'number' || !Number.isFinite(raw.price) || raw.price < 0) throw new AppError('Available portion requires a valid non-negative price',400);
  return { available:true, price:Math.round(raw.price) };
};
const menuPayload = body => {
  const name=clean(body.name), category=clean(body.category);
  if(!name || !category) throw new AppError('Name and category are required',400);
  const pricing={half:portion(body.pricing?.half),full:portion(body.pricing?.full)};
  if(!pricing.half.available && !pricing.full.available) throw new AppError('At least one portion must be available',400);
  return {name,slug:slugify(name,{lower:true,strict:true}),description:clean(body.description),category,isVeg:body.isVeg!==false,pricing,imageUrl:clean(body.imageUrl),isAvailable:body.isAvailable!==false,isFeatured:Boolean(body.isFeatured),sortOrder:Number.isFinite(body.sortOrder)?Math.round(body.sortOrder):0};
};
exports.menu=asyncHandler(async(req,res)=>{const items=await MenuItem.find({restaurant:req.admin.restaurant,isArchived:false}).sort({category:1,sortOrder:1,name:1}).lean();res.json({success:true,data:items});});
exports.createMenu=asyncHandler(async(req,res)=>{const data=menuPayload(req.body);const exists=await MenuItem.exists({restaurant:req.admin.restaurant,slug:data.slug});if(exists) throw new AppError('A menu item with this name already exists',409);const item=await MenuItem.create({...data,restaurant:req.admin.restaurant});res.status(201).json({success:true,data:item});});
exports.updateMenu=asyncHandler(async(req,res)=>{const item=await MenuItem.findOne({_id:req.params.id,restaurant:req.admin.restaurant,isArchived:false});if(!item) throw new AppError('Menu item not found',404);const data=menuPayload(req.body);const duplicate=await MenuItem.exists({restaurant:req.admin.restaurant,slug:data.slug,_id:{$ne:item._id}});if(duplicate) throw new AppError('A menu item with this name already exists',409);Object.assign(item,data);await item.save();res.json({success:true,data:item});});
exports.archiveMenu=asyncHandler(async(req,res)=>{const item=await MenuItem.findOneAndUpdate({_id:req.params.id,restaurant:req.admin.restaurant,isArchived:false},{isArchived:true,isAvailable:false},{new:true});if(!item) throw new AppError('Menu item not found',404);res.json({success:true,data:{id:item._id}});});
exports.restaurant=asyncHandler(async(req,res)=>{const r=await Restaurant.findById(req.admin.restaurant).lean();if(!r) throw new AppError('Restaurant not found',404);res.json({success:true,data:r});});
exports.updateRestaurant=asyncHandler(async(req,res)=>{const r=await Restaurant.findById(req.admin.restaurant);if(!r) throw new AppError('Restaurant not found',404);const {name,subtitle,address,phone,theme,tableConfig,operatingHours}=req.body;if(!clean(name)) throw new AppError('Restaurant name is required',400);if(!hex.test(theme?.primaryColor||'')||!hex.test(theme?.accentColor||'')) throw new AppError('Theme colors must be valid HEX colors',400);const min=Number(tableConfig?.minTableNumber),max=Number(tableConfig?.maxTableNumber);if(!Number.isInteger(min)||!Number.isInteger(max)||min<1||max<min) throw new AppError('Invalid table number range',400);const hours={};for(const day of days){const d=operatingHours?.[day];if(!d) throw new AppError(`Missing ${day} operating hours`,400);if(d.isOpen && (!time.test(d.open)||!time.test(d.close))) throw new AppError(`Invalid ${day} time`,400);hours[day]={isOpen:Boolean(d.isOpen),open:d.open||'10:00',close:d.close||'23:00'};}Object.assign(r,{name:clean(name),subtitle:clean(subtitle),address:clean(address),phone:clean(phone),theme:{primaryColor:theme.primaryColor.toUpperCase(),accentColor:theme.accentColor.toUpperCase()},tableConfig:{minTableNumber:min,maxTableNumber:max},operatingHours:hours});await r.save();res.json({success:true,data:r});});
exports.qr=asyncHandler(async(req,res)=>{const r=await Restaurant.findById(req.admin.restaurant).select('name slug address').lean();if(!r) throw new AppError('Restaurant not found',404);const base=clean(process.env.PUBLIC_MENU_URL).replace(/\/$/,'');if(!/^https?:\/\//i.test(base)) throw new AppError('PUBLIC_MENU_URL is not configured',500);const menuUrl=`${base}/r/${r.slug}`;const dataUrl=await QRCode.toDataURL(menuUrl,{width:1024,margin:2,errorCorrectionLevel:'H'});res.json({success:true,data:{restaurantName:r.name,address:r.address,menuUrl,dataUrl}});});
