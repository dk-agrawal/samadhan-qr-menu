const AppError=require('../utils/AppError');
module.exports=function(req,res,next){if(req.admin.role!=='OWNER') return next(new AppError('Owner access required',403));next();};
