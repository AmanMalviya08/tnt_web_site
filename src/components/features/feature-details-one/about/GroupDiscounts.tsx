import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../../../../redux/store";
import { fetchPackageById } from "../../../../redux/features/placeDetailSlice";
import { useParams } from "react-router-dom";
import type { GroupDiscount } from "../../../../types/TourPackage";

const GroupDiscounts = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { data } = useSelector((state: RootState) => state.placeDetail);
  const params = useParams();
  const packageId = params.id;

  useEffect(() => {
    if (!packageId) return;
    dispatch(fetchPackageById(packageId));
  }, [dispatch, packageId]);

  const groupDiscounts: GroupDiscount[] = data?.groupDiscounts || [];
  const basePricePerPerson = data?.basePricePerPerson || 0;

  // Don't render if no group discounts
  if (groupDiscounts.length === 0) {
    return null;
  }

  return (
    <div className="tg-tour-about-inner mb-40">
      <h4 className="tg-tour-about-title mb-20">Group Discounts</h4>
      <div className="table-responsive">
        <table className="table table-bordered">
          <thead className="table-light">
            <tr>
              <th className="text-center">Group Size</th>
              <th className="text-center">Discount</th>
              <th className="text-center">Price per Person</th>
            </tr>
          </thead>
          <tbody>
            {groupDiscounts.map((discount: GroupDiscount, index: number) => {
              const discountedPrice =
                basePricePerPerson -
                (basePricePerPerson * discount.discountPercent) / 100;
              return (
                <tr key={index}>
                  <td className="text-center">
                    <strong>{discount.minPersons}+ persons</strong>
                  </td>
                  <td className="text-center text-success">
                    <strong>{discount.discountPercent}% OFF</strong>
                  </td>
                  <td className="text-center">
                    <strong>₹{discountedPrice.toFixed(2)}</strong>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-muted small mt-15">
        💡 <em>Group discounts are automatically applied at checkout based on the number of adults</em>
      </p>
    </div>
  );
};

export default GroupDiscounts;
