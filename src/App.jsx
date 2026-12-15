import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { MessageCircle, ClipboardList, FileText, ArrowRight } from 'lucide-react';
import { companyInfo as defaultCompanyInfo, initialBrandCategories } from './data/brandCategories';
import { defaultCustomers, defaultAdmins, defaultQuotation } from './data/defaults';
import { masterCatalog, isExcludedProduct } from './data/catalog';
import {
  supabase,
  isSupabaseConfigured,
  extractImageMeta,
  mapSupabaseRow,
  fetchAllSupabaseProducts
} from './services/supabaseClient';
import {
  resolveProductImage,
  doesProductMatchCategory,
  isStaleCategoryImage,
  resolveCategoryImage
} from './utils/productHelpers';
import Header from './components/Header';
import Navbar from './components/Navbar';
import HeroCarousel from './components/HeroCarousel';
import TrustStrip from './components/TrustStrip';
import ShopByCategory from './components/ShopByCategory';
import FeaturedProductsStrip from './components/FeaturedProductsStrip';
import BrandShowcases from './components/BrandShowcases';
import BrandCatalogPage from './components/BrandCatalogPage';
import CatalogListingPage from './components/CatalogListingPage';
import ProductDetailPage from './components/ProductDetailPage';
import QuotationCartPage from './components/QuotationCartPage';
import WishlistPage from './components/WishlistPage';
import RfqPage from './components/RfqPage';
import CustomerAccountPage from './components/CustomerAccountPage';
import AboutPage from './components/AboutPage';
import Footer from './components/Footer';
import AuthModal from './components/AuthModal';
import AdminPortal from './components/AdminPortal';
import SuperAdminPortal from './components/SuperAdminPortal';
import ToastContainer from './components/ToastContainer';

const BRAND_DISPLAY_NAMES = {
  lapp: 'Lapp',
  eaton: 'Eaton',
  partex: 'Partex',
  mennekes: 'Mennekes',
  allied: 'Allied Products'
};

