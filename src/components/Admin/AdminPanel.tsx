"use client";

import {
  FormEvent,
  InputHTMLAttributes,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import { Tables } from "@/types/supabase";
import { formatPrice, getEffectivePrice, hasDiscount } from "@/utils/price";

type PublishStatus = "Published" | "Draft";
type BannerVariant = "primary" | "secondary";
type AdminSection = "products" | "categories" | "banners";
type Category = Tables<"categories">;
type Banner = Tables<"homepage_banners">;
type Product = Tables<"products"> & {
  categories?: Pick<Category, "id" | "name"> | null;
};
type BannerWithProduct = Banner & {
  products?: Pick<Product, "id" | "title" | "slug"> | null;
};

type ProductForm = {
  id?: string;
  title: string;
  categoryId: string;
  price: string;
  discountedPrice: string;
  imageUrl: string;
  imageUrls: string[];
  isOutOfStock: boolean;
  status: PublishStatus;
};

type CategoryForm = {
  id?: string;
  name: string;
  imageUrl: string;
  sortOrder: string;
  status: PublishStatus;
};

type BannerForm = {
  id?: string;
  title: string;
  subtitle: string;
  eyebrow: string;
  description: string;
  buttonLabel: string;
  buttonUrl: string;
  productId: string;
  imageUrl: string;
  price: string;
  compareAtPrice: string;
  variant: BannerVariant;
  sortOrder: string;
  status: PublishStatus;
};

const emptyProductForm: ProductForm = {
  title: "",
  categoryId: "",
  price: "",
  discountedPrice: "",
  imageUrl: "",
  imageUrls: [],
  isOutOfStock: false,
  status: "Published",
};

const emptyCategoryForm: CategoryForm = {
  name: "",
  imageUrl: "",
  sortOrder: "",
  status: "Published",
};

const emptyBannerForm: BannerForm = {
  title: "",
  subtitle: "",
  eyebrow: "",
  description: "",
  buttonLabel: "",
  buttonUrl: "",
  productId: "",
  imageUrl: "",
  price: "",
  compareAtPrice: "",
  variant: "primary",
  sortOrder: "",
  status: "Published",
};

export default function AdminPanel() {
  const [isReady, setIsReady] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [adminError, setAdminError] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [activeSection, setActiveSection] = useState<AdminSection>("products");
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [banners, setBanners] = useState<BannerWithProduct[]>([]);
  const [productQuery, setProductQuery] = useState("");
  const [categoryQuery, setCategoryQuery] = useState("");
  const [bannerQuery, setBannerQuery] = useState("");
  const [productForm, setProductForm] = useState<ProductForm>(emptyProductForm);
  const [categoryForm, setCategoryForm] = useState<CategoryForm>(emptyCategoryForm);
  const [bannerForm, setBannerForm] = useState<BannerForm>(emptyBannerForm);
  const [editingProduct, setEditingProduct] = useState(false);
  const [editingCategory, setEditingCategory] = useState(false);
  const [editingBanner, setEditingBanner] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    async function bootAdmin() {
      try {
        const response = await fetch("/api/admin/session");
        const session = await response.json();

        if (session.authenticated) {
          setIsAuthenticated(true);
          await loadCatalog();
        }
      } finally {
        setIsReady(true);
      }
    }

    bootAdmin();
  }, []);

  async function loadCatalog() {
    const response = await fetch("/api/admin/catalog", { cache: "no-store" });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Unable to load catalog.");
    }

    setCategories(data.categories || []);
    setProducts(data.products || []);
    setBanners(data.banners || []);
  }

  const filteredProducts = useMemo(() => {
    const search = productQuery.trim().toLowerCase();

    if (!search) {
      return products;
    }

    return products.filter(
      (product) =>
        product.title.toLowerCase().includes(search) ||
        product.categories?.name?.toLowerCase().includes(search)
    );
  }, [products, productQuery]);

  const filteredCategories = useMemo(() => {
    const search = categoryQuery.trim().toLowerCase();

    if (!search) {
      return categories;
    }

    return categories.filter((category) =>
      category.name.toLowerCase().includes(search)
    );
  }, [categories, categoryQuery]);

  const filteredBanners = useMemo(() => {
    const search = bannerQuery.trim().toLowerCase();

    if (!search) {
      return banners;
    }

    return banners.filter(
      (banner) =>
        banner.title.toLowerCase().includes(search) ||
        banner.variant.toLowerCase().includes(search)
    );
  }, [banners, bannerQuery]);

  const productCountsByCategory = useMemo(
    () =>
      products.reduce<Record<string, number>>((counts, product) => {
        if (product.category_id) {
          counts[product.category_id] = (counts[product.category_id] || 0) + 1;
        }

        return counts;
      }, {}),
    [products]
  );

  const promoBannerCount = useMemo(
    () => banners.filter((banner) => banner.variant === "secondary").length,
    [banners]
  );

  const stats = [
    { label: "Products", value: products.length },
    {
      label: "Published",
      value: products.filter((product) => product.status === "Published").length,
    },
    { label: "Categories", value: categories.length },
    { label: "Banners", value: banners.length },
  ];

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoginError("");

    const response = await fetch("/api/admin/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const data = await response.json();

    if (!response.ok) {
      setLoginError(data.error || "Invalid username or password.");
      return;
    }

    setIsAuthenticated(true);
    await loadCatalog();
  };

  const handleLogout = async () => {
    await fetch("/api/admin/session", { method: "DELETE" });
    setIsAuthenticated(false);
    setUsername("");
    setPassword("");
    setProductForm(emptyProductForm);
    setCategoryForm(emptyCategoryForm);
    setBannerForm(emptyBannerForm);
    setEditingProduct(false);
    setEditingCategory(false);
    setEditingBanner(false);
  };

  const handleSubmitProduct = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    setAdminError("");

    const imageUrls = [
      ...productForm.imageUrls,
      ...(productForm.imageUrl.trim() ? [productForm.imageUrl.trim()] : []),
    ].filter((url, index, urls) => url && urls.indexOf(url) === index);

    const payload = {
      title: productForm.title,
      category_id: productForm.categoryId || null,
      price: Number(productForm.price) || 0,
      discounted_price: Number(productForm.discountedPrice) || 0,
      image_urls: imageUrls,
      is_out_of_stock: productForm.isOutOfStock,
      status: productForm.status,
    };

    const endpoint = productForm.id
      ? `/api/admin/products/${productForm.id}`
      : "/api/admin/products";

    const response = await fetch(endpoint, {
      method: productForm.id ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json();

    setIsSaving(false);

    if (!response.ok) {
      setAdminError(data.error || "Unable to save product.");
      return;
    }

    setProductForm(emptyProductForm);
    setEditingProduct(false);
    await loadCatalog();
  };

  const handleSubmitCategory = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    setAdminError("");

    const payload = {
      name: categoryForm.name,
      image_url: categoryForm.imageUrl || null,
      sort_order: Number(categoryForm.sortOrder) || 0,
      status: categoryForm.status,
    };

    const endpoint = categoryForm.id
      ? `/api/admin/categories/${categoryForm.id}`
      : "/api/admin/categories";

    const response = await fetch(endpoint, {
      method: categoryForm.id ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json();

    setIsSaving(false);

    if (!response.ok) {
      setAdminError(data.error || "Unable to save category.");
      return;
    }

    setCategoryForm(emptyCategoryForm);
    setEditingCategory(false);
    await loadCatalog();
  };

  const handleSubmitBanner = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    setAdminError("");

    const payload = {
      title: bannerForm.title,
      subtitle: bannerForm.subtitle,
      eyebrow: bannerForm.eyebrow,
      description: bannerForm.description,
      button_label: bannerForm.buttonLabel,
      button_url: bannerForm.buttonUrl,
      product_id: bannerForm.productId || null,
      image_url: bannerForm.imageUrl,
      price: bannerForm.price,
      compare_at_price: bannerForm.compareAtPrice,
      variant: bannerForm.variant,
      sort_order: Number(bannerForm.sortOrder) || 0,
      status: bannerForm.variant === "secondary" ? "Published" : bannerForm.status,
    };

    const endpoint = bannerForm.id
      ? `/api/admin/banners/${bannerForm.id}`
      : "/api/admin/banners";

    const response = await fetch(endpoint, {
      method: bannerForm.id ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json();

    setIsSaving(false);

    if (!response.ok) {
      setAdminError(data.error || "Unable to save banner.");
      return;
    }

    setBannerForm(emptyBannerForm);
    setEditingBanner(false);
    await loadCatalog();
  };

  const handleEditProduct = (product: Product) => {
    setProductForm({
      id: product.id,
      title: product.title,
      categoryId: product.category_id || "",
      price: String(product.price),
      discountedPrice:
        product.discounted_price > 0 && product.discounted_price < product.price
          ? String(product.discounted_price)
          : "",
      imageUrl: "",
      imageUrls: product.image_urls || [],
      isOutOfStock: product.is_out_of_stock,
      status: product.status === "Draft" ? "Draft" : "Published",
    });
    setEditingProduct(true);
    setActiveSection("products");
  };

  const handleEditCategory = (category: Category) => {
    setCategoryForm({
      id: category.id,
      name: category.name,
      imageUrl: category.image_url || "",
      sortOrder: String(category.sort_order),
      status: category.status === "Draft" ? "Draft" : "Published",
    });
    setEditingCategory(true);
    setActiveSection("categories");
  };

  const handleEditBanner = (banner: Banner) => {
    setBannerForm({
      id: banner.id,
      title: banner.title,
      subtitle: banner.subtitle || "",
      eyebrow: banner.eyebrow || "",
      description: banner.description || "",
      buttonLabel: banner.button_label || "",
      buttonUrl: banner.button_url || "",
      productId: banner.product_id || "",
      imageUrl: banner.image_url || "",
      price: banner.price === null ? "" : String(banner.price),
      compareAtPrice:
        banner.compare_at_price === null ? "" : String(banner.compare_at_price),
      variant: banner.variant === "secondary" ? "secondary" : "primary",
      sortOrder: String(banner.sort_order),
      status: banner.status === "Draft" ? "Draft" : "Published",
    });
    setEditingBanner(true);
    setActiveSection("banners");
  };

  const handleDeleteProduct = async (productId: string) => {
    setAdminError("");
    const response = await fetch(`/api/admin/products/${productId}`, {
      method: "DELETE",
    });
    const data = await response.json();

    if (!response.ok) {
      setAdminError(data.error || "Unable to delete product.");
      return;
    }

    await loadCatalog();
  };

  const handleDeleteCategory = async (categoryId: string) => {
    const productCount = productCountsByCategory[categoryId] || 0;
    const shouldDelete = window.confirm(
      productCount > 0
        ? `Delete this category? ${productCount} product${
            productCount === 1 ? "" : "s"
          } will stay in the catalog as Uncategorized.`
        : "Delete this category?"
    );

    if (!shouldDelete) {
      return;
    }

    setAdminError("");
    const response = await fetch(`/api/admin/categories/${categoryId}`, {
      method: "DELETE",
    });
    const data = await response.json();

    if (!response.ok) {
      setAdminError(data.error || "Unable to delete category.");
      return;
    }

    await loadCatalog();
  };

  const handleDeleteBanner = async (bannerId: string) => {
    const shouldDelete = window.confirm("Delete this homepage banner?");

    if (!shouldDelete) {
      return;
    }

    setAdminError("");
    const response = await fetch(`/api/admin/banners/${bannerId}`, {
      method: "DELETE",
    });
    const data = await response.json();

    if (!response.ok) {
      setAdminError(data.error || "Unable to delete banner.");
      return;
    }

    await loadCatalog();
  };

  const handleUploadImage = async (
    file: File,
    folder: "products" | "categories" | "banners",
    onUploaded: (url: string) => void
  ) => {
    await handleUploadImages([file], folder, ([url]) => {
      if (url) {
        onUploaded(url);
      }
    });
  };

  const handleUploadImages = async (
    files: File[],
    folder: "products" | "categories" | "banners",
    onUploaded: (urls: string[]) => void
  ) => {
    setIsUploading(true);
    setAdminError("");

    const uploadedUrls: string[] = [];

    for (const file of files) {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);

      const response = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();

      if (!response.ok) {
        setIsUploading(false);
        setAdminError(data.error || "Unable to upload image.");
        return;
      }

      uploadedUrls.push(data.url);
    }

    setIsUploading(false);
    onUploaded(uploadedUrls);
  };

  if (!isReady) {
    return (
      <main className="min-h-screen bg-[#f6f7fb] px-5 py-8">
        <div className="mx-auto max-w-7xl text-dark">Loading admin panel...</div>
      </main>
    );
  }

  if (!isAuthenticated) {
    return (
      <main className="min-h-screen bg-[#f6f7fb] px-5 py-8">
        <section className="mx-auto flex min-h-[calc(100vh-64px)] max-w-md items-center">
          <form
            onSubmit={handleLogin}
            className="w-full rounded-lg border border-gray-3 bg-white p-7 shadow-1"
          >
            <div className="mb-7">
              <p className="mb-2 text-sm font-medium text-blue">snapGo tech</p>
              <h1 className="text-2xl font-semibold text-dark">Admin Login</h1>
            </div>

            <AdminInput
              label="Username"
              value={username}
              onChange={setUsername}
              autoComplete="username"
            />

            <div className="mt-4">
              <AdminInput
                label="Password"
                value={password}
                onChange={setPassword}
                type="password"
                autoComplete="current-password"
              />
            </div>

            {loginError && (
              <p className="mb-4 mt-5 rounded-md bg-red-light-6 px-4 py-3 text-sm text-red">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              className="mt-5 w-full rounded-md bg-blue px-5 py-3 font-medium text-white duration-200 hover:bg-blue-dark"
            >
              Sign in
            </button>
          </form>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f6f7fb]">
      <header className="border-b border-gray-3 bg-white">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-4 px-5 py-5 2xl:px-8">
          <div>
            <p className="mb-1 text-sm font-medium text-blue">snapGo tech</p>
            <h1 className="text-2xl font-semibold text-dark">Admin Panel</h1>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="rounded-md border border-gray-3 bg-white px-5 py-2.5 font-medium text-dark duration-200 hover:border-blue hover:text-blue"
          >
            Logout
          </button>
        </div>
      </header>

      <section className="mx-auto max-w-[1500px] px-5 py-8 2xl:px-8">
        {adminError && (
          <p className="mb-5 rounded-md bg-red-light-6 px-4 py-3 text-sm text-red">
            {adminError}
          </p>
        )}

        <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-lg border border-gray-3 bg-white p-5 shadow-1"
            >
              <p className="mb-2 text-sm text-dark-4">{stat.label}</p>
              <p className="text-3xl font-semibold text-dark">{stat.value}</p>
            </div>
          ))}
        </div>

        <div className="mb-6 flex flex-wrap gap-3">
          <SectionButton
            active={activeSection === "products"}
            onClick={() => setActiveSection("products")}
          >
            Products
          </SectionButton>
          <SectionButton
            active={activeSection === "categories"}
            onClick={() => setActiveSection("categories")}
          >
            Categories
          </SectionButton>
          <SectionButton
            active={activeSection === "banners"}
            onClick={() => setActiveSection("banners")}
          >
            Homepage Banners
          </SectionButton>
        </div>

        {activeSection === "products" ? (
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
            <ProductTable
              products={filteredProducts}
              query={productQuery}
              onQueryChange={setProductQuery}
              onEdit={handleEditProduct}
              onDelete={handleDeleteProduct}
            />

            <ProductFormPanel
              form={productForm}
              categories={categories}
              isEditing={editingProduct}
              isSaving={isSaving}
              isUploading={isUploading}
              onChange={setProductForm}
              onUploadImage={(files) =>
                handleUploadImages(files, "products", (urls) =>
                  setProductForm((current) => ({
                    ...current,
                    imageUrls: [...current.imageUrls, ...urls].filter(
                      (url, index, allUrls) => allUrls.indexOf(url) === index
                    ),
                  }))
                )
              }
              onClear={() => {
                setProductForm(emptyProductForm);
                setEditingProduct(false);
              }}
              onSubmit={handleSubmitProduct}
            />
          </div>
        ) : activeSection === "categories" ? (
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
            <CategoryTable
              categories={filteredCategories}
              productCountsByCategory={productCountsByCategory}
              query={categoryQuery}
              onQueryChange={setCategoryQuery}
              onEdit={handleEditCategory}
              onDelete={handleDeleteCategory}
            />

            <CategoryFormPanel
              form={categoryForm}
              isEditing={editingCategory}
              isSaving={isSaving}
              isUploading={isUploading}
              onChange={setCategoryForm}
              onUploadImage={(file) =>
                handleUploadImage(file, "categories", (url) =>
                  setCategoryForm((current) => ({ ...current, imageUrl: url }))
                )
              }
              onClear={() => {
                setCategoryForm(emptyCategoryForm);
                setEditingCategory(false);
              }}
              onSubmit={handleSubmitCategory}
            />
          </div>
        ) : (
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
            <BannerTable
              banners={filteredBanners}
              promoBannerCount={promoBannerCount}
              query={bannerQuery}
              onQueryChange={setBannerQuery}
              onEdit={handleEditBanner}
              onDelete={handleDeleteBanner}
            />

            <BannerFormPanel
              form={bannerForm}
              products={products}
              isEditing={editingBanner}
              isSaving={isSaving}
              isUploading={isUploading}
              bannerCount={banners.length}
              promoBannerCount={promoBannerCount}
              onChange={setBannerForm}
              onUploadImage={(file) =>
                handleUploadImage(file, "banners", (url) =>
                  setBannerForm((current) => ({ ...current, imageUrl: url }))
                )
              }
              onClear={() => {
                setBannerForm(emptyBannerForm);
                setEditingBanner(false);
              }}
              onSubmit={handleSubmitBanner}
            />
          </div>
        )}
      </section>
    </main>
  );
}

