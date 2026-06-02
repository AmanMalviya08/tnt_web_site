/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';
import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { toast } from "react-hot-toast";
import { useState, useEffect } from "react";
import { addToWishlist, fetchWishlist } from "../../../../redux/features/WishlistWorking";

const WishlistArea = () => {
  const dispatch = useDispatch();
  const [wishlistItems, setWishlistItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const userId = localStorage.getItem("userId");

  const getWishlist = async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const data = await dispatch(fetchWishlist(userId) as any) 
      setWishlistItems(data.payload.packageId || [])
    } catch (err: any) {
      toast.error(err.message || "Failed to fetch wishlist");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getWishlist();
  }, []);

  // ✅ Update local storage when wishlist changes
  useEffect(() => {
    if (wishlistItems.length > 0) {
      // Get existing wishlist from localStorage
      const storedWishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
      
      // Filter out any items that are no longer in the wishlist
      const updatedWishlist = storedWishlist.filter((storedItem: any) => 
        wishlistItems.some(item => item.id === storedItem.id)
      );
      
      // Add any new items from wishlist that aren't in localStorage
      wishlistItems.forEach(item => {
        if (!updatedWishlist.some((storedItem: any) => storedItem.id === item.id)) {
          updatedWishlist.push({
            id: item.id,
            title: item.title || item.packageName,
            rating: item.rating,
            price: item.price || item.basePricePerPerson,
            category: item.category,
            city: item.city,
            coverImage: item.coverImage,
            location: item.location,
            thumb: item.thumb,
            totalReviews: item.totalReviews,
            isWishlist: true
          });
        }
      });
      
      localStorage.setItem('wishlist', JSON.stringify(updatedWishlist));
    } else {
      // If wishlist is empty, remove all wishlist items from localStorage
      localStorage.removeItem('wishlist');
    }
  }, [wishlistItems]);

  // ✅ Remove from wishlist (toggle API)
  const handleRemoveFromWishlist = async (placeId: any) => {
    if (!userId) return;
    try {
      await dispatch(addToWishlist({ userId, packageId: placeId }) as any)
      
      toast.success("Removed from wishlist");
      
      // Update state
      setWishlistItems((prev) => prev.filter((item) => item.id !== placeId));
      
      // Also remove from localStorage immediately
      const storedWishlist = JSON.parse(localStorage.getItem('wishlist') || '[]');
      const updatedWishlist = storedWishlist.filter((item: any) => item.id !== placeId);
      localStorage.setItem('wishlist', JSON.stringify(updatedWishlist));
      
    } catch (err: any) {
      toast.error(err.message || "Failed to remove item");
    }
  };

  return (
    <div className="cart-area pb-100 pt-105">
      <div className="container">
        <div className="row">
          <div className="col-12">
            {loading ? (
              <p className="text-center py-5">Loading wishlist...</p>
            ) : wishlistItems.length === 0 ? (
              <div className="mb-30">
                <div className="empty_bag text-center">
                  <p className="py-3">Your Wishlist is Empty</p>
                  <Link to={"/tour-grid-1"} className="tg-btn">
                    Go To Features
                  </Link>
                </div>
              </div>
            ) : (
              <form onClick={(e) => e.preventDefault()}>
                <div className="row gutter-y-30 gx-5">
                  <div className="tg-cart-table-content table-responsive mb-30">
                    <table className="table">
                      <thead>
                        <tr>
                          <th>Item</th>
                          <th className="price">Price</th>
                          <th className="product-quantity">Add to Cart</th>
                          <th>Remove</th>
                        </tr>
                      </thead>
                      <tbody>
                        {wishlistItems.map((item: any, i: any) => (
                          <tr key={i}>
                            <td className="product-thumbnail">
                              <Link className="thumb" to={`/tour-details/${item.id}`}>
                                <img src={item.coverImage} alt={item.packageName?.slice(0,5) || item.title?.slice(0,5)} />
                              </Link>
                              <Link className="texts" to={`/tour-details/${item.id}`}>
                                {item.packageName || item.title}
                              </Link>
                            </td>
                            <td className="product-price2">
                              <span className="amount">{item.basePricePerPerson || item.price || 'Price not Available'}</span>
                            </td>
                            <td className="product-add-to-cart">
                              <Link to={`/tour-details/${item.id}`}>
                              <button
                                className="tg-btn"
                                >
                                Book Now
                              </button>
                                </Link>
                            </td>
                            <td className="product-remove">
                              <a
                                onClick={() => handleRemoveFromWishlist(item.id)}
                                style={{ cursor: "pointer" }}
                              >
                                <i className="fa fa-times"></i>
                              </a>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WishlistArea;