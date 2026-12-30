
import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";

const Product = () => {
  const [product, setProduct] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  const productPage = 10;

  // Fetch products from API
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);

        const response = await axios.get(
          "https://dummyjson.com/products?limit=100"
        );

        setProduct(response.data.products);
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, []);

  // Search products
  const filteredProducts = useMemo(() => {
    return product.filter((item) =>
      item.title.toLowerCase().includes(search.toLowerCase())
    );
  }, [product, search]);

  // Pagination calculation
  const totalPages = Math.ceil(
    filteredProducts.length / productPage
  );

  const indexOfLastProduct = currentPage * productPage;
  const indexOfFirstProduct = indexOfLastProduct - productPage;

  const currentProducts = filteredProducts.slice(
    indexOfFirstProduct,
    indexOfLastProduct
  );

  // Delete product
  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete?")) {
      setProduct((prev) =>
        prev.filter((item) => item.id !== id)
      );
    }
  };

  // Search change aana first page-ku return
  const handleSearch = (value) => {
    setSearch(value);
    setCurrentPage(1);
  };

  return (
    <div>
      <input
        value={search}
        onChange={(e) => handleSearch(e.target.value)}
        placeholder="Search products..."
      />

      <button onClick={() => handleSearch("")}>
        Clear Search
      </button>

      {loading ? (
        <p>Loading products...</p>
      ) : (
        <>
          <p>Total products: {filteredProducts.length}</p>

          <div style={{ display: "flex", flexWrap: "wrap" }}>
            {currentProducts.map((item) => (
              <div
                key={item.id}
                style={{ width: "250px", padding: "10px" }}
              >
                <img
                  src={item.thumbnail}
                  alt={item.title}
                  style={{ width: "150px" }}
                />

                <h4>{item.title}</h4>

                <button onClick={() => handleDelete(item.id)}>
                  Delete
                </button>
              </div>
            ))}
          </div>

          {currentProducts.length === 0 && (
            <p>No products found.</p>
          )}

          {totalPages > 0 && (
            <div style={{ marginTop: "20px" }}>
              <button
                disabled={currentPage === 1}
                onClick={() =>
                  setCurrentPage((prev) => prev - 1)
                }
              >
                Previous
              </button>

              <span style={{ margin: "0 15px" }}>
                Page {currentPage} of {totalPages}
              </span>

              <button
                disabled={currentPage >= totalPages}
                onClick={() =>
                  setCurrentPage((prev) => prev + 1)
                }
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Product;
