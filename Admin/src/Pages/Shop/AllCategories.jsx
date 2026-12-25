import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Plus, Search, Edit, Trash2, FolderOpen, 
  Eye, EyeOff, Image as ImageIcon, Package, Grid, List,
  Download, FileSpreadsheet, FileText, FileCode, ChevronDown, FileType
} from 'lucide-react';
import { 
  getAllCategories, 
  deleteCategory, 
  updateCategory 
} from '../../services/shopServices/categoryService';
import { BACKEND_URL } from '../../Utils/constant';
import Swal from 'sweetalert2';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// Build the full URL for images. Uploaded images come back as "/uploads/shop/xxx.png"
// and need the backend host prepended. External URLs and data URIs are returned as-is.
const resolveImageUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  const base = (BACKEND_URL || 'https://infinitocomics-68cr.onrender.com').replace(/\/$/, '');
  const path = url.startsWith('/') ? url : `/${url}`;
  return `${base}${path}`;
};

const AllCategories = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [filteredCategories, setFilteredCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'list'
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'active' | 'inactive'

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [categories, searchTerm, statusFilter]);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await getAllCategories();
      // categoryService returns response.data already: { success, data: [...] }.
      // If wrapper changes to raw axios response, .data.data is the fallback.
      const list = Array.isArray(response)
        ? response
        : Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response?.data?.data)
            ? response.data.data
            : [];
      setCategories(list);
    } catch (error) {
      console.error('Failed to fetch categories:', error);
      Swal.fire('Error', error.response?.data?.message || 'Failed to load categories', 'error');
      setCategories([]);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...categories];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(cat =>
        cat.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cat.slug.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cat.description?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(cat => cat.status === statusFilter);
    }

    // Sort by display order
    filtered.sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));

    setFilteredCategories(filtered);
  };

  const handleDelete = async (id, name) => {
    const result = await Swal.fire({
      title: 'Delete Category?',
      html: `
        <p>Are you sure you want to delete <strong>${name}</strong>?</p>
        <p class="text-sm text-gray-600 mt-2">This action cannot be undone.</p>
      `,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#DD1215',
      cancelButtonColor: '#6B7280',
      confirmButtonText: 'Yes, delete it',
      cancelButtonText: 'Cancel'
    });

    if (result.isConfirmed) {
      try {
        await deleteCategory(id);
        Swal.fire('Deleted!', 'Category has been deleted.', 'success');
        fetchCategories();
      } catch (error) {
        console.error('Delete error:', error);
        Swal.fire('Error', error.response?.data?.message || 'Failed to delete category', 'error');
      }
    }
  };

  const toggleStatus = async (category) => {
    const newStatus = category.status === 'active' ? 'inactive' : 'active';
    
    try {
      await updateCategory(category._id, { status: newStatus });
      Swal.fire({
        icon: 'success',
        title: 'Status Updated',
        text: `Category is now ${newStatus}`,
        timer: 1500,
        showConfirmButton: false
      });
      fetchCategories();
    } catch (error) {
      console.error('Status toggle error:', error);
      Swal.fire('Error', 'Failed to update category status', 'error');
    }
  };

  const getExportData = () => {
    const list = filteredCategories.length > 0 ? filteredCategories : categories;
    return list.map((cat, index) => ({
      'S.No': index + 1,
      'Category Name': cat.name || '',
      'Slug': cat.slug || '',
      'Description': cat.description || '',
      'Status': cat.status || 'active',
      'Product Count': cat.productCount || 0,
      'Image URL': resolveImageUrl(cat.image || ''),
      'Created At': cat.createdAt ? new Date(cat.createdAt).toLocaleDateString('en-IN') : '',
    }));
  };

  const exportToExcel = () => {
    const rows = getExportData();
    if (rows.length === 0) {
      Swal.fire('Warning', 'No categories to export', 'warning');
      return;
    }
    const worksheet = XLSX.utils.json_to_sheet(rows);
    worksheet['!cols'] = [
      { wch: 6 },
      { wch: 22 },
      { wch: 20 },
      { wch: 30 },
      { wch: 12 },
      { wch: 14 },
      { wch: 40 },
      { wch: 14 },
    ];
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Categories');
    XLSX.writeFile(workbook, `infinito_categories_${Date.now()}.xlsx`);
    Swal.fire({
      icon: 'success',
      title: 'Exported!',
      text: 'Categories exported as Excel (.xlsx)',
      timer: 1500,
      showConfirmButton: false,
    });
  };

  const exportToCSV = () => {
    const rows = getExportData();
    if (rows.length === 0) {
      Swal.fire('Warning', 'No categories to export', 'warning');
      return;
    }
    const worksheet = XLSX.utils.json_to_sheet(rows);
    const csvContent = XLSX.utils.sheet_to_csv(worksheet);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `infinito_categories_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    Swal.fire({
      icon: 'success',
      title: 'Exported!',
      text: 'Categories exported as CSV (.csv)',
      timer: 1500,
      showConfirmButton: false,
    });
  };

  const exportToJSON = () => {
    const dataToExport = filteredCategories.length > 0 ? filteredCategories : categories;
    if (dataToExport.length === 0) {
      Swal.fire('Warning', 'No categories to export', 'warning');
      return;
    }
    const jsonBlob = new Blob([JSON.stringify(dataToExport, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(jsonBlob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `infinito_categories_${Date.now()}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    Swal.fire({
      icon: 'success',
      title: 'Exported!',
      text: 'Categories exported as JSON (.json)',
      timer: 1500,
      showConfirmButton: false,
    });
  };

  const exportToPDF = () => {
    const list = filteredCategories.length > 0 ? filteredCategories : categories;
    if (list.length === 0) {
      Swal.fire('Warning', 'No categories to export', 'warning');
      return;
    }

    try {
      const doc = new jsPDF('portrait', 'pt', 'a4');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(16);
      doc.setTextColor(221, 18, 21); // #DD1215
      doc.text('INFINITO COMICS — SHOP CATEGORIES REPORT', 40, 40);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      const subtitle = `Generated on: ${new Date().toLocaleString('en-IN')} | Total Categories: ${list.length}`;
      doc.text(subtitle, 40, 58);

      const tableRows = list.map((c, index) => [
        index + 1,
        c.name || 'Unnamed',
        `/${c.slug || ''}`,
        c.productCount || 0,
        (c.status || 'active').toUpperCase(),
        c.createdAt ? new Date(c.createdAt).toLocaleDateString('en-IN') : 'N/A',
      ]);

      autoTable(doc, {
        startY: 72,
        head: [['#', 'Category Name', 'Slug', 'Products', 'Status', 'Created Date']],
        body: tableRows,
        theme: 'striped',
        headStyles: {
          fillColor: [221, 18, 21],
          textColor: [255, 255, 255],
          fontStyle: 'bold',
          fontSize: 9,
        },
        bodyStyles: {
          fontSize: 8.5,
          textColor: [40, 40, 40],
        },
        alternateRowStyles: {
          fillColor: [250, 250, 250],
        },
        styles: {
          cellPadding: 6,
          overflow: 'linebreak',
        },
        columnStyles: {
          0: { cellWidth: 26, halign: 'center' },
          1: { cellWidth: 160 },
          2: { cellWidth: 120 },
          3: { cellWidth: 60, halign: 'center' },
          4: { cellWidth: 65, halign: 'center' },
          5: { cellWidth: 80, halign: 'center' },
        },
        margin: { left: 40, right: 40 },
      });

      doc.save(`infinito_categories_${Date.now()}.pdf`);
      Swal.fire({
        icon: 'success',
        title: 'Exported!',
        text: 'Categories exported as PDF (.pdf)',
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (err) {
      console.error('Failed to export categories PDF:', err);
      Swal.fire('Error', 'Failed to generate PDF', 'error');
    }
  };

  const [showExportMenu, setShowExportMenu] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading categories...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Product Categories</h1>
          <p className="text-sm text-gray-600 mt-1">
            Manage your product categories and organization
          </p>
        </div>

        <div className="flex items-center gap-3 relative">
          {/* Export Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowExportMenu(!showExportMenu)}
              className="inline-flex items-center gap-2 px-3.5 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium text-sm shadow-sm cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Export
              <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
            </button>

            {showExportMenu && (
              <div 
                className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-50 py-1"
                onMouseLeave={() => setShowExportMenu(false)}
              >
                <button
                  type="button"
                  onClick={() => {
                    exportToPDF();
                    setShowExportMenu(false);
                  }}
                  className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                >
                  <FileType className="w-4 h-4 text-red-600" />
                  PDF (.pdf)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    exportToExcel();
                    setShowExportMenu(false);
                  }}
                  className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                >
                  <FileSpreadsheet className="w-4 h-4 text-green-600" />
                  Excel (.xlsx)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    exportToCSV();
                    setShowExportMenu(false);
                  }}
                  className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                >
                  <FileText className="w-4 h-4 text-blue-600" />
                  CSV (.csv)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    exportToJSON();
                    setShowExportMenu(false);
                  }}
                  className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                >
                  <FileCode className="w-4 h-4 text-amber-600" />
                  JSON (.json)
                </button>
              </div>
            )}
          </div>

          <button
            onClick={() => navigate('/shop/categories/new')}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#DD1215] text-white rounded-lg hover:bg-red-700 transition font-medium shadow-sm cursor-pointer"
          >
            <Plus className="w-5 h-5" />
            Add Category
          </button>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search categories..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          {/* View Toggle */}
          <div className="flex items-center gap-2 border border-gray-300 rounded-lg p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded ${
                viewMode === 'grid' 
                  ? 'bg-blue-100 text-blue-600' 
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
              title="Grid View"
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded ${
                viewMode === 'list' 
                  ? 'bg-blue-100 text-blue-600' 
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
              title="List View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-6 mt-4 pt-4 border-t border-gray-200 text-sm text-gray-600">
          <span>Total: <strong>{categories.length}</strong></span>
          <span>Active: <strong>{categories.filter(c => c.status === 'active').length}</strong></span>
          <span>Inactive: <strong>{categories.filter(c => c.status === 'inactive').length}</strong></span>
        </div>
      </div>

      {/* Empty State */}
      {filteredCategories.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
          <FolderOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No Categories Found</h3>
          <p className="text-gray-600 mb-6">
            {searchTerm || statusFilter !== 'all' 
              ? 'Try adjusting your filters'
              : 'Get started by creating your first category'}
          </p>
          {!searchTerm && statusFilter === 'all' && (
            <button
              onClick={() => navigate('/shop/categories/new')}
              className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              <Plus className="w-5 h-5" />
              Add First Category
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Grid View */}
          {viewMode === 'grid' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredCategories.map(category => (
                <div
                  key={category._id}
                  className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition group"
                >
                  {/* Category Image */}
                  <div className="relative h-48 bg-gray-100">
                    <CategoryImage
                      src={resolveImageUrl(category.image)}
                      alt={category.name}
                      className="w-full h-full object-cover"
                      fallback={
                        <div className="w-full h-full flex items-center justify-center">
                          <ImageIcon className="w-16 h-16 text-gray-300" />
                        </div>
                      }
                    />

                    {/* Status Badge */}
                    <div className="absolute top-3 right-3">
                      <span
                        className={`px-2 py-1 text-xs font-semibold rounded ${
                          category.status === 'active'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {category.status === 'active' ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>

                  {/* Category Info */}
                  <div className="p-4">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      {category.name}
                    </h3>
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                      {category.description || 'No description'}
                    </p>

                    {/* Product Count */}
                    <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
                      <Package className="w-4 h-4" />
                      <span>{category.productCount || 0} products</span>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => navigate(`/shop/categories/${category._id}`)}
                        className="flex-1 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm font-medium flex items-center justify-center gap-2"
                      >
                        <Edit className="w-4 h-4" />
                        Edit
                      </button>
                      
                      <button
                        onClick={() => toggleStatus(category)}
                        className={`px-3 py-2 rounded-lg transition text-sm font-medium ${
                          category.status === 'active'
                            ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            : 'bg-green-100 text-green-700 hover:bg-green-200'
                        }`}
                        title={category.status === 'active' ? 'Deactivate' : 'Activate'}
                      >
                        {category.status === 'active' ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>

                      <button
                        onClick={() => handleDelete(category._id, category.name)}
                        className="px-3 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition text-sm font-medium"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* List View */}
          {viewMode === 'list' && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Category
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Description
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Products
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredCategories.map(category => (
                    <tr key={category._id} className="hover:bg-gray-50 transition">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <CategoryImage
                            src={resolveImageUrl(category.image)}
                            alt={category.name}
                            className="w-12 h-12 rounded object-cover"
                            fallback={
                              <div className="w-12 h-12 rounded bg-gray-100 flex items-center justify-center">
                                <ImageIcon className="w-6 h-6 text-gray-400" />
                              </div>
                            }
                          />
                          <div>
                            <div className="font-semibold text-gray-900">{category.name}</div>
                            <div className="text-sm text-gray-500">{category.slug}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-gray-600 line-clamp-2 max-w-md">
                          {category.description || 'No description'}
                        </p>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Package className="w-4 h-4" />
                          <span>{category.productCount || 0}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-semibold rounded ${
                            category.status === 'active'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {category.status === 'active' ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => navigate(`/shop/categories/${category._id}`)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                            title="Edit"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          
                          <button
                            onClick={() => toggleStatus(category)}
                            className={`p-2 rounded-lg transition ${
                              category.status === 'active'
                                ? 'text-gray-600 hover:bg-gray-50'
                                : 'text-green-600 hover:bg-green-50'
                            }`}
                            title={category.status === 'active' ? 'Deactivate' : 'Activate'}
                          >
                            {category.status === 'active' ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>

                          <button
                            onClick={() => handleDelete(category._id, category.name)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
};

// Renders an <img> with a graceful fallback when the URL is missing or the
// image fails to load. Prevents the "blank square" that plain onError-hide
// leaves behind for broken SVG / PNG uploads.
const CategoryImage = ({ src, alt, className, fallback }) => {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  if (!src || failed) return fallback || null;
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setFailed(true)}
    />
  );
};

export default AllCategories;
