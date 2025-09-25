const jwt = require("jsonwebtoken");
const User = require("../models/userModel");
const appError = require("../utils/appError");
const catchAsync = require("../utils/catchAsync");
const { promisify } = require("util");

const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
};

const createSendToken = (user, statusCode, res) => {
  const token = signToken(user.id);

  res.cookie("token", token, {
    httpOnly: true,
    secure: true,
    sameSite: "Lax",
    maxAge: 3600000,
  });

  res.status(statusCode).json({
    status: "success",
    data: {
      user,
      token,
    },
  });
};

const filterObj = (obj, ...unWantedProps) => {
  const newObj = {};

  Object.keys(obj).forEach((el) => {
    if (!unWantedProps.includes(el)) newObj[el] = obj[el];
  });
  return newObj;
};
exports.filterObj = filterObj;

exports.signup = catchAsync(async (req, res, next) => {
  const filteredBody = filterObj(req.body, "role");
  const user = await User.create(filteredBody);

  user.password = undefined;
  createSendToken(user, 201, res);
});

exports.login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return next(new appError("Please provide email and password!", 400));
  }

  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.correctPassword(password, user.password))) {
    return next(new appError("Invalid email or password!", 400));
  }

  createSendToken(user, 200, res);
});

exports.protect = catchAsync(async (req, res, next) => {
  let token;

  if (
    process.env.NODE_ENV === "development" &&
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
  } else if (process.env.NODE_ENV === "production") {
    token = req.cookies.token;
  }

  if (!token) {
    return next(
      new appError(
        "You are not logged in. Please log in to access this route",
        401
      )
    );
  }
  // Verify Token
  const decoded = await promisify(jwt.verify)(token, process.env.JWT_SECRET);
  const user = await User.findById(decoded.id).select("+password");

  if (!user) {
    return next(new appError("There is no user attached to this token", 401));
  }
  if (user.checkIfPasswordChanged(decoded.iat)) {
    return next(
      new appError(
        "This user has changed their password since token issuance. Please login agin!",
        401
      )
    );
  }

  req.user = user;
  next();
});

exports.restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new appError("You don't have permission to perform this action", 403)
      );
    }

    next();
  };
};
