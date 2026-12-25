import multer from 'multer';

const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

const shopImageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 10 },
  fileFilter(req, file, callback) {
    if (!allowedTypes.has(file.mimetype)) return callback(new Error('Only JPEG, PNG, WebP or GIF images are allowed.'));
    callback(null, true);
  },
});

export default shopImageUpload;