function SectionButton({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-md border px-5 py-2.5 font-medium duration-200 ${
        active
          ? "border-blue bg-blue text-white"
          : "border-gray-3 bg-white text-dark hover:border-blue hover:text-blue"
      }`}
    >
      {children}
    </button>
  );
}

function ProductTable({
  products,
  query,
  onQueryChange,
  onEdit,
  onDelete,
}: {
  products: Product[];
  query: string;
  onQueryChange: (value: string) => void;
  onEdit: (product: Product) => void;
  onDelete: (productId: string) => void;
}) {
  return (
    <section className="rounded-lg border border-gray-3 bg-white shadow-1">
      <TableHeader
        title="Products"
        subtitle="Manage live Supabase catalog items."
        query={query}
        placeholder="Search products"
        onQueryChange={onQueryChange}
      />

      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] text-left">
          <thead>
            <tr className="border-b border-gray-3 text-sm text-dark-4">
              <th className="px-5 py-4 font-medium">Item</th>
              <th className="px-5 py-4 font-medium">Category</th>
              <th className="px-5 py-4 font-medium">Price</th>
              <th className="px-5 py-4 font-medium">Stock</th>
              <th className="px-5 py-4 font-medium">Status</th>
              <th className="px-5 py-4 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => {
              const image = product.image_urls[0];

              return (
                <tr key={product.id} className="border-b border-gray-3">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <ImageBox image={image} title={product.title} />
                      <div>
                        <p className="font-medium text-dark">{product.title}</p>
                        <p className="text-sm text-dark-4">{product.id.slice(0, 8)}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-dark">
                    {product.categories?.name || "Uncategorized"}
                  </td>
                  <td className="px-5 py-4 text-dark">
                    ${formatPrice(
                      getEffectivePrice({
                        price: Number(product.price),
                        discountedPrice: Number(product.discounted_price),
                      })
                    )}
                    {hasDiscount({
                      price: Number(product.price),
                      discountedPrice: Number(product.discounted_price),
                    }) && (
                      <span className="ml-2 text-sm text-dark-4 line-through">
                        ${formatPrice(Number(product.price))}
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4">
                    <StockPill isOutOfStock={product.is_out_of_stock} />
                  </td>
                  <td className="px-5 py-4">
                    <StatusPill status={product.status} />
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex gap-2">
                      <AdminActionButton onClick={() => onEdit(product)}>Edit</AdminActionButton>
                      <AdminActionButton
                        variant="danger"
                        onClick={() => onDelete(product.id)}
                      >
                        Delete
                      </AdminActionButton>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function CategoryTable({
  categories,
  productCountsByCategory,
  query,
  onQueryChange,
  onEdit,
  onDelete,
}: {
  categories: Category[];
  productCountsByCategory: Record<string, number>;
  query: string;
  onQueryChange: (value: string) => void;
  onEdit: (category: Category) => void;
  onDelete: (categoryId: string) => void;
}) {
  return (
    <section className="rounded-lg border border-gray-3 bg-white shadow-1">
      <TableHeader
        title="Categories"
        subtitle="Manage category names and images."
        query={query}
        placeholder="Search categories"
        onQueryChange={onQueryChange}
      />

      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left">
          <thead>
            <tr className="border-b border-gray-3 text-sm text-dark-4">
              <th className="px-5 py-4 font-medium">Category</th>
              <th className="px-5 py-4 font-medium">Products</th>
              <th className="px-5 py-4 font-medium">Sort</th>
              <th className="px-5 py-4 font-medium">Status</th>
              <th className="px-5 py-4 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((category) => {
              const productCount = productCountsByCategory[category.id] || 0;

              return (
                <tr key={category.id} className="border-b border-gray-3">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <ImageBox image={category.image_url} title={category.name} />
                      <div>
                        <p className="font-medium text-dark">{category.name}</p>
                        <p className="text-sm text-dark-4">{category.id.slice(0, 8)}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-dark">{productCount}</td>
                  <td className="px-5 py-4 text-dark">{category.sort_order}</td>
                  <td className="px-5 py-4">
                    <StatusPill status={category.status} />
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex gap-2">
                      <AdminActionButton onClick={() => onEdit(category)}>
                        Edit
                      </AdminActionButton>
                      <AdminActionButton
                        variant="danger"
                        onClick={() => onDelete(category.id)}
                      >
                        Delete
                      </AdminActionButton>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function BannerTable({
  banners,
  promoBannerCount,
  query,
  onQueryChange,
  onEdit,
  onDelete,
}: {
  banners: BannerWithProduct[];
  promoBannerCount: number;
  query: string;
  onQueryChange: (value: string) => void;
  onEdit: (banner: BannerWithProduct) => void;
  onDelete: (bannerId: string) => void;
}) {
  return (
    <section className="rounded-lg border border-gray-3 bg-white shadow-1">
      <TableHeader
        title="Homepage Banners"
        subtitle="Large slider supports multiple slides. Exactly 2 promo cards are always used."
        query={query}
        placeholder="Search banners"
        onQueryChange={onQueryChange}
      />

      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] text-left">
          <thead>
            <tr className="border-b border-gray-3 text-sm text-dark-4">
              <th className="px-5 py-4 font-medium">Banner</th>
              <th className="px-5 py-4 font-medium">Placement</th>
              <th className="px-5 py-4 font-medium">Sort</th>
              <th className="px-5 py-4 font-medium">Status</th>
              <th className="px-5 py-4 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {banners.map((banner) => (
              <tr key={banner.id} className="border-b border-gray-3">
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <ImageBox image={banner.image_url} title={banner.title} />
                    <div>
                      <p className="font-medium text-dark">{banner.title}</p>
                      <p className="text-sm text-dark-4">{banner.id.slice(0, 8)}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-4 text-dark">
                  {banner.variant === "secondary" ? "Promo card" : "Large slider"}
                  {banner.variant === "primary" && banner.products?.title && (
                    <p className="mt-1 text-sm text-dark-4">
                      Button: {banner.products.title}
                    </p>
                  )}
                </td>
                <td className="px-5 py-4 text-dark">{banner.sort_order}</td>
                <td className="px-5 py-4">
                  <StatusPill status={banner.status} />
                </td>
                <td className="px-5 py-4">
                  <div className="flex gap-2">
                    <AdminActionButton onClick={() => onEdit(banner)}>Edit</AdminActionButton>
                      <AdminActionButton
                        variant="danger"
                        disabled={banner.variant === "secondary" && promoBannerCount <= 2}
                        onClick={() => onDelete(banner.id)}
                      >
                      Delete
                    </AdminActionButton>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function ProductFormPanel({
  form,
  categories,
  isEditing,
  isSaving,
  isUploading,
  onChange,
  onUploadImage,
  onClear,
  onSubmit,
}: {
  form: ProductForm;
  categories: Category[];
  isEditing: boolean;
  isSaving: boolean;
  isUploading: boolean;
  onChange: React.Dispatch<React.SetStateAction<ProductForm>>;
  onUploadImage: (files: File[]) => void;
  onClear: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <aside className="rounded-lg border border-gray-3 bg-white p-5 shadow-1">
      <PanelHeader
        title={isEditing ? "Edit Product" : "Add Product"}
        onClear={isEditing ? onClear : undefined}
      />

      <form onSubmit={onSubmit} className="space-y-4">
        <AdminInput
          label="Product name"
          value={form.title}
          onChange={(value) => onChange((current) => ({ ...current, title: value }))}
          required
        />

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-dark">Category</span>
          <select
            value={form.categoryId}
            onChange={(event) =>
              onChange((current) => ({ ...current, categoryId: event.target.value }))
            }
            className="min-h-[42px] w-full rounded-md border border-gray-3 px-4 text-dark outline-none duration-200 focus:border-blue"
          >
            <option value="">Uncategorized</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <AdminInput
            label="Price"
            value={form.price}
            onChange={(value) => onChange((current) => ({ ...current, price: value }))}
            type="number"
            min="0"
            step="0.01"
            required
          />
          <AdminInput
            label="Discounted price"
            value={form.discountedPrice}
            onChange={(value) =>
              onChange((current) => ({ ...current, discountedPrice: value }))
            }
            type="number"
            min="0"
            step="0.01"
            placeholder="Optional"
          />
        </div>

        <AdminInput
          label="Add image URL"
          value={form.imageUrl}
          onChange={(value) => onChange((current) => ({ ...current, imageUrl: value }))}
          placeholder="/images/products/product-1-bg-1.png"
        />
        {form.imageUrls.length > 0 && (
          <div className="rounded-md border border-gray-3 p-3">
            <p className="mb-3 text-sm font-medium text-dark">
              Product images ({form.imageUrls.length})
            </p>
            <div className="grid grid-cols-3 gap-3">
              {form.imageUrls.map((imageUrl) => (
                <div key={imageUrl} className="relative rounded-md bg-gray-2 p-2">
                  <div className="relative h-20">
                    <Image
                      src={imageUrl}
                      alt="Product image"
                      fill
                      sizes="96px"
                      className="object-contain"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onChange((current) => ({
                        ...current,
                        imageUrls: current.imageUrls.filter((url) => url !== imageUrl),
                      }))
                    }
                    className="mt-2 w-full rounded border border-red-light-5 px-2 py-1 text-xs font-medium text-red hover:bg-red-light-6"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
        <ImageUploadInput
          disabled={isUploading}
          label={isUploading ? "Uploading images..." : "Upload product images"}
          multiple
          onUpload={onUploadImage}
        />

        <label className="flex items-center gap-3 rounded-md border border-gray-3 px-4 py-3">
          <input
            checked={form.isOutOfStock}
            onChange={(event) =>
              onChange((current) => ({
                ...current,
                isOutOfStock: event.target.checked,
              }))
            }
            type="checkbox"
            className="h-4 w-4 accent-blue"
          />
          <span className="text-sm font-medium text-dark">Mark as out of stock</span>
        </label>

        <StatusSelect
          value={form.status}
          onChange={(status) => onChange((current) => ({ ...current, status }))}
        />

        <SubmitButton disabled={isSaving}>
          {isSaving ? "Saving..." : isEditing ? "Save changes" : "Add product"}
        </SubmitButton>
      </form>
    </aside>
  );
}

function CategoryFormPanel({
  form,
  isEditing,
  isSaving,
  isUploading,
  onChange,
  onUploadImage,
  onClear,
  onSubmit,
}: {
  form: CategoryForm;
  isEditing: boolean;
  isSaving: boolean;
  isUploading: boolean;
  onChange: React.Dispatch<React.SetStateAction<CategoryForm>>;
  onUploadImage: (file: File) => void;
  onClear: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <aside className="rounded-lg border border-gray-3 bg-white p-5 shadow-1">
      <PanelHeader
        title={isEditing ? "Edit Category" : "Add Category"}
        onClear={isEditing ? onClear : undefined}
      />

      <form onSubmit={onSubmit} className="space-y-4">
        <AdminInput
          label="Category name"
          value={form.name}
          onChange={(value) => onChange((current) => ({ ...current, name: value }))}
          required
        />
        <AdminInput
          label="Image URL"
          value={form.imageUrl}
          onChange={(value) => onChange((current) => ({ ...current, imageUrl: value }))}
          placeholder="/images/categories/categories-01.png"
        />
        <ImageUploadInput
          disabled={isUploading}
          label={isUploading ? "Uploading image..." : "Upload category image"}
          onUpload={(files) => {
            if (files[0]) {
              onUploadImage(files[0]);
            }
          }}
        />
        <AdminInput
          label="Sort order"
          value={form.sortOrder}
          onChange={(value) => onChange((current) => ({ ...current, sortOrder: value }))}
          type="number"
          min="0"
          step="1"
        />
        <StatusSelect
          value={form.status}
          onChange={(status) => onChange((current) => ({ ...current, status }))}
        />

        <SubmitButton disabled={isSaving}>
          {isSaving ? "Saving..." : isEditing ? "Save changes" : "Add category"}
        </SubmitButton>
      </form>
    </aside>
  );
}

function BannerFormPanel({
  form,
  products,
  isEditing,
  isSaving,
  isUploading,
  bannerCount,
  promoBannerCount,
  onChange,
  onUploadImage,
  onClear,
  onSubmit,
}: {
  form: BannerForm;
  products: Product[];
  isEditing: boolean;
  isSaving: boolean;
  isUploading: boolean;
  bannerCount: number;
  promoBannerCount: number;
  onChange: React.Dispatch<React.SetStateAction<BannerForm>>;
  onUploadImage: (file: File) => void;
  onClear: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  const limitReached = !isEditing && bannerCount >= 10;
  const promoLimitReached =
    !isEditing && form.variant === "secondary" && promoBannerCount >= 2;
  const disableSubmit = isSaving || limitReached || promoLimitReached;
  const selectedPlacementLabel =
    form.variant === "secondary" ? "Promo card product" : "Shop Now product";
  const [showDesigner, setShowDesigner] = useState(false);

  return (
    <>
    <aside className="rounded-lg border border-gray-3 bg-white p-5 shadow-1">
      <div className="mb-5 flex items-start justify-between gap-4">
        <PanelHeader
          title={isEditing ? "Edit Banner" : "Add Banner"}
          subtitle={`${bannerCount}/10 banners used. Promo cards must stay exactly 2/2.`}
          onClear={isEditing ? onClear : undefined}
          className="mb-0"
        />

        <button
          type="button"
          onClick={() => setShowDesigner(true)}
          className="shrink-0 rounded-md border border-blue px-3 py-2 text-sm font-medium text-blue duration-200 hover:bg-blue hover:text-white"
        >
          Open visual designer
        </button>
      </div>

      {limitReached && (
        <p className="mb-4 rounded-md bg-yellow-light-4 px-4 py-3 text-sm text-yellow-dark">
          Delete a banner before adding another one.
        </p>
      )}

      {promoLimitReached && (
        <p className="mb-4 rounded-md bg-yellow-light-4 px-4 py-3 text-sm text-yellow-dark">
          The two promo card slots are already filled. Edit an existing promo card instead.
        </p>
      )}

      {form.variant === "secondary" && (
        <p className="mb-4 rounded-md bg-green-light-6 px-4 py-3 text-sm text-green">
          Promo cards are always visible and exactly two are required.
        </p>
      )}

      <form id="admin-banner-form" onSubmit={onSubmit} className="space-y-4">
        <AdminInput
          label="Banner title"
          value={form.title}
          onChange={(value) => onChange((current) => ({ ...current, title: value }))}
          required
        />

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-dark">Placement</span>
          <select
            value={form.variant}
            onChange={(event) =>
              onChange((current) => ({
                ...current,
                variant: event.target.value as BannerVariant,
                status:
                  event.target.value === "secondary" ? "Published" : current.status,
              }))
            }
            className="min-h-[42px] w-full rounded-md border border-gray-3 px-4 text-dark outline-none duration-200 focus:border-blue"
          >
            <option value="primary">Large slider</option>
            <option value="secondary">Promo card</option>
          </select>
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <AdminInput
            label="Eyebrow"
            value={form.eyebrow}
            onChange={(value) => onChange((current) => ({ ...current, eyebrow: value }))}
            placeholder="30% or limited offer"
          />
          <AdminInput
            label="Subtitle"
            value={form.subtitle}
            onChange={(value) => onChange((current) => ({ ...current, subtitle: value }))}
            placeholder="Sale Off"
          />
        </div>

        <AdminInput
          label="Description"
          value={form.description}
          onChange={(value) =>
            onChange((current) => ({ ...current, description: value }))
          }
          placeholder="Shown mainly on large slider banners"
        />

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-dark">
            {selectedPlacementLabel}
          </span>
          <select
            value={form.productId}
            onChange={(event) =>
              onChange((current) => ({ ...current, productId: event.target.value }))
            }
            required
            className="min-h-[42px] w-full rounded-md border border-gray-3 px-4 text-dark outline-none duration-200 focus:border-blue"
          >
            <option value="">Choose product</option>
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.title}
              </option>
            ))}
          </select>
        </label>

        {form.variant === "primary" && (
          <AdminInput
            label="Button label"
            value={form.buttonLabel}
            onChange={(value) =>
              onChange((current) => ({ ...current, buttonLabel: value }))
            }
            placeholder="Shop Now"
          />
        )}

        {form.variant === "secondary" && (
          <div className="grid gap-4 sm:grid-cols-2">
            <AdminInput
              label="Sale price"
              value={form.price}
              onChange={(value) => onChange((current) => ({ ...current, price: value }))}
              type="number"
              min="0"
              step="0.01"
              placeholder="Optional"
            />
            <AdminInput
              label="Old price"
              value={form.compareAtPrice}
              onChange={(value) =>
                onChange((current) => ({ ...current, compareAtPrice: value }))
              }
              type="number"
              min="0"
              step="0.01"
              placeholder="Optional"
            />
          </div>
        )}

        <AdminInput
          label="Image URL"
          value={form.imageUrl}
          onChange={(value) => onChange((current) => ({ ...current, imageUrl: value }))}
          placeholder="/images/hero/hero-01.png"
        />
        <ImageUploadInput
          disabled={isUploading}
          label={isUploading ? "Uploading image..." : "Upload banner image"}
          onUpload={(files) => {
            if (files[0]) {
              onUploadImage(files[0]);
            }
          }}
        />

        <AdminInput
          label="Sort order"
          value={form.sortOrder}
          onChange={(value) => onChange((current) => ({ ...current, sortOrder: value }))}
          type="number"
          min="0"
          step="1"
        />

        {form.variant === "primary" ? (
          <StatusSelect
            value={form.status}
            onChange={(status) => onChange((current) => ({ ...current, status }))}
          />
        ) : (
          <div className="rounded-md border border-gray-3 px-4 py-3 text-sm font-medium text-dark">
            Status: Published
          </div>
        )}

        <SubmitButton disabled={disableSubmit}>
          {isSaving ? "Saving..." : isEditing ? "Save changes" : "Add banner"}
        </SubmitButton>
      </form>
    </aside>
    {showDesigner && (
      <BannerDesignerDialog
        form={form}
        products={products}
        isUploading={isUploading}
        isSaving={isSaving}
        disableSubmit={disableSubmit}
        isEditing={isEditing}
        onChange={onChange}
        onUploadImage={onUploadImage}
        onClose={() => setShowDesigner(false)}
      />
    )}
    </>
  );
}

function BannerDesignerDialog({
  form,
  products,
  isUploading,
  isSaving,
  disableSubmit,
  isEditing,
  onChange,
  onUploadImage,
  onClose,
}: {
  form: BannerForm;
  products: Product[];
  isUploading: boolean;
  isSaving: boolean;
  disableSubmit: boolean;
  isEditing: boolean;
  onChange: React.Dispatch<React.SetStateAction<BannerForm>>;
  onUploadImage: (file: File) => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-99999 flex items-center justify-center bg-dark/70 px-4 py-6">
      <div className="max-h-[92vh] w-full max-w-[1180px] overflow-y-auto rounded-xl bg-white shadow-3">
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-gray-3 bg-white px-5 py-4">
          <div>
            <h2 className="text-xl font-semibold text-dark">Banner Designer</h2>
            <p className="mt-1 text-sm text-dark-4">
              Edit the banner visually, choose the linked product, then save from the side panel.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close banner designer"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-2 text-2xl leading-none text-dark-4 duration-200 hover:text-dark"
          >
            ×
          </button>
        </div>

        <div className="p-5">
          <BannerVisualDesigner
            form={form}
            products={products}
            isUploading={isUploading}
            onChange={onChange}
            onUploadImage={onUploadImage}
          />
        </div>

        <div className="sticky bottom-0 flex flex-wrap items-center justify-end gap-3 border-t border-gray-3 bg-white px-5 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-gray-3 px-5 py-3 font-medium text-dark duration-200 hover:border-blue hover:text-blue"
          >
            Close designer
          </button>
          <button
            type="submit"
            form="admin-banner-form"
            disabled={disableSubmit}
            className="rounded-md bg-blue px-6 py-3 font-medium text-white duration-200 hover:bg-blue-dark disabled:cursor-not-allowed disabled:bg-dark-4"
          >
            {isSaving ? "Saving..." : isEditing ? "Save changes" : "Add banner"}
          </button>
        </div>
      </div>
    </div>
  );
}

function BannerVisualDesigner({
  form,
  products,
  isUploading,
  onChange,
  onUploadImage,
}: {
  form: BannerForm;
  products: Product[];
  isUploading: boolean;
  onChange: React.Dispatch<React.SetStateAction<BannerForm>>;
  onUploadImage: (file: File) => void;
}) {
  const imageInputRef = useRef<HTMLInputElement>(null);
  const selectedProduct = products.find((product) => product.id === form.productId);
  const price = Number(form.price);
  const compareAtPrice = Number(form.compareAtPrice);
  const showButton = form.variant === "primary" && form.buttonLabel.trim().length > 0;

  const updateField = (field: keyof BannerForm, value: string) => {
    onChange((current) => ({ ...current, [field]: value }));
  };

  const handleFile = (file?: File) => {
    if (file) {
      onUploadImage(file);
    }
  };

  return (
    <div className="rounded-lg border border-blue/20 bg-blue-light-5 p-5">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-base font-semibold text-dark">Visual banner editor</p>
          <p className="mt-1 text-sm text-dark-4">
            Click any text to edit it. Click the image area to upload a new image.
          </p>
        </div>
        <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-blue">
          {form.variant === "secondary" ? "Promo card preview" : "Large slider preview"}
        </span>
      </div>

      <div className="mb-5 grid gap-4 rounded-lg bg-white p-4 shadow-1 md:grid-cols-2">
        <label className="block">
          <span className="mb-2 block text-sm font-medium text-dark">
            {form.variant === "secondary" ? "Promo card opens product" : "Shop Now opens product"}
          </span>
          <select
            value={form.productId}
            onChange={(event) =>
              onChange((current) => ({ ...current, productId: event.target.value }))
            }
            className="min-h-[44px] w-full rounded-md border border-gray-3 px-4 text-dark outline-none duration-200 focus:border-blue"
          >
            <option value="">Choose product</option>
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.title}
              </option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-medium text-dark">Placement</span>
          <select
            value={form.variant}
            onChange={(event) =>
              onChange((current) => ({
                ...current,
                variant: event.target.value as BannerVariant,
                status:
                  event.target.value === "secondary" ? "Published" : current.status,
              }))
            }
            className="min-h-[44px] w-full rounded-md border border-gray-3 px-4 text-dark outline-none duration-200 focus:border-blue"
          >
            <option value="primary">Large slider</option>
            <option value="secondary">Promo card</option>
          </select>
        </label>
      </div>

      {form.variant === "primary" && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-lg bg-white p-4 shadow-1">
          <div>
            <p className="text-sm font-medium text-dark">Banner button</p>
            <p className="mt-1 text-xs text-dark-4">
              Turn this on to show the button inside the large banner.
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              checked={showButton}
              onChange={(event) =>
                onChange((current) => ({
                  ...current,
                  buttonLabel: event.target.checked
                    ? current.buttonLabel || "Shop Now"
                    : "",
                }))
              }
              className="h-5 w-5 accent-blue"
            />
            <span className="text-sm font-medium text-dark">
              {showButton ? "Button visible" : "Button hidden"}
            </span>
          </label>
        </div>
      )}

      <input
        ref={imageInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/svg+xml"
        className="hidden"
        disabled={isUploading}
        onChange={(event) => {
          handleFile(event.target.files?.[0]);
          event.target.value = "";
        }}
      />

      {form.variant === "secondary" ? (
        <div className="mx-auto w-full max-w-[520px] rounded-[10px] bg-white p-7 text-left shadow-1">
          <div className="flex min-h-[245px] items-center justify-between gap-8">
            <div className="flex min-h-[195px] min-w-0 flex-col justify-between">
              <div>
                <EditableBannerText
                  value={form.title}
                  placeholder="Banner title"
                  className="block max-w-[220px] text-2xl font-semibold leading-tight text-dark"
                  onChange={(value) => updateField("title", value)}
                />
                <EditableBannerText
                  value={form.subtitle}
                  placeholder="Subtitle"
                  className="mt-2 block text-sm text-dark-4"
                  onChange={(value) => updateField("subtitle", value)}
                />
              </div>

              <div>
                <EditableBannerText
                  value={form.eyebrow}
                  placeholder="limited time offer"
                  className="mb-1.5 block text-custom-sm font-medium text-dark-4"
                  onChange={(value) => updateField("eyebrow", value)}
                />
                <div className="flex flex-wrap items-center gap-3">
                  <EditableBannerText
                    value={form.price}
                    placeholder="699"
                    className="text-heading-5 font-medium text-red"
                    prefix="$"
                    onChange={(value) => updateField("price", value.replace("$", ""))}
                  />
                  {(compareAtPrice > price || !form.compareAtPrice) && (
                    <EditableBannerText
                      value={form.compareAtPrice}
                      placeholder="999"
                      className="text-2xl font-medium text-dark-4 line-through"
                      prefix="$"
                      onChange={(value) =>
                        updateField("compareAtPrice", value.replace("$", ""))
                      }
                    />
                  )}
                </div>
              </div>
            </div>

            <BannerImageButton
              imageUrl={form.imageUrl}
              title={form.title || "Banner image"}
              isUploading={isUploading}
              onClick={() => imageInputRef.current?.click()}
              className="h-[205px] w-[156px]"
              sizes="156px"
            />
          </div>
        </div>
      ) : (
        <div className="relative mx-auto max-w-[980px] overflow-hidden rounded-[10px] bg-white shadow-1">
          <Image
            src="/images/hero/hero-bg.png"
            alt=""
            className="absolute bottom-0 right-0 z-0 opacity-70"
            width={534}
            height={520}
          />
          <div className="relative z-1 flex min-h-[520px] flex-col-reverse items-center gap-6 px-8 py-10 sm:flex-row sm:justify-between lg:px-14">
            <div className="max-w-[394px]">
              <div className="mb-7 flex items-center gap-4">
                <EditableBannerText
                  value={form.eyebrow}
                  placeholder="30%"
                  className="text-heading-1 font-semibold text-blue"
                  onChange={(value) => updateField("eyebrow", value)}
                />
                <EditableBannerText
                  value={form.subtitle}
                  placeholder="Sale Off"
                  className="text-sm leading-6 text-dark"
                  onChange={(value) => updateField("subtitle", value)}
                />
              </div>

              <EditableBannerText
                value={form.title}
                placeholder="Banner title"
                className="mb-4 block text-3xl font-semibold text-dark"
                onChange={(value) => updateField("title", value)}
              />
              <EditableBannerText
                value={form.description}
                placeholder="Banner description"
                className="block text-sm text-dark-4"
                multiline
                onChange={(value) => updateField("description", value)}
              />

              {showButton && (
                <EditableBannerText
                  value={form.buttonLabel}
                  placeholder="Shop Now"
                  className="mt-6 inline-flex rounded-md bg-dark px-7 py-3 text-custom-sm font-medium text-white"
                  onChange={(value) => updateField("buttonLabel", value)}
                />
              )}
              {selectedProduct && (
                <p className="mt-2 text-xs text-dark-4">
                  Button opens: {selectedProduct.title}
                </p>
              )}
            </div>

            <BannerImageButton
              imageUrl={form.imageUrl}
              title={form.title || "Banner image"}
              isUploading={isUploading}
              onClick={() => imageInputRef.current?.click()}
              className="h-[300px] w-[330px] sm:h-[358px] sm:w-[351px]"
              sizes="(max-width: 640px) 330px, 351px"
            />
          </div>
        </div>
      )}
    </div>
  );
}

function EditableBannerText({
  value,
  placeholder,
  className,
  prefix = "",
  multiline = false,
  onChange,
}: {
  value: string;
  placeholder: string;
  className: string;
  prefix?: string;
  multiline?: boolean;
  onChange: (value: string) => void;
}) {
  const displayValue = value ? `${prefix}${value}` : placeholder;

  return (
    <span
      key={displayValue}
      data-editable="true"
      contentEditable
      suppressContentEditableWarning
      role="textbox"
      tabIndex={0}
      className={`${className} cursor-text rounded px-1 outline-none ring-blue/30 duration-200 hover:ring-2 focus:ring-2 ${
        value ? "" : "text-dark-4"
      }`}
      onKeyDown={(event) => {
        if (!multiline && event.key === "Enter") {
          event.preventDefault();
          event.currentTarget.blur();
        }
      }}
      onBlur={(event) => {
        const nextValue = event.currentTarget.innerText.trim();
        onChange(nextValue === placeholder ? "" : nextValue.replace(prefix, ""));
      }}
    >
      {displayValue}
    </span>
  );
}

function BannerImageButton({
  imageUrl,
  title,
  isUploading,
  onClick,
  className,
  sizes,
}: {
  imageUrl: string;
  title: string;
  isUploading: boolean;
  onClick: () => void;
  className: string;
  sizes: string;
}) {
  return (
    <button
      type="button"
      disabled={isUploading}
      onClick={onClick}
      className={`relative shrink-0 overflow-hidden rounded-md border border-dashed border-blue/40 bg-gray-2 duration-200 hover:border-blue disabled:cursor-not-allowed ${className}`}
    >
      {imageUrl ? (
        <Image src={imageUrl} alt={title} fill sizes={sizes} className="object-contain" />
      ) : (
        <span className="absolute inset-0 flex items-center justify-center px-4 text-center text-xs font-medium text-dark-4">
          Click to upload image
        </span>
      )}
      <span className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-blue shadow-1">
        {isUploading ? "Uploading..." : "Change image"}
      </span>
    </button>
  );
}

function TableHeader({
  title,
  subtitle,
  query,
  placeholder,
  onQueryChange,
}: {
  title: string;
  subtitle: string;
  query: string;
  placeholder: string;
  onQueryChange: (value: string) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-3 p-5">
      <div>
        <h2 className="text-lg font-semibold text-dark">{title}</h2>
        <p className="mt-1 text-sm text-dark-4">{subtitle}</p>
      </div>

      <input
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        className="min-h-[42px] w-full rounded-md border border-gray-3 px-4 text-sm text-dark outline-none duration-200 focus:border-blue sm:w-64"
        placeholder={placeholder}
        type="search"
      />
    </div>
  );
}

function PanelHeader({
  title,
  subtitle = "Saved to Supabase.",
  onClear,
  className = "mb-5",
}: {
  title: string;
  subtitle?: string;
  onClear?: () => void;
  className?: string;
}) {
  return (
    <div className={`${className} flex items-center justify-between gap-4`}>
      <div>
        <h2 className="text-lg font-semibold text-dark">{title}</h2>
        <p className="mt-1 text-sm text-dark-4">{subtitle}</p>
      </div>

      {onClear && (
        <button type="button" onClick={onClear} className="text-sm font-medium text-blue">
          Clear
        </button>
      )}
    </div>
  );
}

function ImageBox({
  image,
  title,
}: {
  image?: string | null;
  title: string;
}) {
  return (
    <div className="relative h-14 w-14 overflow-hidden rounded-md bg-gray-2">
      {image && (
        <Image src={image} alt={title} fill sizes="56px" className="object-contain" />
      )}
    </div>
  );
}

function StatusSelect({
  value,
  onChange,
}: {
  value: PublishStatus;
  onChange: (status: PublishStatus) => void;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-dark">Status</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value as PublishStatus)}
        className="min-h-[42px] w-full rounded-md border border-gray-3 px-4 text-dark outline-none duration-200 focus:border-blue"
      >
        <option value="Published">Published</option>
        <option value="Draft">Draft</option>
      </select>
    </label>
  );
}

function StatusPill({ status }: { status: string }) {
  const statusClass =
    status === "Published"
      ? "bg-green-light-6 text-green"
      : "bg-yellow-light-4 text-yellow-dark";

  return (
    <span className={`rounded-full px-3 py-1 text-sm font-medium ${statusClass}`}>
      {status}
    </span>
  );
}

function StockPill({ isOutOfStock }: { isOutOfStock: boolean }) {
  return (
    <span
      className={`rounded-full px-3 py-1 text-sm font-medium ${
        isOutOfStock ? "bg-red-light-6 text-red" : "bg-green-light-6 text-green"
      }`}
    >
      {isOutOfStock ? "Out of Stock" : "In Stock"}
    </span>
  );
}

function AdminActionButton({
  children,
  disabled,
  onClick,
  variant = "default",
}: {
  children: React.ReactNode;
  disabled?: boolean;
  onClick: () => void;
  variant?: "default" | "danger";
}) {
  const buttonClass =
    variant === "danger"
      ? "border-red-light-5 text-red hover:bg-red-light-6 disabled:border-gray-3 disabled:text-dark-4 disabled:hover:bg-white"
      : "border-gray-3 text-dark hover:border-blue hover:text-blue";

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`rounded-md border px-3 py-2 text-sm font-medium duration-200 disabled:cursor-not-allowed ${buttonClass}`}
    >
      {children}
    </button>
  );
}

function SubmitButton({
  children,
  disabled,
}: {
  children: React.ReactNode;
  disabled?: boolean;
}) {
  return (
    <button
      type="submit"
      disabled={disabled}
      className="w-full rounded-md bg-blue px-5 py-3 font-medium text-white duration-200 hover:bg-blue-dark disabled:cursor-not-allowed disabled:bg-dark-4"
    >
      {children}
    </button>
  );
}

function ImageUploadInput({
  disabled,
  label,
  multiple = false,
  onUpload,
}: {
  disabled: boolean;
  label: string;
  multiple?: boolean;
  onUpload: (files: File[]) => void;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-dark">Image upload</span>
      <input
        type="file"
        accept="image/png,image/jpeg,image/webp,image/svg+xml"
        multiple={multiple}
        disabled={disabled}
        onChange={(event) => {
          const files = Array.from(event.target.files || []);

          if (files.length) {
            onUpload(files);
            event.target.value = "";
          }
        }}
        className="block w-full cursor-pointer rounded-md border border-gray-3 text-sm text-dark file:mr-4 file:min-h-[42px] file:border-0 file:bg-blue file:px-4 file:font-medium file:text-white disabled:cursor-not-allowed"
      />
      <span className="mt-2 block text-xs text-dark-4">{label}</span>
    </label>
  );
}

function AdminInput({
  label,
  value,
  onChange,
  type = "text",
  ...inputProps
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "value">) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-dark">{label}</span>
      <input
        {...inputProps}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        type={type}
        className="min-h-[42px] w-full rounded-md border border-gray-3 px-4 text-dark outline-none duration-200 focus:border-blue"
      />
    </label>
  );
}