const resolveBrandKeyFromName = (makeName = '') => {
  const lower = makeName.toLowerCase();
  if (lower.includes('lapp')) return 'lapp';
  if (lower.includes('eaton')) return 'eaton';
  if (lower.includes('partex')) return 'partex';
  if (lower.includes('mennekes')) return 'mennekes';
  if (lower.includes('allied')) return 'allied';
  return null;
};

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [activeBrandCategory, setActiveBrandCategory] = useState(null);
  const [activeBrandSeries, setActiveBrandSeries] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isQuotationCartOpen, setIsQuotationCartOpen] = useState(false);
  const [isAdminPortalOpen, setIsAdminPortalOpen] = useState(false);
  const [isSuperAdminPortalOpen, setIsSuperAdminPortalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authInitialView, setAuthInitialView] = useState('register');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [customers, setCustomers] = useState(() => {
    const raw = localStorage.getItem('skc_customers');
    return raw ? JSON.parse(raw) : defaultCustomers;
  });

  const [admins, setAdmins] = useState(() => {
    const raw = localStorage.getItem('skc_admins');
    return raw ? JSON.parse(raw) : defaultAdmins;
  });

  const [currentUser, setCurrentUser] = useState(() => {
    if (localStorage.getItem('skc_current_admin')) return null;
    const raw = localStorage.getItem('skc_current_user');
    return raw ? JSON.parse(raw) : defaultCustomers[0];
  });

  const [currentAdmin, setCurrentAdmin] = useState(() => {
    const raw = localStorage.getItem('skc_current_admin');
    return raw ? JSON.parse(raw) : null;
  });

  const [products, setProducts] = useState(() => {
    const raw = localStorage.getItem('skc_products');
    if (raw) {
      try {
        const parsed = JSON.parse(raw).filter((p) => !isExcludedProduct(p));
        if (!parsed.some((p) => p.image && p.image.includes('unsplash')) && parsed.length >= 6000) {
          return parsed;
        }
      } catch {
        // fallback to bundled catalog
      }
    }
    return masterCatalog;
  });

  const [brandCategories, setBrandCategories] = useState(() => {
    const raw = localStorage.getItem('skc_brand_categories');
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        Object.keys(parsed).forEach((bKey) => {
          if (!Array.isArray(parsed[bKey])) return;
          parsed[bKey] = parsed[bKey].map((c) => {
            let nextCat = c;
            if (isStaleCategoryImage(bKey, c.id, c.image)) {
              const { image: _staleImg, ...rest } = c;
              nextCat = rest;
            }
            if (bKey === 'lapp') {
              if (nextCat.id === 'data-communication-systems') return { ...nextCat, name: 'Data & Communication' };
              if (nextCat.id === 'domestic-housing-wire') {
                return { ...nextCat, description: 'ISI-marked, PVC-insulated with up to 1100V voltage with Flame Retardant Low Smoke.' };
              }
              if (nextCat.id === 'power-and-control-cables') return { ...nextCat, productsCount: 24 };
            }
            return nextCat;
          });
        });
        return parsed;
      } catch {
        // fallback
      }
    }
    return initialBrandCategories;
  });

  const [companyInfo, setCompanyInfo] = useState(() => {
    const raw = localStorage.getItem('skc_company_info');
    return raw ? JSON.parse(raw) : defaultCompanyInfo;
  });

  const [quotationData, setQuotationData] = useState(() => {
    const raw = localStorage.getItem('skc_quotation');
    return raw ? JSON.parse(raw) : defaultQuotation;
  });

  const [quotations, setQuotations] = useState(() => {
    const raw = localStorage.getItem('skc_quotations');
    return raw ? JSON.parse(raw) : [defaultQuotation];
  });

  const [wishlistIds, setWishlistIds] = useState(() => {
    try {
      const raw = localStorage.getItem('skc_wishlist');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [recentlyViewedIds, setRecentlyViewedIds] = useState(() => {
    try {
      const raw = localStorage.getItem('skc_recent');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [rfqs, setRfqs] = useState(() => {
    try {
      const raw = localStorage.getItem('skc_rfqs');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [rfqPrefill, setRfqPrefill] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [submittedSearchQuery, setSubmittedSearchQuery] = useState('');
  const [searchBrandScope, setSearchBrandScope] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((text, type = 'success', actionLabel = '') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-2), { id, text, type, actionLabel }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    const syncHash = () => {
      const hash = window.location.hash.toLowerCase();
      if (hash === '#admin') {
        if (currentAdmin) {
          setIsAdminPortalOpen(true);
          setIsSuperAdminPortalOpen(false);
        } else {
          setAuthInitialView('admin_login');
          setIsAuthModalOpen(true);
        }
      } else if (hash === '#superadmin') {
        if (!currentAdmin || currentAdmin.role !== 'super_admin') {
          setAuthInitialView('super_admin_login');
          setIsAuthModalOpen(true);
        } else {
          setIsSuperAdminPortalOpen(true);
          setIsAdminPortalOpen(false);
        }
      }
    };
    syncHash();
    window.addEventListener('hashchange', syncHash);

    const onKeyDown = (e) => {
      if (e.ctrlKey && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
        e.preventDefault();
        setAuthInitialView('admin_login');
        setIsAuthModalOpen(true);
      } else if (e.ctrlKey && e.shiftKey && (e.key === 'S' || e.key === 's')) {
        e.preventDefault();
        setAuthInitialView('super_admin_login');
        setIsAuthModalOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('hashchange', syncHash);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [currentAdmin]);

  useEffect(() => {
    localStorage.setItem('skc_customers', JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem('skc_admins', JSON.stringify(admins));
  }, [admins]);

  useEffect(() => {
    if (currentUser) localStorage.setItem('skc_current_user', JSON.stringify(currentUser));
    else localStorage.removeItem('skc_current_user');
  }, [currentUser]);

  useEffect(() => {
    if (currentAdmin) localStorage.setItem('skc_current_admin', JSON.stringify(currentAdmin));
    else localStorage.removeItem('skc_current_admin');
  }, [currentAdmin]);

  useEffect(() => {
    try {
      localStorage.setItem('skc_wishlist', JSON.stringify(wishlistIds));
    } catch {
      // ignore
    }
  }, [wishlistIds]);

  useEffect(() => {
    try {
      localStorage.setItem('skc_recent', JSON.stringify(recentlyViewedIds));
    } catch {
      // ignore
    }
  }, [recentlyViewedIds]);

  useEffect(() => {
    try {
      localStorage.setItem('skc_rfqs', JSON.stringify(rfqs));
    } catch {
      // ignore
    }
  }, [rfqs]);

  useEffect(() => {
    if (!(isSupabaseConfigured || products.length > 500)) {
      try {
        localStorage.setItem('skc_products', JSON.stringify(products));
      } catch {
        // ignore storage quota errors
      }
    }
  }, [products]);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return undefined;
    let cancelled = false;

    (async () => {
      try {
        const fetched = await fetchAllSupabaseProducts();
        if (!cancelled && fetched.length > 0) {
          setProducts(fetched.filter((p) => !isExcludedProduct(p)));
        }
        const { data: catRows, error } = await supabase
          .from('make_group')
          .select('*')
          .order('display_order', { ascending: true });
        if (!cancelled && !error && Array.isArray(catRows) && catRows.length > 0) {
          setBrandCategories((prev) => {
            const next = { ...prev };
            catRows.forEach((row) => {
              const brandKey = resolveBrandKeyFromName(row.make_name || '');
              if (!brandKey || !Array.isArray(next[brandKey])) return;
              const { image, hasExplicitImage } = extractImageMeta(row);
              next[brandKey] = next[brandKey].map((cat) => {
                if (cat.id !== row.slug && cat.name?.toLowerCase() !== row.group_name?.toLowerCase()) return cat;
                const nextImage =
                  hasExplicitImage && !isStaleCategoryImage(brandKey, cat.id, image)
                    ? image
                    : isStaleCategoryImage(brandKey, cat.id, cat.image)
                      ? undefined
                      : cat.image;
                return { ...cat, description: row.description || cat.description, image: nextImage };
              });
            });
            return next;
          });
        }
      } catch (err) {
        console.warn('Supabase catalog load failed, using local fallback:', err?.message || err);
      }
    })();

    const channel = supabase
      .channel('skc-live-catalog')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, (payload) => {
        if (payload.eventType === 'INSERT' && payload.new) {
          const mapped = mapSupabaseRow(payload.new);
          if (isExcludedProduct(mapped)) return;
          setProducts((prev) =>
            prev.some((p) => p.partNo === mapped.partNo)
              ? prev.map((p) => (p.partNo === mapped.partNo ? mapped : p))
              : [mapped, ...prev]
          );
        } else if (payload.eventType === 'UPDATE' && payload.new) {
          const mapped = mapSupabaseRow(payload.new);
          if (isExcludedProduct(mapped)) {
            setProducts((prev) => prev.filter((p) => p.partNo !== mapped.partNo && p.slNo !== mapped.slNo));
            return;
          }
          setProducts((prev) => prev.map((p) => (p.partNo === mapped.partNo || p.slNo === mapped.slNo ? mapped : p)));
        } else if (payload.eventType === 'DELETE' && payload.old) {
          const oldPart = payload.old.part_no;
          const oldSl = payload.old.sl_no;
          setProducts((prev) => prev.filter((p) => p.partNo !== oldPart && p.slNo !== oldSl));
        }
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'make_group' }, (payload) => {
        const row = payload.new;
        if (!row) return;
        const brandKey = resolveBrandKeyFromName(row.make_name || '');
        if (!brandKey) return;
        const { image, hasExplicitImage } = extractImageMeta(row);
        setBrandCategories((prev) =>
          Array.isArray(prev[brandKey])
            ? {
                ...prev,
                [brandKey]: prev[brandKey].map((cat) => {
                  if (cat.id !== row.slug && cat.name?.toLowerCase() !== row.group_name?.toLowerCase()) return cat;
                  const nextImage =
                    hasExplicitImage && !isStaleCategoryImage(brandKey, cat.id, image)
                      ? image
                      : isStaleCategoryImage(brandKey, cat.id, cat.image)
                        ? undefined
                        : cat.image;
                  return { ...cat, description: row.description || cat.description, image: nextImage };
                })
              }
            : prev
        );
      })
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('skc_quotation', JSON.stringify(quotationData));
  }, [quotationData]);

  useEffect(() => {
    localStorage.setItem('skc_quotations', JSON.stringify(quotations));
  }, [quotations]);

  useEffect(() => {
    localStorage.setItem('skc_brand_categories', JSON.stringify(brandCategories));
  }, [brandCategories]);

  useEffect(() => {
    localStorage.setItem('skc_company_info', JSON.stringify(companyInfo));
  }, [companyInfo]);

  const handleRegisterCustomer = (newCust) => {
    setCustomers((prev) => [...prev, newCust]);
    setCurrentUser(newCust);
  };

  const handleLoginCustomer = (cust) => {
    setCurrentUser(cust);
    setCurrentAdmin(null);
    showToast(`Signed in as ${cust.companyName}`, 'success');
  };

  const handleLoginAdmin = (adm) => {
    setCurrentAdmin(adm);
    setCurrentUser(null);
    if (adm.role === 'super_admin') {
      setIsSuperAdminPortalOpen(true);
      setIsAdminPortalOpen(false);
    } else {
      setIsAdminPortalOpen(true);
      setIsSuperAdminPortalOpen(false);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentAdmin(null);
    setIsAdminPortalOpen(false);
    setIsSuperAdminPortalOpen(false);
    window.location.hash = '';
    showToast('Logged out', 'info');
  };

  const handleSetPassword = (custId) => {
    setCustomers((prev) => prev.map((c) => (c.id === custId ? { ...c, hasPassword: true } : c)));
  };

  const handleAddAdmin = (adm) => {
    setAdmins((prev) => [...prev, adm]);
  };

  const handleAddProduct = async (prod) => {
    setProducts((prev) => [prod, ...prev]);
    if (isSupabaseConfigured && supabase) {
      await supabase.from('products').upsert(
        {
          make: prod.make,
          make_group: prod.makeGroup,
          product_group: prod.productGroup || prod.makeGroup,
          part_no: prod.partNo,
          description: prod.title,
          core: prod.core || null,
          protective: prod.protective || null,
          cross_section: prod.crossSection || null,
          colour: prod.colour || null,
          list_price: Number(prod.listPrice || 0),
          price_on_request: Boolean(prod.priceOnRequest),
          uom: prod.uom || 'M',
          discount: Number(prod.discount || 0),
          product_image: prod.image || '/assets/products/lapp_1.png',
          images: prod.image || '/assets/products/lapp_1.png',
          moq: Number(prod.moq || 100),
          stock_status: prod.stockStatus || 'Ex-Stock'
        },
        { onConflict: 'part_no' }
      );
    }
  };

  const handleUpdateProduct = async (prodId, changes) => {
    const existing = products.find((p) => p.id === prodId);
    setProducts((prev) => prev.map((p) => (p.id === prodId ? { ...p, ...changes } : p)));
    if (isSupabaseConfigured && supabase && existing?.partNo) {
      const dbPatch = {};
      if (changes.title !== undefined) dbPatch.description = changes.title;
      if (changes.listPrice !== undefined) dbPatch.list_price = Number(changes.listPrice || 0);
      if (changes.discount !== undefined) dbPatch.discount = Number(changes.discount || 0);
      if (changes.stockStatus !== undefined) dbPatch.stock_status = changes.stockStatus;
      if (changes.image !== undefined) {
        dbPatch.product_image = changes.image;
        dbPatch.images = changes.image;
      }
      if (Object.keys(dbPatch).length > 0) {
        await supabase.from('products').update(dbPatch).eq('part_no', existing.partNo);
      }
    }
  };

  const handleBulkUpdateProducts = async (entries) => {
    const succeeded = [];
    const failures = [];
    let cursor = 0;
    const workers = Math.min(4, entries.length);

    const runWorker = async () => {
      while (cursor < entries.length) {
        const idx = cursor++;
        const { id, changes } = entries[idx];
        const target = products.find((p) => p.id === id);
        try {
          if (!target) throw new Error('Product is no longer in the catalogue.');
          if (isSupabaseConfigured && supabase) {
            if (!target.partNo) throw new Error('Product is missing its Part No.');
            const dbPatch = {};
            if (changes.title !== undefined) dbPatch.description = changes.title;
            if (changes.listPrice !== undefined) dbPatch.list_price = Number(changes.listPrice);
            if (changes.discount !== undefined) dbPatch.discount = Number(changes.discount);
            if (changes.priceOnRequest !== undefined) dbPatch.price_on_request = Boolean(changes.priceOnRequest);
            if (changes.stockStatus !== undefined) dbPatch.stock_status = changes.stockStatus;
            if (changes.image !== undefined) {
              dbPatch.product_image = changes.image;
              dbPatch.images = changes.image;
            }
            if (Object.keys(dbPatch).length > 0) {
              const { data, error } = await supabase.from('products').update(dbPatch).eq('part_no', target.partNo).select('part_no');
              if (error) throw error;
              if (!data || data.length === 0) throw new Error('No matching database product was updated.');
            }
          }
          succeeded.push({ id, changes });
        } catch (err) {
          failures.push({ id, partNo: target?.partNo || id, message: err.message || 'Update failed.' });
        }
      }
    };

    await Promise.all(Array.from({ length: workers }, runWorker));

    if (succeeded.length > 0) {
      const patchMap = new Map(succeeded.map(({ id, changes }) => [id, changes]));
      setProducts((prev) => prev.map((p) => (patchMap.has(p.id) ? { ...p, ...patchMap.get(p.id) } : p)));
    }

    return {
      updated: succeeded.length,
      failures,
      persisted: Boolean(isSupabaseConfigured && supabase)
    };
  };

  const handleDeleteProduct = async (prodId) => {
    const existing = products.find((p) => p.id === prodId);
    setProducts((prev) => prev.filter((p) => p.id !== prodId));
    if (isSupabaseConfigured && supabase && existing?.partNo) {
      await supabase.from('products').delete().eq('part_no', existing.partNo);
    }
  };

  const handleAddCategory = async (brandKey, newCat) => {
    setBrandCategories((prev) => ({ ...prev, [brandKey]: [...(prev[brandKey] || []), newCat] }));
    if (isSupabaseConfigured && supabase) {
      const makeName = BRAND_DISPLAY_NAMES[brandKey] || brandKey;
      const { data: makeRow } = await supabase
        .from('make')
        .select('id, company_name')
        .ilike('company_name', makeName)
        .maybeSingle();
      if (makeRow) {
        const catImage = resolveCategoryImage(brandKey, newCat);
        await supabase.from('make_group').upsert(
          {
            make_id: makeRow.id,
            make_name: makeRow.company_name,
            group_name: newCat.name,
            slug: newCat.id,
            description: newCat.description || '',
            image_url: catImage,
            images: catImage
          },
          { onConflict: 'make_id,slug' }
        );
      }
    }
  };

  const handleUpdateCategory = async (brandKey, catId, changes) => {
    setBrandCategories((prev) => ({
      ...prev,
      [brandKey]: (prev[brandKey] || []).map((c) => (c.id === catId ? { ...c, ...changes } : c))
    }));
    if (isSupabaseConfigured && supabase) {
      const makeName = BRAND_DISPLAY_NAMES[brandKey] || brandKey;
      const dbPatch = {};
      if (changes.name !== undefined) dbPatch.group_name = changes.name;
      if (changes.description !== undefined) dbPatch.description = changes.description;
      if (changes.image !== undefined) {
        dbPatch.image_url = changes.image;
        dbPatch.images = changes.image;
      }
      if (Object.keys(dbPatch).length > 0) {
        await supabase.from('make_group').update(dbPatch).eq('slug', catId).ilike('make_name', makeName);
      }
    }
  };

  const handleDeleteCategory = async (brandKey, catId) => {
    setBrandCategories((prev) => ({
      ...prev,
      [brandKey]: (prev[brandKey] || []).filter((c) => c.id !== catId)
    }));
    if (isSupabaseConfigured && supabase) {
      const makeName = BRAND_DISPLAY_NAMES[brandKey] || brandKey;
      await supabase.from('make_group').delete().eq('slug', catId).ilike('make_name', makeName);
    }
  };

  const handleAddCustomer = (cust) => setCustomers((prev) => [...prev, cust]);
  const handleUpdateCustomer = (custId, changes) =>
    setCustomers((prev) => prev.map((c) => (c.id === custId ? { ...c, ...changes } : c)));
  const handleDeleteCustomer = (custId) => setCustomers((prev) => prev.filter((c) => c.id !== custId));

  const handleAddQuotation = (q) => setQuotations((prev) => [q, ...prev]);
  const handleUpdateQuotationStatus = (qNo, status) => {
    setQuotationData((prev) => (prev.quotationNo === qNo ? { ...prev, status } : prev));
    setQuotations((prev) => prev.map((q) => (q.quotationNo === qNo ? { ...q, status } : q)));
  };
  const handleDeleteQuotation = (qNo) => setQuotations((prev) => prev.filter((q) => q.quotationNo !== qNo));
  const handleUpdateQuotation = (updatedQuote) => {
    setQuotationData(updatedQuote);
    setQuotations((prev) =>
      prev.some((q) => q.quotationNo === updatedQuote.quotationNo)
        ? prev.map((q) => (q.quotationNo === updatedQuote.quotationNo ? updatedQuote : q))
        : [updatedQuote, ...prev]
    );
  };
  const handleUpdateCompanyInfo = (changes) => setCompanyInfo((prev) => ({ ...prev, ...changes }));

  const handleAddToCart = (item, explicitQty) => {
    if (!currentUser && !currentAdmin) {
      setAuthInitialView('register');
      setIsAuthModalOpen(true);
      showToast('Please register or sign in to add items to your quotation.', 'info');
      return;
    }
    const qty = explicitQty || item.quantity || item.moq || 100;
    const discountPct = item.discount ?? 0;
    const price = item.listPrice;
    const existingIdx = quotationData.items.findIndex((x) => x.partNo === item.partNo);
    const nextItems = [...quotationData.items];
    if (existingIdx >= 0) {
      nextItems[existingIdx] = { ...nextItems[existingIdx], req: nextItems[existingIdx].req + qty };
    } else {
      nextItems.push({
        slNo: quotationData.items.length + 1,
        partNo: item.partNo,
        image: resolveProductImage(item),
        description: item.title,
        moq: item.moq || 1,
        req: qty,
        price,
        discountPct,
        stockStatus: item.stockStatus || 'Ex-Stock',
        isAir: false,
        airPerUnit: 0,
        airFreightAmt: 0,
        airLeadTime: 'By air 3-4 week'
      });
    }
    handleUpdateQuotation({ ...quotationData, items: nextItems });
    showToast(`Added ${item.partNo} (${qty} ${item.uom || 'M'}) to Quotation`, 'success', 'Open Quotation');
  };

  const handleBuyNow = (item) => {
    handleAddToCart(item, item.quantity);
    if (currentUser || currentAdmin) {
      setIsQuotationCartOpen(true);
    }
  };

  const handleToggleWishlist = (item) => {
    const key = item?.partNo || item?.id;
    if (!key) return;
    setWishlistIds((prev) => {
      if (prev.includes(key)) {
        showToast(`Removed ${key} from Wishlist`, 'info');
        return prev.filter((x) => x !== key);
      }
      showToast(`Saved ${key} to Wishlist`, 'success');
      return [key, ...prev];
    });
  };

  const handleSubmitRfq = (payload) => {
    const rec = {
      ...payload,
      id: `SKC-RFQ-${Math.floor(100000 + Math.random() * 900000)}`,
      createdAt: new Date().toLocaleString('en-IN')
    };
    setRfqs((prev) => [rec, ...prev]);
    showToast(`Bulk RFQ ${rec.id} recorded`, 'success');
    return rec;
  };

  const handleSelectTab = (tabId) => {
    if (tabId === 'admin') {
      setIsAdminPortalOpen(true);
      setIsSuperAdminPortalOpen(false);
      setIsQuotationCartOpen(false);
      setSelectedProduct(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setActiveTab(tabId);
    setActiveBrandCategory(null);
    setActiveBrandSeries(null);
    setSelectedProduct(null);
    setIsQuotationCartOpen(false);
    setIsAdminPortalOpen(false);
    setIsSuperAdminPortalOpen(false);
    if (tabId === 'catalogue') {
      setSubmittedSearchQuery('');
      setSearchBrandScope('all');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCategory = (brandId, catIdOrName, seriesName = null) => {
    const cats = brandCategories?.[brandId] || [];
    const matchedCat =
      cats.find((c) => c.id === catIdOrName) ||
      cats.find((c) => c.name?.toLowerCase() === String(catIdOrName || '').toLowerCase());
    setActiveTab(brandId);
    setActiveBrandCategory(matchedCat?.id || catIdOrName || null);
    setActiveBrandSeries(seriesName || null);
    setSelectedProduct(null);
    setIsQuotationCartOpen(false);
    setIsAdminPortalOpen(false);
    setIsSuperAdminPortalOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectProduct = (prod) => {
    setSelectedProduct(prod);
    setIsQuotationCartOpen(false);
    if (prod?.partNo || prod?.id) {
      const key = prod.partNo || prod.id;
      setRecentlyViewedIds((prev) => [key, ...prev.filter((k) => k !== key)].slice(0, 12));
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitSearch = (query, brandScope = 'all') => {
    setSubmittedSearchQuery(query || '');
    setSearchBrandScope(brandScope || 'all');
    setActiveTab('catalogue');
    setSelectedProduct(null);
    setIsQuotationCartOpen(false);
    setIsAdminPortalOpen(false);
    setIsSuperAdminPortalOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenRfq = (prefillData = null) => {
    setRfqPrefill(prefillData);
    setActiveTab('rfq');
    setSelectedProduct(null);
    setIsQuotationCartOpen(false);
    setIsAdminPortalOpen(false);
    setIsSuperAdminPortalOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isPoppingRef = useRef(false);
  const didMountRef = useRef(false);
  const productsRef = useRef(products);
  productsRef.current = products;

  useEffect(() => {
    const onPopState = (e) => {
      const state = e.state || {
        activeTab: 'home',
        activeBrandCategory: null,
        selectedProductId: null,
        isQuotationCartOpen: false,
        submittedSearchQuery: ''
      };
      isPoppingRef.current = true;
      setIsQuotationCartOpen(Boolean(state.isQuotationCartOpen));
      setSelectedProduct((state.selectedProductId && productsRef.current.find((p) => p.id === state.selectedProductId)) || null);
      setActiveBrandCategory(state.activeBrandCategory || null);
      setSubmittedSearchQuery(state.submittedSearchQuery || '');
      setActiveTab(state.activeTab || 'home');
      setIsAdminPortalOpen(false);
      setIsSuperAdminPortalOpen(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const navState = {
      activeTab,
      activeBrandCategory,
      selectedProductId: selectedProduct?.id || null,
      isQuotationCartOpen,
      submittedSearchQuery
    };
    if (!didMountRef.current) {
      didMountRef.current = true;
      window.history.replaceState(navState, '');
      return;
    }
    if (isPoppingRef.current) {
      isPoppingRef.current = false;
      return;
    }
    const curr = window.history.state;
    if (
      curr &&
      curr.activeTab === navState.activeTab &&
      curr.activeBrandCategory === navState.activeBrandCategory &&
      curr.selectedProductId === navState.selectedProductId &&
      curr.isQuotationCartOpen === navState.isQuotationCartOpen &&
      curr.submittedSearchQuery === navState.submittedSearchQuery
    ) {
      return;
    }
    window.history.pushState(navState, '');
  }, [activeTab, activeBrandCategory, selectedProduct, isQuotationCartOpen, submittedSearchQuery]);

  // Featured & recently viewed real catalog products for Homepage carousels
  const featuredProducts = useMemo(() => {
    const picks = [];
    const seen = new Set();
    const targetBrands = ['lapp', 'eaton', 'partex', 'mennekes', 'allied'];
    for (const bId of targetBrands) {
      const bItems = products.filter((p) => resolveBrandKeyFromName(p.make) === bId);
      let added = 0;
      for (const item of bItems) {
        if (!seen.has(item.partNo) && added < 3) {
          seen.add(item.partNo);
          picks.push(item);
          added++;
        }
      }
    }
    return picks;
  }, [products]);

  const productByKey = useMemo(() => {
    const map = new Map();
    for (const p of products) {
      if (p.partNo) map.set(p.partNo, p);
      if (p.id) map.set(p.id, p);
    }
    return map;
  }, [products]);

  const wishlistProducts = useMemo(
    () => wishlistIds.map((id) => productByKey.get(id)).filter(Boolean),
    [wishlistIds, productByKey]
  );

  const recentlyViewedProducts = useMemo(
    () => recentlyViewedIds.map((id) => productByKey.get(id)).filter(Boolean),
    [recentlyViewedIds, productByKey]
  );

  const cartCount = quotationData.items.length;
  const cartTotal =
    quotationData.items.reduce((acc, item) => acc + item.price * (1 - item.discountPct / 100) * item.req, 0) * 1.18;

  const primaryPhone = companyInfo?.phones?.[0] || '9886058511';

  let mainView;
  if (isSuperAdminPortalOpen && currentAdmin && currentAdmin.role === 'super_admin') {
    mainView = (
      <SuperAdminPortal
        superAdminUser={currentAdmin}
        admins={admins}
        onAddAdmin={handleAddAdmin}
        customers={customers}
        products={products}
        quotations={quotations}
        onClose={() => {
          setIsSuperAdminPortalOpen(false);
          window.location.hash = '';
        }}
        onLogout={handleLogout}
      />
    );
  } else if (isAdminPortalOpen) {
    mainView = (
      <AdminPortal
        adminUser={currentAdmin}
        onLoginAdmin={handleLoginAdmin}
        products={products}
        onAddProduct={handleAddProduct}
        onUpdateProduct={handleUpdateProduct}
        onBulkUpdateProducts={handleBulkUpdateProducts}
        onDeleteProduct={handleDeleteProduct}
        categories={brandCategories}
        onAddCategory={handleAddCategory}
        onUpdateCategory={handleUpdateCategory}
        onDeleteCategory={handleDeleteCategory}
        customers={customers}
        onAddCustomer={handleAddCustomer}
        onUpdateCustomer={handleUpdateCustomer}
        onDeleteCustomer={handleDeleteCustomer}
        quotations={quotations}
        onAddQuotation={handleAddQuotation}
        onUpdateQuotationStatus={handleUpdateQuotationStatus}
        onDeleteQuotation={handleDeleteQuotation}
        companyInfo={companyInfo}
        onUpdateCompanyInfo={handleUpdateCompanyInfo}
        onClose={() => {
          setIsAdminPortalOpen(false);
          window.location.hash = '';
        }}
        onLogout={handleLogout}
      />
    );
  } else if (isQuotationCartOpen) {
    mainView = (
      <QuotationCartPage
        quotationData={quotationData}
        products={products}
        onUpdateQuotation={handleUpdateQuotation}
        onBackToShopping={() => setIsQuotationCartOpen(false)}
        onSelectProduct={handleSelectProduct}
        currentUser={currentUser}
        onOpenAuth={(v) => {
          setAuthInitialView(v);
          setIsAuthModalOpen(true);
        }}
        onNotify={showToast}
        companyInfo={companyInfo}
      />
    );
  } else if (selectedProduct) {
    mainView = (
      <ProductDetailPage
        product={selectedProduct}
        products={products}
        onAddToCart={handleAddToCart}
        onBuyNow={handleBuyNow}
        onBackToCatalog={() => setSelectedProduct(null)}
        onNavigateHome={() => handleSelectTab('home')}
        onNavigateBrand={(bId) => handleSelectTab(bId)}
        onNavigateCategory={(bId, catName) => handleSelectCategory(bId, catName)}
        onSelectProduct={handleSelectProduct}
        onOpenRfq={handleOpenRfq}
        wishlistIds={wishlistIds}
        onToggleWishlist={handleToggleWishlist}
        onNotify={showToast}
      />
    );
  } else if (activeTab === 'catalogue') {
    mainView = (
      <CatalogListingPage
        products={products}
        initialQuery={submittedSearchQuery}
        initialBrandFilter={searchBrandScope}
        onBackHome={() => handleSelectTab('home')}
        onSelectBrand={(bId) => handleSelectTab(bId)}
        onSelectProduct={handleSelectProduct}
        onAddToCart={handleAddToCart}
        wishlistIds={wishlistIds}
        onToggleWishlist={handleToggleWishlist}
      />
    );
  } else if (['lapp', 'eaton', 'partex', 'mennekes', 'allied'].includes(activeTab)) {
    mainView = (
      <BrandCatalogPage
        brandId={activeTab}
        activeCategory={activeBrandCategory}
        initialSeries={activeBrandSeries}
        onSelectCategory={(catId) => {
          setActiveBrandCategory(catId);
          setActiveBrandSeries(null);
        }}
        onAddToCart={handleAddToCart}
        onSelectProduct={handleSelectProduct}
        wishlistIds={wishlistIds}
        onToggleWishlist={handleToggleWishlist}
        onNotify={showToast}
        products={products}
        brandCategories={brandCategories}
      />
    );
  } else if (activeTab === 'wishlist') {
    mainView = (
      <WishlistPage
        wishlistProducts={wishlistProducts}
        onSelectProduct={handleSelectProduct}
        onAddToCart={handleAddToCart}
        onToggleWishlist={handleToggleWishlist}
        onBrowseCatalog={() => handleSelectTab('catalogue')}
      />
    );
  } else if (activeTab === 'rfq') {
    mainView = (
      <RfqPage
        prefill={rfqPrefill}
        currentUser={currentUser}
        rfqs={rfqs}
        onSubmitRfq={handleSubmitRfq}
        onBackHome={() => handleSelectTab('home')}
        companyInfo={companyInfo}
      />
    );
  } else if (activeTab === 'account') {
    mainView = (
      <CustomerAccountPage
        currentUser={currentUser}
        quotations={quotations}
        rfqs={rfqs}
        wishlistCount={wishlistProducts.length}
        onOpenAuth={(v) => {
          setAuthInitialView(v);
          setIsAuthModalOpen(true);
        }}
        onOpenQuotation={() => setIsQuotationCartOpen(true)}
        onSelectQuotation={(q) => {
          setQuotationData(q);
          setIsQuotationCartOpen(true);
        }}
        onOpenWishlist={() => handleSelectTab('wishlist')}
        onOpenRfq={() => handleOpenRfq()}
      />
    );
  } else if (activeTab === 'about') {
    mainView = <AboutPage />;
  } else {
    mainView = (
      <div className="space-y-2 bg-[#efeff4] pb-4">
        <HeroCarousel
          brandCategories={brandCategories}
          products={products}
          onExploreBrand={(b) => handleSelectTab(b)}
          onSelectCategory={(b, catId) => handleSelectCategory(b, catId)}
          onOpenQuote={() => setIsQuotationCartOpen(true)}
        />

        {/* Three-Column Siddhi Kabel B2B Utility Banner Strip (Moglix Style) */}
        <div className="max-w-[1440px] mx-auto w-full px-3 md:px-5 pt-2">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <a
              href={`https://wa.me/91${primaryPhone}?text=${encodeURIComponent(
                'Hello Siddhi Kabel, I need assistance selecting industrial cables / switchgear.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="ecom-card card-sheen bg-gradient-to-br from-[#effdf2] via-[#fafffb] to-[#e5f9ea] border-[#c4eccb] border-t-[3px] border-t-[#16a34a] px-4 py-3.5 flex items-center justify-between gap-3 group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative w-11 h-11 rounded-full bg-white group-hover:bg-[#16a34a] border border-[#bde8c5] group-hover:border-[#16a34a] ring-4 ring-white/75 text-[#0a7205] group-hover:text-white flex items-center justify-center shrink-0 shadow-2xs transition-all duration-200 group-hover:scale-110 group-hover:-rotate-6">
                  <MessageCircle className="w-5 h-5" />
                  <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#16a34a] opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#16a34a] border border-white" />
                  </span>
                </div>
                <div className="min-w-0">
                  <div className="font-heading text-[13.5px] font-bold text-[#1e293b] group-hover:text-[#0a7205] transition-colors truncate">
                    WhatsApp Technical Support
                  </div>
                  <div className="text-[11.5px] text-[#475569] truncate">
                    Live engineer desk · +91 {primaryPhone}
                  </div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#64748b] group-hover:text-[#0a7205] group-hover:translate-x-1 transition-all duration-200 shrink-0" />
            </a>

            <button
              type="button"
              onClick={() => handleOpenRfq()}
              className="ecom-card card-sheen bg-gradient-to-br from-[#fff3f4] via-[#fffafa] to-[#ffe6e8] border-[#f6c8ce] border-t-[3px] border-t-[#d9232d] px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-full bg-white group-hover:bg-[#d9232d] border border-[#f5c2c7] group-hover:border-[#d9232d] ring-4 ring-white/75 text-[#d9232d] group-hover:text-white flex items-center justify-center shrink-0 shadow-2xs transition-all duration-200 group-hover:scale-110 group-hover:-rotate-6">
                  <ClipboardList className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="font-heading text-[13.5px] font-bold text-[#1e293b] group-hover:text-[#d9232d] transition-colors truncate">
                    Submit Bulk Project BOM (RFQ)
                  </div>
                  <div className="text-[11.5px] text-[#475569] truncate">
                    Drum lengths, panel schedules &amp; trade quotes
                  </div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#64748b] group-hover:text-[#d9232d] group-hover:translate-x-1 transition-all duration-200 shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => setIsQuotationCartOpen(true)}
              className="ecom-card card-sheen bg-gradient-to-br from-[#eff6ff] via-[#f9fcff] to-[#e3efff] border-[#c4defa] border-t-[3px] border-t-[#086ac9] px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative w-11 h-11 rounded-full bg-white group-hover:bg-[#086ac9] border border-[#bcd8f8] group-hover:border-[#086ac9] ring-4 ring-white/75 text-[#086ac9] group-hover:text-white flex items-center justify-center shrink-0 shadow-2xs transition-all duration-200 group-hover:scale-110 group-hover:-rotate-6">
                  <FileText className="w-5 h-5" />
                  {cartCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#086ac9] opacity-75" />
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#086ac9] border border-white" />
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <div className="font-heading text-[13.5px] font-bold text-[#1e293b] group-hover:text-[#086ac9] transition-colors truncate">
                    Active Quotation ({cartCount} Items)
                  </div>
                  <div className="text-[11.5px] text-[#475569] truncate">
                    Review prices, save revisions &amp; print GST quote
                  </div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#64748b] group-hover:text-[#086ac9] group-hover:translate-x-1 transition-all duration-200 shrink-0" />
            </button>
          </div>
        </div>

        <ShopByCategory
          onSelectBrand={(b) => handleSelectTab(b)}
          onSelectCategory={(b, catId) => handleSelectCategory(b, catId)}
          onViewAllProducts={() => handleSelectTab('catalogue')}
        />

        <FeaturedProductsStrip
          title="FAST-MOVING ELECTRICALS"
          subtitle="Genuine cables, switchgear, wire markers & industrial connectors across all 5 authorized brands"
          products={featuredProducts}
          wishlistIds={wishlistIds}
          onToggleWishlist={handleToggleWishlist}
          onSelectProduct={handleSelectProduct}
          onAddToCart={handleAddToCart}
          onViewAll={() => handleSelectTab('catalogue')}
          viewAllLabel="VIEW ALL"
        />

        {recentlyViewedProducts.length > 0 && (
          <FeaturedProductsStrip
            title="RECENTLY VIEWED"
            subtitle="Continue comparing technical specifications and adding to your active quotation"
            products={recentlyViewedProducts}
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlist}
            onSelectProduct={handleSelectProduct}
            onAddToCart={handleAddToCart}
          />
        )}

        <BrandShowcases
          products={products}
          brandCategories={brandCategories}
          wishlistIds={wishlistIds}
          onToggleWishlist={handleToggleWishlist}
          onSelectProduct={handleSelectProduct}
          onAddToCart={handleAddToCart}
          onSelectBrand={(b) => handleSelectTab(b)}
          onSelectCategory={(b, catId) => handleSelectCategory(b, catId)}
        />

        <TrustStrip />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[linear-gradient(180deg,#f1f5fb_0%,#f8f2f5_48%,#f0f6fb_100%)]">
      <Header
        cartCount={cartCount}
        cartTotal={cartTotal}
        wishlistCount={wishlistProducts.length}
        onOpenCart={() => setIsQuotationCartOpen(true)}
        onOpenWishlist={() => handleSelectTab('wishlist')}
        onOpenRfq={() => handleOpenRfq()}
        onOpenAccount={() => handleSelectTab('account')}
        onOpenAuth={(v) => {
          setAuthInitialView(v || 'register');
          setIsAuthModalOpen(true);
        }}
        onOpenAdmin={() => {
          if (currentAdmin) {
            setIsAdminPortalOpen(true);
            setIsSuperAdminPortalOpen(false);
          } else {
            setAuthInitialView('admin_login');
            setIsAuthModalOpen(true);
          }
        }}
        onOpenMobileMenu={() => setMobileMenuOpen(true)}
        currentUser={currentUser}
        currentAdmin={currentAdmin}
        onLogout={handleLogout}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onSubmitSearch={handleSubmitSearch}
        selectedCategory={selectedCategory}
        setSelectedCategory={(cat) => {
          setSelectedCategory(cat);
          if (['lapp', 'eaton', 'partex', 'mennekes', 'allied'].includes(cat)) handleSelectTab(cat);
          else if (cat === 'home') handleSelectTab('home');
        }}
        onSelectBrandCategory={(bId, catId) => handleSelectCategory(bId, catId)}
        onSelectProduct={handleSelectProduct}
        products={products}
        brandCategories={brandCategories}
        companyInfo={companyInfo}
      />
      <Navbar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onSelectCategory={(b, catId, seriesName) => handleSelectCategory(b, catId, seriesName)}
        brandCategories={brandCategories}
        products={products}
        currentAdmin={currentAdmin}
        currentUser={currentUser}
        cartCount={cartCount}
        wishlistCount={wishlistProducts.length}
        mobileMenuOpen={mobileMenuOpen}
        onCloseMobileMenu={() => setMobileMenuOpen(false)}
        onOpenCart={() => setIsQuotationCartOpen(true)}
        onOpenWishlist={() => handleSelectTab('wishlist')}
        onOpenAuth={(v) => {
          setAuthInitialView(v || 'register');
          setIsAuthModalOpen(true);
        }}
        companyInfo={companyInfo}
      />
      <div className="flex-1">{mainView}</div>
      <Footer
        onSelectBrand={handleSelectTab}
        onSelectCategory={(b, c) => handleSelectCategory(b, c)}
        companyInfo={companyInfo}
      />
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        initialView={authInitialView}
        customers={customers}
        onRegisterCustomer={handleRegisterCustomer}
        onLoginCustomer={handleLoginCustomer}
        onLoginAdmin={handleLoginAdmin}
        onSetPassword={handleSetPassword}
      />
      <ToastContainer
        toasts={toasts}
        onDismiss={dismissToast}
        onOpenQuotation={() => setIsQuotationCartOpen(true)}
      />
    </div>
  );
}
