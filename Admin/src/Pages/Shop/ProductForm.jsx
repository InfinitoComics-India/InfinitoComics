import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, Save, X, Upload, Trash2, Plus, 
  Image as ImageIcon, Tag, Package, IndianRupee,
  FileText, Star, GripVertical
} from 'lucide-react';
import { 
  getProductById, 
  createProduct, 
  updateProduct, 
  uploadProductImages 
} from '../../services/shopServices/productService';
import { getAllCategories } from '../../services/shopServices/categoryService';
import { BACKEND_URL } from '../../Utils/constant';
import Swal from 'sweetalert2';

// Handle any of the response shapes our services return.
const extractList = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.data?.data)) return response.data.data;
  return [];
};

// Uploaded images arrive as "/uploads/shop/xxx.png" — the admin panel isn't
// served from the backend host, so we prepend BACKEND_URL. Data URIs (from
// the just-picked file preview) and external URLs pass through untouched.
const resolveImageUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  const base = (BACKEND_URL || 'https://infinitocomics-68cr.onrender.com').replace(/\/$/, '');
  const path = url.startsWith('/') ? url : `/${url}`;
  return `${base}${path}`;
};

const ProductForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);

  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [activeTab, setActiveTab] = useState('basic'); // basic, variants, inventory, seo

  // Basic Info. `category` must be a ShopCategory ObjectId — populated
  // dynamically from the backend so the user picks a real category.
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    shortDescription: '',
    category: '',
    status: 'draft',
    featured: false,
  });

  // Category options fetched from the backend.
  const [categoryOptions, setCategoryOptions] = useState([]);

  // Pricing & Inventory
  const [pricing, setPricing] = useState({
    basePrice: '',
    salePrice: '',
    costPrice: '',
    trackInventory: true,
    stock: '',
    sku: '',
  });

  // Images & Drag-and-drop state
  const [images, setImages] = useState([]);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [draggedIndex, setDraggedIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);

  // Variants (size, color, etc.)
  const [variants, setVariants] = useState([]);
  const [showVariantForm, setShowVariantForm] = useState(false);

  // Tag input
  const [keywordInput, setKeywordInput] = useState('');

  // Load categories once on mount so the dropdown is populated.
  useEffect(() => {
    (async () => {
      try {
        const res = await getAllCategories();
        setCategoryOptions(extractList(res));
      } catch (err) {
        console.error('Failed to load categories:', err);
        setCategoryOptions([]);
      }
    })();
  }, []);

  // Load product data in edit mode
  useEffect(() => {
    if (isEditMode) {
      loadProduct();
    }
  }, [id]);

  // Auto-generate slug from name
  useEffect(() => {
    if (!isEditMode && formData.name) {
      const slug = formData.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      setFormData(prev => ({ ...prev, slug }));
    }
  }, [formData.name, isEditMode]);

  const loadProduct = async () => {
    try {
      setLoading(true);
      const response = await getProductById(id);
      // response is the raw axios response; backend body is response.data.
      // In edit-mode the product is response.data.data (backend wraps it).
      const product =
        response?.data?._id ? response.data
        : response?.data?.data || response?.data || {};

      setFormData({
        name: product.name || '',
        slug: product.slug || '',
        description: product.description || '',
        shortDescription: product.shortDescription || '',
        // Backend populates category as { _id, name, slug } — use _id for the dropdown.
        category: product.category?._id || product.category || '',
        status: product.status || 'draft',
        featured: product.featured || false,
      });

      setPricing({
        basePrice: product.basePrice || '',
        salePrice: product.salePrice || '',
        costPrice: product.costPrice || '',
        trackInventory: product.trackInventory !== false,
        stock: product.stock || '',
        sku: product.sku || '',
      });

      const rawImages = Array.isArray(product.images) ? product.images : [];
      const loadedImages = rawImages.map((img, idx) => ({
        ...(typeof img === 'object' ? img : {}),
        url: typeof img === 'string' ? img : (img?.url || ''),
        alt: typeof img === 'object' ? (img?.alt || '') : '',
        isPrimary: typeof img === 'object' && img?.isPrimary !== undefined ? Boolean(img.isPrimary) : idx === 0,
        isNew: false,
      }));
      // If there are images and none is marked primary, default the first one to primary
      if (loadedImages.length > 0 && !loadedImages.some((img) => img.isPrimary)) {
        loadedImages[0].isPrimary = true;
      }
      setImages(loadedImages);
      setVariants(product.variants || []);
    } catch (error) {
      console.error('Failed to load product:', error);
      Swal.fire('Error', 'Failed to load product details', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.name.trim()) {
      Swal.fire('Error', 'Product name is required', 'error');
      return;
    }

    if (!pricing.basePrice || pricing.basePrice <= 0) {
      Swal.fire('Error', 'Valid base price is required', 'error');
      return;
    }

    try {
      setLoading(true);

      // Category is required and must be a real backend ObjectId.
      if (!formData.category) {
        Swal.fire('Error', 'Please select a category', 'error');
        setLoading(false);
        return;
      }

      // 1. Upload any newly added image files to Cloudinary / storage
      const newItems = images.filter((img) => img.isNew && img.file);
      const uploadedUrlMap = new Map();

      if (newItems.length > 0) {
        const filesToUpload = newItems.map((item) => item.file);
        const uploadResponse = await uploadProductImages(filesToUpload);
        const uploadedData = extractList(uploadResponse);
        if (uploadedData.length !== newItems.length || uploadedData.some(item => !item.url)) {
          throw new Error('Image storage did not confirm every upload.');
        }
        newItems.forEach((item, idx) => uploadedUrlMap.set(item, uploadedData[idx]));
      }

      // 2. Build final uploadedImages array in the EXACT dragged order with isPrimary preserved
      const hasAnyPrimary = images.some((img) => img.isPrimary);
      const finalImages = images.map((img, index) => {
        const uploaded = img.isNew ? uploadedUrlMap.get(img) : img;
        return {
          url: uploaded.url,
          publicId: uploaded.publicId,
          format: uploaded.format,
          width: uploaded.width,
          height: uploaded.height,
          resourceType: uploaded.resourceType,
          displayOrder: index,
          alt: img.alt || formData.name || 'Product Image',
          isPrimary: hasAnyPrimary ? Boolean(img.isPrimary) : index === 0,
        };
      });

      // Clean variants: remove empty variants or options with empty values
      const cleanVariants = (variants || [])
        .filter(v => v.name && v.name.trim())
        .map(v => ({
          _id: v._id,
          name: v.name.trim(),
          options: (v.options || [])
            .filter(opt => opt.value && String(opt.value).trim())
            .map(opt => ({
              _id: opt._id,
              value: String(opt.value).trim(),
              price: Number(opt.price) || 0,
              stock: Number(opt.stock) || 0,
              sku: String(opt.sku || '').trim(),
            }))
        }))
        .filter(v => v.options.length > 0);

      const productData = {
        ...formData,
        ...pricing,
        images: finalImages,
        variants: cleanVariants,
      };

      let response;
      if (isEditMode) {
        response = await updateProduct(id, productData);
        Swal.fire('Success', 'Product updated successfully', 'success');
      } else {
        response = await createProduct(productData);
        Swal.fire('Success', 'Product created successfully', 'success');
      }

      navigate('/shop/products');
    } catch (error) {
      console.error('Failed to save product:', error);
      Swal.fire('Error', error.response?.data?.message || 'Failed to save product', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImages((prev) => {
          const isFirst = prev.length === 0;
          return [
            ...prev,
            {
              url: reader.result,
              isNew: true,
              file,
              alt: file.name,
              isPrimary: isFirst,
              id: `new-${Date.now()}-${Math.random()}`,
            },
          ];
        });
      };
      reader.readAsDataURL(file);
    });

    // Reset input so re-selecting the same file works
    e.target.value = '';
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://') && !trimmed.startsWith('data:')) {
      Swal.fire('Invalid URL', 'Please enter a valid image URL starting with https://', 'warning');
      return;
    }
    const isFirst = images.length === 0;
    setImages((prev) => [
      ...prev,
      {
        url: trimmed,
        isNew: false, // Hosted directly (e.g. on Cloudinary)
        alt: formData.name || 'Product Image',
        isPrimary: isFirst,
        id: `url-${Date.now()}-${Math.random()}`,
      },
    ]);
    setImageUrlInput('');
  };

  const handleRemoveImage = (index) => {
    setImages((prev) => {
      const filtered = prev.filter((_, i) => i !== index);
      // If the removed image was primary, set the first remaining image as primary
      if (prev[index]?.isPrimary && filtered.length > 0) {
        filtered[0] = { ...filtered[0], isPrimary: true };
      }
      return filtered;
    });
  };

  const handleSetPrimary = (index) => {
    setImages((prev) =>
      prev.map((img, i) => ({
        ...img,
        isPrimary: i === index,
      }))
    );
  };

  // Drag-and-drop reordering handlers
  const handleDragStart = (e, index) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    try {
      e.dataTransfer.setData('text/plain', `${index}`);
    } catch (_) {}
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverIndex !== index) {
      setDragOverIndex(index);
    }
  };

  const handleDrop = (e, targetIndex) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === targetIndex) {
      setDraggedIndex(null);
      setDragOverIndex(null);
      return;
    }

    setImages((prev) => {
      const updated = [...prev];
      const [movedItem] = updated.splice(draggedIndex, 1);
      updated.splice(targetIndex, 0, movedItem);
      return updated;
    });

    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  // Variant management
  const addVariant = () => {
    setVariants(prev => [...prev, {
      id: Date.now().toString(),
      name: '',
      options: [{ value: '', price: '', stock: '' }]
    }]);
    setShowVariantForm(true);
  };

  const updateVariant = (variantId, field, value) => {
    setVariants(prev => prev.map(v => 
      v.id === variantId ? { ...v, [field]: value } : v
    ));
  };

  const addVariantOption = (variantId) => {
    setVariants(prev => prev.map(v => 
      v.id === variantId 
        ? { ...v, options: [...v.options, { value: '', price: '', stock: '', sku: '' }] }
        : v
    ));
  };

  const updateVariantOption = (variantId, optionIndex, field, value) => {
    setVariants(prev => prev.map(v => 
      v.id === variantId 
        ? {
            ...v,
            options: v.options.map((opt, i) => 
              i === optionIndex ? { ...opt, [field]: value } : opt
            )
          }
        : v
    ));
  };

  const removeVariant = (variantId) => {
    setVariants(prev => prev.filter(v => v.id !== variantId));
  };

  const removeVariantOption = (variantId, optionIndex) => {
    setVariants(prev => prev.map(v => 
      v.id === variantId 
        ? { ...v, options: v.options.filter((_, i) => i !== optionIndex) }
        : v
    ));
  };

  if (loading && isEditMode) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading product...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/shop/products')}
            className="p-2 hover:bg-gray-200 rounded-lg transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {isEditMode ? 'Edit Product' : 'Add New Product'}
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              {isEditMode ? 'Update product details' : 'Create a new product for your shop'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/shop/products')}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition flex items-center gap-2"
          >
            <X className="w-4 h-4" />
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {loading ? 'Saving...' : isEditMode ? 'Update Product' : 'Create Product'}
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-3 gap-6">
        {/* Main Content - 2 columns */}
        <div className="col-span-2 space-y-6">
          
          {/* Tab Navigation */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="flex border-b border-gray-200">
              <button
                type="button"
                onClick={() => setActiveTab('basic')}
                className={`flex-1 px-6 py-3 text-sm font-medium transition ${
                  activeTab === 'basic'
                    ? 'border-b-2 border-blue-600 text-blue-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <FileText className="w-4 h-4 inline mr-2" />
                Basic Info
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('variants')}
                className={`flex-1 px-6 py-3 text-sm font-medium transition ${
                  activeTab === 'variants'
                    ? 'border-b-2 border-blue-600 text-blue-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Tag className="w-4 h-4 inline mr-2" />
                Variants
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('inventory')}
                className={`flex-1 px-6 py-3 text-sm font-medium transition ${
                  activeTab === 'inventory'
                    ? 'border-b-2 border-blue-600 text-blue-600'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Package className="w-4 h-4 inline mr-2" />
                Pricing & Inventory
              </button>
            </div>

            {/* Tab Content */}
            <div className="p-6">
              
              {/* Basic Info Tab */}
              {activeTab === 'basic' && (
                <div className="space-y-6">
                  {/* Product Name */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Product Name *
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter product name"
                      required
                    />
                  </div>

                  {/* Slug */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      URL Slug
                    </label>
                    <input
                      type="text"
                      value={formData.slug}
                      onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value }))}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="product-url-slug"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Auto-generated from product name. You can customize it.
                    </p>
                  </div>

                  {/* Description */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Full Description
                    </label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                      rows={6}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Detailed product description..."
                    />
                  </div>

                  {/* Short Description */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Short Description
                    </label>
                    <textarea
                      value={formData.shortDescription}
                      onChange={(e) => setFormData(prev => ({ ...prev, shortDescription: e.target.value }))}
                      rows={3}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Brief description for listings..."
                    />
                  </div>

                  {/* Category */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Category *
                    </label>
                    {categoryOptions.length === 0 ? (
                      <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800">
                        No categories found.{' '}
                        <button
                          type="button"
                          onClick={() => navigate('/shop/categories/new')}
                          className="underline font-medium hover:text-yellow-900"
                        >
                          Create one
                        </button>{' '}
                        before adding a product.
                      </div>
                    ) : (
                      <select
                        value={formData.category}
                        onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      >
                        <option value="">Select a category</option>
                        {categoryOptions.map((cat) => (
                          <option key={cat._id} value={cat._id}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                </div>
              )}

              {/* Variants Tab */}
              {activeTab === 'variants' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">Product Variants</h3>
                      <p className="text-sm text-gray-600">Add size, color, or other variations</p>
                    </div>
                    <button
                      type="button"
                      onClick={addVariant}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Add Variant
                    </button>
                  </div>

                  {variants.length === 0 ? (
                    <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
                      <Tag className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                      <p className="text-gray-600">No variants added yet</p>
                      <p className="text-sm text-gray-500 mt-1">
                        Add variants like Size, Color, Material, etc.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {variants.map((variant, vIndex) => (
                        <div key={variant.id} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-4">
                            <input
                              type="text"
                              value={variant.name}
                              onChange={(e) => updateVariant(variant.id, 'name', e.target.value)}
                              placeholder="Variant name (e.g., Size, Color)"
                              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                            <button
                              type="button"
                              onClick={() => removeVariant(variant.id)}
                              className="ml-3 p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="mb-3 bg-indigo-50/80 border border-indigo-200 rounded-lg p-3 text-xs text-indigo-900 flex items-start gap-2.5">
                            <span className="text-base">📦</span>
                            <div>
                              <p className="font-semibold text-indigo-950">Qikink Variant SKU Mapping:</p>
                              <p className="text-indigo-700 mt-0.5 leading-relaxed">
                                Enter the exact SKU matching this option in your Qikink Dashboard (e.g., <code className="bg-indigo-150 px-1.5 py-0.5 rounded font-mono font-bold text-indigo-900">INF-TEE-BLK-S</code>). This tells Qikink which item and size to fulfill.
                              </p>
                            </div>
                          </div>

                          {/* Column Headers */}
                          <div className="flex items-center gap-2 mb-1.5 px-1 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                            <span className="flex-1">Option (Size / Color)</span>
                            <span className="w-48 text-indigo-600 font-bold flex items-center gap-1">
                              <span>⚡ Qikink SKU</span>
                            </span>
                            <span className="w-24">Price (₹)</span>
                            <span className="w-20">Stock</span>
                            <span className="w-8"></span>
                          </div>

                          <div className="space-y-2">
                            {variant.options.map((option, oIndex) => (
                              <div key={oIndex} className="flex items-center gap-2">
                                <input
                                  type="text"
                                  value={option.value}
                                  onChange={(e) => updateVariantOption(variant.id, oIndex, 'value', e.target.value)}
                                  placeholder="Option (e.g., S, M, L)"
                                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                                />
                                <input
                                  type="text"
                                  value={option.sku || ''}
                                  onChange={(e) => updateVariantOption(variant.id, oIndex, 'sku', e.target.value)}
                                  placeholder="Qikink SKU (e.g., INF-TEE-BLK-M)"
                                  className="w-48 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-xs"
                                  title="SKU defined in your Qikink Dashboard"
                                />
                                <input
                                  type="number"
                                  value={option.price}
                                  onChange={(e) => updateVariantOption(variant.id, oIndex, 'price', e.target.value)}
                                  placeholder="Price (₹)"
                                  className="w-24 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                                />
                                <input
                                  type="number"
                                  value={option.stock}
                                  onChange={(e) => updateVariantOption(variant.id, oIndex, 'stock', e.target.value)}
                                  placeholder="Stock"
                                  className="w-20 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                                />
                                <button
                                  type="button"
                                  onClick={() => removeVariantOption(variant.id, oIndex)}
                                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                                  title="Remove option"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            ))}
                          </div>

                          <button
                            type="button"
                            onClick={() => addVariantOption(variant.id)}
                            className="mt-2 text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
                          >
                            <Plus className="w-3 h-3" />
                            Add Option
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Pricing & Inventory Tab */}
              {activeTab === 'inventory' && (
                <div className="space-y-6">
                  {/* Pricing Section */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <IndianRupee className="w-5 h-5" />
                      Pricing
                    </h3>
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Base Price *
                        </label>
                        <input
                          type="number"
                          value={pricing.basePrice}
                          onChange={(e) => setPricing(prev => ({ ...prev, basePrice: e.target.value }))}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="0.00"
                          step="0.01"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Sale Price
                        </label>
                        <input
                          type="number"
                          value={pricing.salePrice}
                          onChange={(e) => setPricing(prev => ({ ...prev, salePrice: e.target.value }))}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="0.00"
                          step="0.01"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Cost Price
                        </label>
                        <input
                          type="number"
                          value={pricing.costPrice}
                          onChange={(e) => setPricing(prev => ({ ...prev, costPrice: e.target.value }))}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="0.00"
                          step="0.01"
                        />
                      </div>
                    </div>

                    {/* Qikink Base SKU */}
                    <div className="mt-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Base Product SKU (Qikink Item Code)
                      </label>
                      <input
                        type="text"
                        value={pricing.sku}
                        onChange={(e) => setPricing(prev => ({ ...prev, sku: e.target.value }))}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
                        placeholder="e.g. INF-TEE-CRIMSON"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Base SKU matching your Qikink product. If product has sizes/colors, you can set individual variant SKUs in the <strong>Variants</strong> tab.
                      </p>
                    </div>
                  </div>

                  {/* Inventory Tracking */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Inventory Management
                    </h3>
                    
                    <div className="flex items-center mb-4">
                      <input
                        type="checkbox"
                        id="trackInventory"
                        checked={pricing.trackInventory}
                        onChange={(e) => setPricing(prev => ({ ...prev, trackInventory: e.target.checked }))}
                        className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                      />
                      <label htmlFor="trackInventory" className="ml-2 text-sm text-gray-700">
                        Track inventory for this product
                      </label>
                    </div>

                    {pricing.trackInventory && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Current Stock
                        </label>
                        <input
                          type="number"
                          value={pricing.stock}
                          onChange={(e) => setPricing(prev => ({ ...prev, stock: e.target.value }))}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="0"
                          min="0"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar - 1 column */}
        <div className="space-y-6">
          
          {/* Product Images */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-blue-600" />
                Product Images
              </h3>
              <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                {images.length} image{images.length === 1 ? '' : 's'}
              </span>
            </div>

            <p className="text-xs text-gray-500 mb-4">
              Drag images to reorder. Click <strong>"Make Primary"</strong> to select the main cover image.
            </p>

            {/* Image Upload */}
            <div className="mb-4">
              <label className="block w-full cursor-pointer">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-5 text-center hover:border-blue-500 hover:bg-blue-50/50 transition">
                  <Upload className="w-7 h-7 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm font-medium text-gray-700">Click to upload images</p>
                  <p className="text-xs text-gray-500 mt-1">PNG, JPG, WebP, SVG up to 5MB</p>
                </div>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageSelect}
                  className="hidden"
                />
              </label>
            </div>

            {/* Image Preview Grid with Drag & Drop */}
            {images.length > 0 && (
              <div className="grid grid-cols-2 gap-3">
                {images.map((image, index) => (
                  <ProductImagePreview
                    key={image.id || image.url || index}
                    image={image}
                    index={index}
                    total={images.length}
                    isPrimary={Boolean(image.isPrimary)}
                    isDragging={draggedIndex === index}
                    isDragOver={dragOverIndex === index}
                    onDragStart={handleDragStart}
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                    onDragEnd={handleDragEnd}
                    onSetPrimary={handleSetPrimary}
                    onRemove={() => handleRemoveImage(index)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Product Status */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Status</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Product Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="draft">Draft</option>
                  <option value="active">Active</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="featured"
                  checked={formData.featured}
                  onChange={(e) => setFormData(prev => ({ ...prev, featured: e.target.checked }))}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                />
                <label htmlFor="featured" className="ml-2 text-sm text-gray-700">
                  Featured Product
                </label>
              </div>
            </div>
          </div>

          {/* Quick Stats (Edit Mode Only) */}
          {isEditMode && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Statistics</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Views</span>
                  <span className="font-medium">0</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Orders</span>
                  <span className="font-medium">0</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Revenue</span>
                  <span className="font-medium">₹0</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </form>
    </div>
  );
};

// A draggable product-image thumbnail with primary badge and reorder support.
const ProductImagePreview = ({
  image,
  index,
  total,
  isPrimary,
  isDragging,
  isDragOver,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
  onSetPrimary,
  onRemove,
}) => {
  const [failed, setFailed] = useState(false);
  const src = resolveImageUrl(image?.url || '');

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, index)}
      onDragOver={(e) => onDragOver(e, index)}
      onDrop={(e) => onDrop(e, index)}
      onDragEnd={onDragEnd}
      className={`relative group rounded-lg border overflow-hidden transition-all duration-150 select-none bg-white cursor-grab active:cursor-grabbing ${
        isDragging
          ? 'opacity-30 scale-95 border-dashed border-blue-500 shadow-inner'
          : 'opacity-100'
      } ${
        isDragOver
          ? 'ring-2 ring-blue-500 border-blue-500 scale-102 shadow-lg'
          : 'border-gray-200 hover:border-gray-400 hover:shadow-sm'
      } ${
        isPrimary ? 'ring-2 ring-amber-500 border-amber-500' : ''
      }`}
    >
      {/* Image Preview */}
      {src && !failed ? (
        <img
          src={src}
          alt={`Product image ${index + 1}`}
          className="w-full h-32 object-cover bg-gray-50 pointer-events-none"
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="w-full h-32 rounded-lg bg-gray-100 flex items-center justify-center text-xs text-gray-500">
          Image unavailable
        </div>
      )}

      {/* Top Left Grip Handle */}
      <div
        className="absolute top-2 left-2 p-1 rounded bg-black/60 text-white opacity-80 group-hover:opacity-100 transition shadow"
        title="Drag to change order"
      >
        <GripVertical className="w-3.5 h-3.5" />
      </div>

      {/* Index Position Badge */}
      <span className="absolute bottom-2 left-2 px-1.5 py-0.5 bg-black/70 text-white text-[10px] font-bold rounded shadow">
        #{index + 1}
      </span>

      {/* Primary Badge or Make Primary Button */}
      {isPrimary ? (
        <span className="absolute top-2 left-9 px-2 py-0.5 bg-amber-500 text-white text-xs font-bold rounded flex items-center gap-1 shadow">
          <Star className="w-3 h-3 fill-current" />
          Primary
        </span>
      ) : (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSetPrimary(index);
          }}
          className="absolute top-2 left-9 px-2 py-0.5 bg-white/95 hover:bg-amber-500 hover:text-white text-gray-700 text-xs font-medium rounded opacity-0 group-hover:opacity-100 transition shadow border border-gray-200 cursor-pointer"
          title="Make this the primary product image"
        >
          Make Primary
        </button>
      )}

      {/* Remove Button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onRemove();
        }}
        className="absolute top-2 right-2 p-1 bg-red-600 hover:bg-red-700 text-white rounded opacity-0 group-hover:opacity-100 transition shadow cursor-pointer"
        title="Remove image"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};

export default ProductForm;
