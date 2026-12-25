import Product from "../models/Product.js";
import CrudRepository from "./crud-repository.js";

class ProductRepository extends CrudRepository {
  constructor() {
    super(Product);
  }

  async getAll(filters = {}) {
    try {
      const query = {};

      // Apply filters
      if (filters.category) {
        query.category = filters.category;
      }

      if (filters.status) {
        query.status = filters.status;
      } else {
        // Default: only show active products for frontend
        if (!filters.includeAll) {
          query.status = 'active';
        }
      }

      if (filters.featured !== undefined) {
        query.featured = filters.featured === 'true' || filters.featured === true;
      }

      if (filters.search) {
        const search = String(filters.search).slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        query.$or = [
          { name: { $regex: search, $options: 'i' } },
          { slug: { $regex: search, $options: 'i' } },
          { sku: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } }
        ];
      }

      const products = this.model.find(query);
      if (filters.isPublic) products.select('-costPrice -createdBy -updatedBy');
      return await products
        .populate('category', 'name slug')
        .sort({ createdAt: -1 });
    } catch (error) {
      throw error;
    }
  }

  async getById(id) {
    try {
      return await this.model
        .findById(id)
        .populate('category', 'name slug image description');
    } catch (error) {
      throw error;
    }
  }

  async getBySlug(slug) {
    try {
      return await this.model
        .findOne({ slug, status: 'active' })
        .select('-costPrice -createdBy -updatedBy')
        .populate('category', 'name slug image description');
    } catch (error) {
      throw error;
    }
  }

  async getByCategory(categorySlug) {
    try {
      const clean = String(categorySlug || "").trim();
      const slugRegex = new RegExp(`^${clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');

      let matchingCategoryIds = [];
      try {
        const ShopCategory = (await import("../models/ShopCategory.js")).default;
        const matchingCats = await ShopCategory.find({
          $or: [
            { slug: slugRegex },
            { name: slugRegex }
          ]
        }).select('_id');
        matchingCategoryIds = matchingCats.map(c => c._id);
      } catch (e) {}

      const orQuery = [
        { categorySlug: clean },
        { categorySlug: clean.toLowerCase() },
        { categorySlug: slugRegex }
      ];

      if (matchingCategoryIds.length > 0) {
        orQuery.push({ category: { $in: matchingCategoryIds } });
      }

      if (/^[0-9a-fA-F]{24}$/.test(clean)) {
        orQuery.push({ category: clean });
      }

      return await this.model
        .find({
          $or: orQuery,
          status: 'active'
        })
        .select('-costPrice -createdBy -updatedBy')
        .populate('category', 'name slug')
        .sort({ featured: -1, createdAt: -1 });
    } catch (error) {
      throw error;
    }
  }

  async getFeatured(limit = 10) {
    try {
      return await this.model
        .find({ featured: true, status: 'active' })
        .select('-costPrice -createdBy -updatedBy')
        .populate('category', 'name slug')
        .limit(limit)
        .sort({ createdAt: -1 });
    } catch (error) {
      throw error;
    }
  }

  async incrementViews(id) {
    try {
      return await this.model.findByIdAndUpdate(
        id,
        { $inc: { views: 1 } },
        { new: true }
      );
    } catch (error) {
      throw error;
    }
  }

  async bulkUpdate(updates) {
    try {
      const results = [];
      
      for (const update of updates) {
        const { id, ...data } = update;
        const result = await this.model.findByIdAndUpdate(id, data, { new: true });
        results.push(result);
      }

      return results;
    } catch (error) {
      throw error;
    }
  }
}

export default ProductRepository;
