import express from "express";
const router = express.Router();
import * as productController from "../controller/product-controller.js";
import upload from '../middleware/shopImageUpload.js';
import { uploadToS3, getCloudinaryStatus } from '../utils/aws.js';
import { adminauthenticate } from '../middleware/adminauth.js';
import { authenticate } from '../middleware/auth.js';
import { checkRole } from "../middleware/roleCheck.js";
import { qikinkWebhookAuth } from '../middleware/qikinkWebhookAuth.js';

// Admin routes (protected)
router.post(
  "/",
  adminauthenticate,
  checkRole(["superadmin", "shop_admin", "employee"]),
  productController.createProduct
);

router.get(
  "/admin/all",
  adminauthenticate,
  checkRole(["superadmin", "shop_admin", "employee"]),
  productController.getAllProducts
);

// Cloudinary health check / diagnostic route
router.get("/cloudinary-status", adminauthenticate, checkRole(["superadmin", "shop_admin", "employee"]), async (req, res) => {
  try {
    const status = await getCloudinaryStatus();
    return res.status(200).json({ success: true, ...status });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

router.get(
  "/:id",
  adminauthenticate,
  checkRole(["superadmin", "shop_admin", "employee"]),
  productController.getProductById
);

router.put(
  "/:id",
  adminauthenticate,
  checkRole(["superadmin", "shop_admin", "employee"]),
  productController.updateProduct
);

router.delete(
  "/:id",
  adminauthenticate,
  checkRole(["superadmin", "shop_admin", "employee"]),
  productController.deleteProduct
);

router.patch(
  "/bulk-update",
  adminauthenticate,
  checkRole(["superadmin", "shop_admin", "employee"]),
  productController.bulkUpdateProducts
);

// Qikink "Push to Store" Webhook & API endpoints (creates or syncs product directly in All Products)
router.post("/qikink/push-to-store", adminauthenticate, checkRole(["superadmin", "shop_admin", "employee"]), productController.pushQikinkProductToStore);
router.post("/qikink-webhook", qikinkWebhookAuth, productController.pushQikinkProductToStore);
router.post("/qikink-push", qikinkWebhookAuth, productController.pushQikinkProductToStore);

// Public routes (for frontend shop)
router.get("/public/all", productController.getAllProducts);
router.get("/public/featured", productController.getFeaturedProducts);
router.get("/public/slug/:slug", productController.getProductBySlug);
router.get("/public/category/:categorySlug", productController.getProductsByCategory);
router.get("/public/slug/:slug/reviews", productController.getProductReviews);
router.post("/public/slug/:slug/reviews", authenticate, productController.addProductReview);

// Image upload route (Cloudinary backed for permanent persistence)
router.post(
  "/upload-images",
  adminauthenticate,
  checkRole(["superadmin", "shop_admin", "employee"]),
  upload.array('images', 10),
  async (req, res) => {
    try {
      if (!req.files || req.files.length === 0) {
        return res.status(400).json({
          success: false,
          message: "No files uploaded"
        });
      }

      const uploadedImages = [];
      for (const [index, file] of req.files.entries()) {
        const result = await uploadToS3(file.buffer, file.originalname, file.mimetype, { requireCloudinary: true });
        uploadedImages.push({
          url: result.Location,
          publicId: result.Key,
          format: result.format,
          width: result.width,
          height: result.height,
          resourceType: result.resourceType,
          alt: file.originalname,
          isPrimary: index === 0,
          displayOrder: index,
        });
      }
      return res.status(200).json({ success: true, message: 'Images uploaded successfully', data: uploadedImages });
    } catch (error) {
      return res.status(502).json({ success: false, message: error.message });
    }
  }
);

export default router;
