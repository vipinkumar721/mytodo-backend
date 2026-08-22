// middlewares/upload.js
const cloudinary = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const multer = require("multer");

// 1. Cloudinary configure
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// 2. Storage engine 
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: "todo_images",
    allowed_formats: ["jpg", "png", "jpeg", "webp"],
  },
});

// 3. Multer middleware export 
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 MB max limit (Future-proofing)
  },
});

module.exports = { upload, cloudinary };
