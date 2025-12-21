import { Admin } from '../DB/models/Admin.model.js'
import CustomError from '../utilities/customError.js'
import { generateToken, verifyToken } from '../utilities/tokenFunctions.js'

export const isAuth = (roles) => {
  return async (req, res, next) => {
    try {
      const { authorization } = req.headers
      if (!authorization) {
        return next(new CustomError('Please login first',  400 ))
      }
      
      const splitedToken = authorization.split(' ')[1]
      
      try {
        const decodedData = verifyToken({
          token: splitedToken,
          signature: process.env.SIGN_IN_TOKEN_SECRET,
        })
        
        const findAdmin = await Admin.findById(
          decodedData._id,
          'email name role isActive',
        )
            
        if (!findAdmin) {
          return next(new CustomError('Admin not found',  400 ))
        }

        if (!findAdmin.isActive) {
          return next(new CustomError('Admin account is deactivated',  403 ))
        }

        // Authorization check
        if(roles && !roles.includes(findAdmin.role)){
          return next(new CustomError('Unauthorized to access this api',  403 ))
        }
        
        req.authUser = findAdmin
        next()
      } catch (error) {
        if (error.message === 'jwt expired' || error.name === 'TokenExpiredError') {
          return next(new CustomError('Token expired, please login again',  401 ))
        }
        return next(new CustomError('Invalid token',  401 ))
      }
    } catch (error) {
      console.log(error)
      next(new CustomError('Error in authentication',  500 ))
    }
  }
}