import { selectTotalPrice } from "@/redux/features/cart-slice";
import { useAppSelector } from "@/redux/store";
import { getWhatsAppOrderUrl } from "@/utils/whatsapp";
import { formatPrice, getEffectivePrice } from "@/utils/price";
import React from "react";
import { useSelector } from "react-redux";

const OrderSummary = () => {
  const cartItems = useAppSelector((state) => state.cartReducer.items);
  const totalPrice = useSelector(selectTotalPrice);
  const whatsappOrderUrl = getWhatsAppOrderUrl(cartItems, totalPrice);

  return (
    <div className="lg:max-w-[455px] w-full">
      {/* <!-- order list box --> */}
      <div className="bg-white shadow-1 rounded-[10px]">
        <div className="border-b border-gray-3 py-5 px-4 sm:px-8.5">
          <h3 className="font-medium text-xl text-dark">Order Summary</h3>
        </div>

        <div className="pt-2.5 pb-8.5 px-4 sm:px-8.5">
          {/* <!-- title --> */}
          <div className="flex items-center justify-between py-5 border-b border-gray-3">
            <div>
              <h4 className="font-medium text-dark">Product</h4>
            </div>
            <div>
              <h4 className="font-medium text-dark text-right">Subtotal</h4>
            </div>
          </div>

          {/* <!-- product item --> */}
          {cartItems.map((item, key) => (
            <div key={key} className="flex items-center justify-between py-5 border-b border-gray-3">
              <div>
                <p className="text-dark">{item.title}</p>
              </div>
              <div>
                <p className="text-dark text-right">
                  ${formatPrice(getEffectivePrice(item) * item.quantity)}
                </p>
              </div>
            </div>
          ))}

          {/* <!-- total --> */}
          <div className="flex items-center justify-between pt-5">
            <div>
              <p className="font-medium text-lg text-dark">Total</p>
            </div>
            <div>
              <p className="font-medium text-lg text-dark text-right">
                ${formatPrice(totalPrice)}
              </p>
            </div>
          </div>

          <a
            href={whatsappOrderUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-7.5 flex min-h-[50px] w-full items-center justify-center gap-2 rounded-md bg-[#25D366] px-6 text-center font-medium text-white ease-out duration-200 hover:bg-[#1fb357]"
          >
            <svg
              className="shrink-0"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M20.5 11.8C20.5 16.45 16.71 20.2 12.03 20.2C10.55 20.2 9.16 19.83 7.95 19.17L3.5 20.5L4.87 16.22C4.09 14.93 3.63 13.42 3.63 11.8C3.63 7.15 7.42 3.4 12.1 3.4C16.78 3.4 20.5 7.15 20.5 11.8Z"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M9.15 8.6C9.38 8.15 9.55 8.12 9.9 8.12H10.42C10.58 8.12 10.79 8.17 10.95 8.55L11.5 9.87C11.66 10.24 11.57 10.41 11.43 10.58L11.02 11.08C10.88 11.24 10.77 11.38 10.91 11.62C11.28 12.27 11.78 12.83 12.38 13.27C12.95 13.7 13.36 13.85 13.62 13.56L14.13 12.98C14.31 12.77 14.52 12.75 14.77 12.84L16.22 13.46C16.58 13.62 16.64 13.82 16.59 14.13C16.45 14.93 15.75 15.53 14.95 15.53C14.15 15.53 12.56 15.18 10.98 13.76C9.58 12.5 8.71 10.93 8.71 10.08C8.71 9.55 8.91 9.07 9.15 8.6Z"
                fill="currentColor"
              />
            </svg>
            Order on WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
};

export default OrderSummary;
