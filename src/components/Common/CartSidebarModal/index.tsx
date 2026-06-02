"use client";
import React, { useEffect } from "react";

import { useCartModalContext } from "@/app/context/CartSidebarModalContext";
import {
  removeItemFromCart,
  selectTotalPrice,
} from "@/redux/features/cart-slice";
import { useAppSelector } from "@/redux/store";
import { useSelector } from "react-redux";
import SingleItem from "./SingleItem";
import Link from "next/link";
import EmptyCart from "./EmptyCart";
import { getWhatsAppOrderUrl } from "@/utils/whatsapp";
import { formatPrice } from "@/utils/price";

const CartSidebarModal = () => {
  const { isCartModalOpen, closeCartModal } = useCartModalContext();
  const cartItems = useAppSelector((state) => state.cartReducer.items);

  const totalPrice = useSelector(selectTotalPrice);
  const whatsappOrderUrl = getWhatsAppOrderUrl(cartItems, totalPrice);

  useEffect(() => {
    if (isCartModalOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [isCartModalOpen]);

  return (
    <div
      className={`fixed inset-0 z-99999 bg-dark/60 transition-opacity duration-300 ${
        isCartModalOpen
          ? "pointer-events-auto opacity-100"
          : "pointer-events-none opacity-0"
      }`}
      onClick={closeCartModal}
    >
      <div className="flex min-h-screen justify-end">
        <div
          onClick={(event) => event.stopPropagation()}
          className={`flex h-screen w-full max-w-[500px] flex-col bg-white px-4 shadow-1 transition-transform duration-300 ease-out sm:px-7.5 lg:px-11 ${
            isCartModalOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="sticky top-0 bg-white flex items-center justify-between pb-7 pt-4 sm:pt-7.5 lg:pt-11 border-b border-gray-3 mb-7.5">
            <h2 className="font-medium text-dark text-lg sm:text-2xl">
              Cart View
            </h2>
            <button
              onClick={() => closeCartModal()}
              aria-label="button for close modal"
              className="flex items-center justify-center ease-in duration-150 bg-meta text-dark-5 hover:text-dark"
            >
              <svg
                className="fill-current"
                width="30"
                height="30"
                viewBox="0 0 30 30"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M12.5379 11.2121C12.1718 10.846 11.5782 10.846 11.212 11.2121C10.8459 11.5782 10.8459 12.1718 11.212 12.5379L13.6741 15L11.2121 17.4621C10.846 17.8282 10.846 18.4218 11.2121 18.7879C11.5782 19.154 12.1718 19.154 12.5379 18.7879L15 16.3258L17.462 18.7879C17.8281 19.154 18.4217 19.154 18.7878 18.7879C19.154 18.4218 19.154 17.8282 18.7878 17.462L16.3258 15L18.7879 12.5379C19.154 12.1718 19.154 11.5782 18.7879 11.2121C18.4218 10.846 17.8282 10.846 17.462 11.2121L15 13.6742L12.5379 11.2121Z"
                  fill=""
                />
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M15 1.5625C7.57867 1.5625 1.5625 7.57867 1.5625 15C1.5625 22.4213 7.57867 28.4375 15 28.4375C22.4213 28.4375 28.4375 22.4213 28.4375 15C28.4375 7.57867 22.4213 1.5625 15 1.5625ZM3.4375 15C3.4375 8.61421 8.61421 3.4375 15 3.4375C21.3858 3.4375 26.5625 8.61421 26.5625 15C26.5625 21.3858 21.3858 26.5625 15 26.5625C8.61421 26.5625 3.4375 21.3858 3.4375 15Z"
                  fill=""
                />
              </svg>
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar">
            <div className="flex flex-col gap-6">
              {/* <!-- cart item --> */}
              {cartItems.length > 0 ? (
                cartItems.map((item, key) => (
                  <SingleItem
                    key={key}
                    item={item}
                    removeItemFromCart={removeItemFromCart}
                  />
                ))
              ) : (
                <EmptyCart />
              )}
            </div>
          </div>

          <div className="border-t border-gray-3 bg-white pt-5 pb-4 sm:pb-7.5 lg:pb-11 mt-7.5">
            <div className="flex items-center justify-between gap-5 mb-6">
              <p className="font-medium text-xl text-dark">Subtotal:</p>

              <p className="font-medium text-xl text-dark">${formatPrice(totalPrice)}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Link
                onClick={() => closeCartModal()}
                href="/cart"
                className="flex min-h-[50px] w-full items-center justify-center rounded-md bg-blue px-4 text-center font-medium text-white ease-out duration-200 hover:bg-blue-dark"
              >
                View Cart
              </Link>

              <a
                href={whatsappOrderUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => closeCartModal()}
                className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-md bg-[#25D366] px-4 text-center font-medium leading-tight text-white ease-out duration-200 hover:bg-[#1fb357]"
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
                <span>Order on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartSidebarModal;
