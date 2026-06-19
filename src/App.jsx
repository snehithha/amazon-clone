import { useEffect, useMemo, useState } from 'react';

function App() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        const [productResponse, categoryResponse] = await Promise.all([
          fetch('https://fakestoreapi.com/products'),
          fetch('https://fakestoreapi.com/products/categories'),
        ]);

        if (!productResponse.ok || !categoryResponse.ok) {
          throw new Error('Failed to load products or categories');
        }

        const productsData = await productResponse.json();
        const categoriesData = await categoryResponse.json();

        setProducts(productsData);
        setCategories(categoriesData);
      } catch (fetchError) {
        setError(fetchError.message || 'Network error');
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  const filteredProducts = useMemo(() => {
    return products
      .filter((product) => {
        const normalizedSearch = searchTerm.trim().toLowerCase();
        if (!normalizedSearch) return true;
        return (
          product.title.toLowerCase().includes(normalizedSearch) ||
          product.description.toLowerCase().includes(normalizedSearch) ||
          product.category.toLowerCase().includes(normalizedSearch)
        );
      })
      .filter((product) => selectedCategory === 'all' || product.category === selectedCategory);
  }, [products, searchTerm, selectedCategory]);

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div>
            <h1>Snehitha's store</h1>
            <p>Browse products from the Fake Store API</p>
          </div>
        </div>

        <div className="controls-row">
          <input
            className="search-input"
            aria-label="Search products"
            placeholder="Search products..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />

          <select
            className="category-select"
            value={selectedCategory}
            onChange={(event) => setSelectedCategory(event.target.value)}
          >
            <option value="all">All Categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>
      </header>

      <main className="page-content">
        {error ? (
          <div className="status-message error">{error}</div>
        ) : loading ? (
          <div className="status-message loading">Loading products...</div>
        ) : (
          <section className="product-grid">
            {filteredProducts.map((product) => (
              <article key={product.id} className="product-card">
                <img className="product-image" src={product.image} alt={product.title} />
                <div className="card-body">
                  <div className="card-header">
                    <span className="product-category">{product.category}</span>
                    <span className="product-price">${product.price.toFixed(2)}</span>
                  </div>
                  <h3>{product.title}</h3>
                  <p className="description">{product.description}</p>
                  <div className="card-footer">
                    <span className="rating">⭐ {product.rating?.rate ?? 0}</span>
                    <span>{product.rating?.count ?? 0} reviews</span>
                  </div>
                </div>
              </article>
            ))}
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
