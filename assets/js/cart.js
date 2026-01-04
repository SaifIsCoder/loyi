'use strict';

/**
 * Universal Cart & Wishlist Manager
 * Works across all pages - automatically wires up product cards
 */

(function () {
  // Utilities
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  // Storage keys
  const CART_KEY = "casmart_cart_v1";
  const WISHLIST_KEY = "casmart_wishlist_v1";

  // State
  let cart = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
  let wishlist = JSON.parse(localStorage.getItem(WISHLIST_KEY) || "[]");

  // Elements (may not exist on all pages)
  const cartModal = $("#cart-modal");
  const cartItemsEl = $("#cart-items");
  const cartSubtotalEl = $("#cart-subtotal");
  const cartCountEl = $("#cart-count");
  const wishlistCountEl = $("#wishlist-count");
  const openCartBtn = $("#open-cart-btn");
  const closeCartBtn = $("#close-cart");
  const clearCartBtn = $("#clear-cart");
  const checkoutBtn = $("#checkout-btn");
  const openWishlistBtn = $("#open-wishlist-btn");

  // Helpers
  function save() {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
  }

  function formatPrice(num) {
    return "£" + Number(num || 0).toFixed(2);
  }

  function escapeHtml(str) {
    return (str + "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  /**
   * Show toast notification (replaces alert)
   * @param {string} message - Message to display
   * @param {string} type - 'success', 'error', 'info', 'warning'
   * @param {number} duration - Duration in milliseconds (default: 3000)
   */
  function showToast(message, type = 'info', duration = 3000) {
    const toast = document.createElement('div');
    const bgColor = {
      success: '#28a745',
      error: '#dc3545',
      info: '#17a2b8',
      warning: '#ffc107'
    }[type] || '#17a2b8';
    
    toast.textContent = message;
    toast.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: ${bgColor};
      color: #fff;
      padding: 12px 20px;
      border-radius: 6px;
      z-index: 10000;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      animation: slideIn 0.3s ease-out;
      max-width: 400px;
      word-wrap: break-word;
    `;
    
    // Add animation
    if (!document.querySelector('#toast-styles')) {
      const style = document.createElement('style');
      style.id = 'toast-styles';
      style.textContent = `
        @keyframes slideIn {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        @keyframes slideOut {
          from {
            transform: translateX(0);
            opacity: 1;
          }
          to {
            transform: translateX(100%);
            opacity: 0;
          }
        }
      `;
      document.head.appendChild(style);
    }
    
    document.body.appendChild(toast);
    
    setTimeout(() => {
      toast.style.animation = 'slideOut 0.3s ease-out';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }

  /**
   * Show confirmation dialog (replaces confirm)
   * @param {string} message - Confirmation message
   * @returns {Promise<boolean>} - Promise that resolves to true if confirmed
   */
  function showConfirm(message) {
    return new Promise((resolve) => {
      const overlay = document.createElement('div');
      overlay.style.cssText = `
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.5);
        z-index: 10001;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
      `;
      
      const dialog = document.createElement('div');
      dialog.style.cssText = `
        background: #fff;
        border-radius: 12px;
        padding: 24px;
        max-width: 400px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.2);
      `;
      
      dialog.innerHTML = `
        <p style="margin: 0 0 20px 0; font-size: 16px; color: #333;">${escapeHtml(message)}</p>
        <div style="display: flex; gap: 10px; justify-content: flex-end;">
          <button class="confirm-cancel" style="
            padding: 8px 16px;
            border: 1px solid #ddd;
            background: #fff;
            border-radius: 6px;
            cursor: pointer;
            font-size: 14px;
          ">Cancel</button>
          <button class="confirm-ok" style="
            padding: 8px 16px;
            border: none;
            background: #dc3545;
            color: #fff;
            border-radius: 6px;
            cursor: pointer;
            font-size: 14px;
          ">Confirm</button>
        </div>
      `;
      
      overlay.appendChild(dialog);
      document.body.appendChild(overlay);
      
      const cleanup = () => {
        overlay.style.opacity = '0';
        overlay.style.transition = 'opacity 0.2s';
        setTimeout(() => overlay.remove(), 200);
      };
      
      dialog.querySelector('.confirm-ok').addEventListener('click', () => {
        cleanup();
        resolve(true);
      });
      
      dialog.querySelector('.confirm-cancel').addEventListener('click', () => {
        cleanup();
        resolve(false);
      });
      
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
          cleanup();
          resolve(false);
        }
      });
    });
  }

  /**
   * Extract product data from a product card element
   * Works with standard product card structure
   */
  function getProductDataFromCard(cardEl) {
    if (!cardEl) return null;
    
    // Try multiple selectors for title
    const titleEl = cardEl.querySelector(".card-title a") || 
                    cardEl.querySelector(".card-title") ||
                    cardEl.querySelector("h3 a") ||
                    cardEl.querySelector("h3");
    const title = titleEl ? titleEl.textContent.trim() : 'Product';
    
    // Try multiple selectors for image
    const imgEl = cardEl.querySelector("img");
    const img = imgEl ? imgEl.getAttribute("src") || imgEl.src : '';
    
    // Try multiple selectors for price
    let price = null;
    const priceData = cardEl.querySelector(".card-price data[value]");
    if (priceData) {
      price = parseFloat(priceData.getAttribute("value"));
    } else {
      // Try alternative price selectors
      const priceText = cardEl.querySelector(".card-price") || 
                       cardEl.querySelector(".price");
      if (priceText) {
        const priceMatch = priceText.textContent.match(/[\d.]+/);
        if (priceMatch) {
          price = parseFloat(priceMatch[0]);
        }
      }
    }
    
    return { title, img, price };
  }

  /**
   * Update cart and wishlist count badges in header
   */
  function renderCounts() {
    const cartTotal = cart.reduce((s, i) => s + (i.quantity || 0), 0);
    const wishlistTotal = wishlist.length || 0;
    
    // Update cart count - try multiple selectors
    if (cartCountEl) {
      cartCountEl.textContent = cartTotal || 0;
    } else {
      // Try to find cart badge in header
      const headerCartBadge = document.querySelector('.header-action-btn .btn-badge') ||
                              document.querySelector('[data-cart-count]');
      if (headerCartBadge) {
        headerCartBadge.textContent = cartTotal || 0;
        headerCartBadge.style.display = cartTotal > 0 ? '' : 'none';
      }
    }
    
    // Update wishlist count
    if (wishlistCountEl) {
      wishlistCountEl.textContent = wishlistTotal || 0;
    } else {
      // Try to find wishlist badge in header
      const headerWishlistBadges = document.querySelectorAll('.header-action-btn .btn-badge');
      if (headerWishlistBadges.length > 1) {
        headerWishlistBadges[1].textContent = wishlistTotal || 0;
        headerWishlistBadges[1].style.display = wishlistTotal > 0 ? '' : 'none';
      }
    }
  }

  /**
   * Render cart items in modal (if modal exists)
   */
  function renderCart() {
    if (!cartItemsEl) {
      renderCounts();
      return;
    }

    cartItemsEl.innerHTML = "";
    if (cart.length === 0) {
      cartItemsEl.innerHTML = "<p>Your cart is empty.</p>";
      if (cartSubtotalEl) {
        cartSubtotalEl.textContent = formatPrice(0);
      }
      renderCounts();
      return;
    }

    cart.forEach((item, idx) => {
      const itemEl = document.createElement("div");
      itemEl.className = "cart-item";
      itemEl.innerHTML = `
        <img src="${escapeHtml(item.img || '')}" alt="${escapeHtml(item.title)}">
        <div class="meta">
          <h4>${escapeHtml(item.title)}</h4>
          <p>${formatPrice(item.price)} x ${item.quantity} = <strong>${formatPrice(item.price * item.quantity)}</strong></p>
        </div>
        <div class="actions">
          <button class="btn-small btn-decrease" data-idx="${idx}">-</button>
          <button class="btn-small btn-increase" data-idx="${idx}">+</button>
          <button class="btn-small btn-remove" data-idx="${idx}">Delete</button>
        </div>
      `;
      cartItemsEl.appendChild(itemEl);
    });

    if (cartSubtotalEl) {
      const subtotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
      cartSubtotalEl.textContent = formatPrice(subtotal);
    }
    renderCounts();
  }

  function renderWishlist() {
    renderCounts();
  }

  // ========== PUBLIC API ==========
  
  /**
   * Add product to cart
   * @param {Object} product - { title, img, price }
   */
  window.addToCart = function(product) {
    if (!product || product.price == null) {
      showToast("Unable to read product price.", "error");
      return;
    }
    const existing = cart.find((i) => i.title === product.title);
    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({ ...product, quantity: 1 });
    }
    save();
    renderCart();
    
    // Show feedback
    showToast(`Added to cart: ${product.title}`, "success");
  };

  /**
   * Remove item from cart by index
   */
  window.removeFromCart = function(index) {
    cart.splice(index, 1);
    save();
    renderCart();
  };

  /**
   * Change quantity of cart item
   */
  window.changeQuantity = function(index, delta) {
    const item = cart[index];
    if (!item) return;
    item.quantity += delta;
    if (item.quantity < 1) item.quantity = 1;
    save();
    renderCart();
  };

  /**
   * Clear entire cart
   */
  window.clearCart = async function() {
    const confirmed = await showConfirm("Clear all items from the cart?");
    if (!confirmed) return;
    cart = [];
    save();
    renderCart();
    showToast("Cart cleared", "success");
  };

  /**
   * Add product to wishlist
   */
  window.addToWishlist = function(product) {
    if (!product) return;
    if (wishlist.find((i) => i.title === product.title)) {
      showToast("Already in wishlist", "info");
      return;
    }
    wishlist.push(product);
    save();
    renderWishlist();
    showToast("Added to wishlist", "success");
  };

  /**
   * Wire up all product cards on the page
   * Automatically finds .product-card elements and attaches handlers
   */
  function wireProductButtons() {
    document.querySelectorAll(".product-card").forEach((card) => {
      const cartBtn = card.querySelector(".cart-btn");
      const wishlistBtn = card.querySelector(".wishlist-btn");
      const product = getProductDataFromCard(card);
      
      if (cartBtn && product) {
        // Remove existing listeners to avoid duplicates
        const newCartBtn = cartBtn.cloneNode(true);
        cartBtn.parentNode.replaceChild(newCartBtn, cartBtn);
        newCartBtn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          addToCart(product);
        });
      }
      
      if (wishlistBtn && product) {
        // Remove existing listeners to avoid duplicates
        const newWishlistBtn = wishlistBtn.cloneNode(true);
        wishlistBtn.parentNode.replaceChild(newWishlistBtn, wishlistBtn);
        newWishlistBtn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          addToWishlist(product);
        });
      }
    });
  }

  /**
   * Use event delegation for dynamically added product cards
   */
  function setupEventDelegation() {
    // Delegate clicks on product list/cards container
    document.addEventListener('click', (e) => {
      const cartBtn = e.target.closest('.cart-btn');
      const wishlistBtn = e.target.closest('.wishlist-btn');
      
      if (cartBtn) {
        const card = cartBtn.closest('.product-card');
        if (card) {
          e.preventDefault();
          e.stopPropagation();
          const product = getProductDataFromCard(card);
          if (product) {
            addToCart(product);
          }
        }
      }
      
      if (wishlistBtn) {
        const card = wishlistBtn.closest('.product-card');
        if (card) {
          e.preventDefault();
          e.stopPropagation();
          const product = getProductDataFromCard(card);
          if (product) {
            addToWishlist(product);
          }
        }
      }
    });
  }

  // ========== INITIALIZATION ==========

  // Setup cart modal controls (if modal exists)
  if (openCartBtn && cartModal) {
    openCartBtn.addEventListener("click", () => {
      cartModal.classList.add("open");
      cartModal.setAttribute("aria-hidden", "false");
      renderCart();
    });
  }

  if (closeCartBtn && cartModal) {
    closeCartBtn.addEventListener("click", () => {
      cartModal.classList.remove("open");
      cartModal.setAttribute("aria-hidden", "true");
    });
  }

  if (clearCartBtn) {
    clearCartBtn.addEventListener("click", clearCart);
  }

  // Delegate cart body actions (if cart modal exists)
  if (cartItemsEl) {
    cartItemsEl.addEventListener("click", (e) => {
      const idx = e.target.getAttribute("data-idx");
      if (e.target.classList.contains("btn-remove")) {
        return removeFromCart(Number(idx));
      }
      if (e.target.classList.contains("btn-increase")) {
        return changeQuantity(Number(idx), 1);
      }
      if (e.target.classList.contains("btn-decrease")) {
        return changeQuantity(Number(idx), -1);
      }
    });
  }

  // Wishlist button handler (if exists)
  if (openWishlistBtn) {
    openWishlistBtn.addEventListener("click", () => {
      if (wishlist.length === 0) {
        showToast("Wishlist is empty", "info");
        return;
      }
      const titles = wishlist.map((i) => i.title).join(", ");
      showToast(`Wishlist: ${titles}`, "info", 5000);
    });
  }

  // Handle keyboard Esc to close cart
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && cartModal) {
      cartModal.classList.remove("open");
      cartModal.setAttribute("aria-hidden", "true");
    }
  });

  // Setup event delegation for product cards
  setupEventDelegation();

  // Initial wire up of existing product cards
  wireProductButtons();

  // Initial render
  renderCart();
  renderWishlist();

  // Re-wire buttons when DOM changes (for dynamically added content)
  // Only observe product containers, not entire body for better performance
  const productContainers = document.querySelectorAll('.product-list, .product-grid, .category-list, .blog-list, main');
  
  // Throttled callback to avoid excessive re-renders
  let throttleTimeout;
  const throttledUpdate = () => {
    clearTimeout(throttleTimeout);
    throttleTimeout = setTimeout(() => {
      wireProductButtons();
      renderCounts();
    }, 100);
  };
  
  const observer = new MutationObserver((mutations) => {
    // Only process if product cards were added/removed
    const hasProductChanges = mutations.some(mutation => 
      Array.from(mutation.addedNodes).some(node => 
        node.nodeType === 1 && (node.classList?.contains('product-card') || node.querySelector?.('.product-card'))
      )
    );
    if (hasProductChanges) {
      throttledUpdate();
    }
  });

  // Observe only product containers, not entire body
  if (productContainers.length > 0) {
    productContainers.forEach(container => {
      observer.observe(container, {
        childList: true,
        subtree: true
      });
    });
  } else {
    // Fallback: observe body but with throttling
    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  // Expose wireProductButtons globally for manual calls
  window.wireProductButtons = wireProductButtons;
  
  // Expose showToast globally for use in other scripts
  window.showToast = showToast;
  window.showConfirm = showConfirm;

  console.log('Universal Cart System initialized');
})();

