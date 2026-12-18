export const addInWishList = async (listingId: string, setIsInWishlist: React.Dispatch<React.SetStateAction<boolean>>) => {
  const baseUrl = process.env.BASE_API_URL;
  try {
    const response = await fetch(
      `${baseUrl}/api/v1/wishLists`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ listingId: listingId }),
        credentials: "include", // Send cookies for auth
      }
    );

    const result = await response.json();

    if (result.success) {
      setIsInWishlist(!result.data.isInWishlist);
    }
    console.log("Wishlist result:", result);
    return result;
  } catch (error) {
    console.error("Failed to save wishlist", error);
    return { success: false };
  }
};
