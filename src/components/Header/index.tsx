"use client";

import { useCartModalContext } from "@/app/context/CartSidebarModalContext";
import { selectTotalPrice } from "@/redux/features/cart-slice";
import { useAppSelector } from "@/redux/store";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import CustomSelect from "./CustomSelect";
import { menuData } from "./menuData";

const Header = () => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [navigationOpen, setNavigationOpen] = useState(false);
  const [stickyMenu, setStickyMenu] = useState(false);
  const { openCartModal } = useCartModalContext();

  const cartItems = useAppSelector((state) => state.cartReducer.items);
  const totalPrice = useSelector(selectTotalPrice);

  useEffect(() => {
    const handleStickyMenu = () => {
      setStickyMenu(window.scrollY >= 80);
    };

    window.addEventListener("scroll", handleStickyMenu);
    handleStickyMenu();

    return () => {
      window.removeEventListener("scroll", handleStickyMenu);
    };
  }, []);

  const options = [
    { label: "All Categories", value: "0" },
    { label: "Desktop", value: "1" },
    { label: "Laptop", value: "2" },
    { label: "Monitor", value: "3" },
    { label: "Phone", value: "4" },
    { label: "Watch", value: "5" },
    { label: "Mouse", value: "6" },
    { label: "Tablet", value: "7" },
  ];

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const query = searchQuery.trim();

    if (query) {
      router.push(`/shop?q=${encodeURIComponent(query)}`);
      return;
    }

    router.push("/shop");
  };

  return (
    <header
      className={`fixed left-0 top-0 w-full z-9999 bg-white transition-all ease-in-out duration-300 ${
        stickyMenu ? "shadow" : ""
      }`}
    >
      <div className="max-w-[1170px] mx-auto px-4 sm:px-7.5 xl:px-0">
        <div
          className={`flex flex-col lg:flex-row gap-5 items-end lg:items-center xl:justify-between ease-out duration-200 ${
            stickyMenu ? "py-4" : "py-6"
          }`}
        >
          <div className="xl:w-auto flex-col sm:flex-row w-full flex sm:justify-between sm:items-center gap-5 sm:gap-10">
            <Link className="flex-shrink-0" href="/">
              <Image
                src="/images/logo/logo.svg"
                alt="Logo"
                width={219}
                height={36}
              />
            </Link>

            <div className="max-w-[475px] w-full">
              <form onSubmit={handleSearch}>
                <div className="flex items-center">
                  <CustomSelect options={options} />

                  <div className="relative max-w-[333px] sm:min-w-[333px] w-full">
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 inline-block w-px h-5.5 bg-gray-4"></span>
                    <input
                      onChange={(event) => setSearchQuery(event.target.value)}
                      value={searchQuery}
                      type="search"
                      name="search"
                      id="search"
                      placeholder="I am shopping for..."
                      autoComplete="off"
                      className="custom-search w-full rounded-r-[5px] bg-gray-1 !border-l-0 border border-gray-3 py-2.5 pl-4 pr-10 outline-none ease-in duration-200"
                    />

                    <button
                      type="submit"
                      id="search-btn"
                      aria-label="Search"
                      className="flex items-center justify-center absolute right-3 top-1/2 -translate-y-1/2 ease-in duration-200 hover:text-blue"
                    >
                      <svg
                        className="fill-current"
                        width="18"
                        height="18"
                        viewBox="0 0 18 18"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <path
                          d="M17.2687 15.6656L12.6281 11.8969C14.5406 9.28123 14.3437 5.5406 11.9531 3.1781C10.6875 1.91248 8.99995 1.20935 7.19995 1.20935C5.39995 1.20935 3.71245 1.91248 2.44683 3.1781C-0.168799 5.79373 -0.168799 10.0687 2.44683 12.6844C3.71245 13.95 5.39995 14.6531 7.19995 14.6531C8.91558 14.6531 10.5187 14.0062 11.7843 12.8531L16.4812 16.65C16.5937 16.7344 16.7343 16.7906 16.875 16.7906C17.0718 16.7906 17.2406 16.7062 17.3531 16.5656C17.5781 16.2844 17.55 15.8906 17.2687 15.6656ZM7.19995 13.3875C5.73745 13.3875 4.38745 12.825 3.34683 11.7844C1.20933 9.64685 1.20933 6.18748 3.34683 4.0781C4.38745 3.03748 5.73745 2.47498 7.19995 2.47498C8.66245 2.47498 10.0125 3.03748 11.0531 4.0781C13.1906 6.2156 13.1906 9.67498 11.0531 11.7844C10.0406 12.825 8.66245 13.3875 7.19995 13.3875Z"
                          fill=""
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>

          <div className="flex w-full lg:w-auto items-center gap-7.5">
            <a
              href="https://wa.me/96171255749"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden xl:flex items-center gap-3.5"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue/10 text-blue">
                <svg
                  width="22"
                  height="22"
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
              </span>

              <div>
                <span className="block text-2xs text-dark-4 uppercase">
                  WhatsApp Orders
                </span>
                <p className="font-medium text-custom-sm text-dark">
                  (+961) 71 255 749
                </p>
              </div>
            </a>

            <span className="hidden xl:block w-px h-7.5 bg-gray-4"></span>

            <div className="flex w-full lg:w-auto justify-between items-center gap-5">
              <button
                onClick={openCartModal}
                className="flex items-center gap-2.5"
                type="button"
              >
                <span className="inline-block relative">
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M1.75 2.75H3.8L5.62 14.08C5.77 15.02 6.58 15.7 7.53 15.7H17.3C18.2 15.7 18.98 15.08 19.18 14.2L20.5 8.25H5.08"
                      stroke="#3C50E0"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M8 20.25C8.69 20.25 9.25 19.69 9.25 19C9.25 18.31 8.69 17.75 8 17.75C7.31 17.75 6.75 18.31 6.75 19C6.75 19.69 7.31 20.25 8 20.25Z"
                      fill="#3C50E0"
                    />
                    <path
                      d="M17 20.25C17.69 20.25 18.25 19.69 18.25 19C18.25 18.31 17.69 17.75 17 17.75C16.31 17.75 15.75 18.31 15.75 19C15.75 19.69 16.31 20.25 17 20.25Z"
                      fill="#3C50E0"
                    />
                  </svg>

                  <span className="flex items-center justify-center font-medium text-2xs absolute -right-2 -top-2.5 bg-blue w-4.5 h-4.5 rounded-full text-white">
                    {cartItems.length}
                  </span>
                </span>

                <div>
                  <span className="block text-2xs text-dark-4 uppercase">
                    cart
                  </span>
                  <p className="font-medium text-custom-sm text-dark">
                    ${totalPrice}
                  </p>
                </div>
              </button>

              <button
                id="Toggle"
                type="button"
                aria-label="Toggler"
                className="xl:hidden block"
                onClick={() => setNavigationOpen(!navigationOpen)}
              >
                <span className="block relative cursor-pointer w-5.5 h-5.5">
                  <span className="du-block absolute right-0 w-full h-full">
                    <span
                      className={`block relative top-0 left-0 bg-dark rounded-sm w-0 h-0.5 my-1 ease-in-out duration-200 delay-[0] ${
                        !navigationOpen ? "!w-full delay-300" : ""
                      }`}
                    ></span>
                    <span
                      className={`block relative top-0 left-0 bg-dark rounded-sm w-0 h-0.5 my-1 ease-in-out duration-200 delay-150 ${
                        !navigationOpen ? "!w-full delay-400" : ""
                      }`}
                    ></span>
                    <span
                      className={`block relative top-0 left-0 bg-dark rounded-sm w-0 h-0.5 my-1 ease-in-out duration-200 delay-200 ${
                        !navigationOpen ? "!w-full delay-500" : ""
                      }`}
                    ></span>
                  </span>

                  <span className="block absolute right-0 w-full h-full rotate-45">
                    <span
                      className={`block bg-dark rounded-sm ease-in-out duration-200 delay-300 absolute left-2.5 top-0 w-0.5 h-full ${
                        !navigationOpen ? "!h-0 delay-[0]" : ""
                      }`}
                    ></span>
                    <span
                      className={`block bg-dark rounded-sm ease-in-out duration-200 delay-400 absolute left-0 top-2.5 w-full h-0.5 ${
                        !navigationOpen ? "!h-0 dealy-200" : ""
                      }`}
                    ></span>
                  </span>
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-3">
        <div className="max-w-[1170px] mx-auto px-4 sm:px-7.5 xl:px-0">
          <nav
            className={`w-[288px] absolute right-4 top-full xl:static xl:w-auto h-0 xl:h-auto invisible xl:visible xl:flex items-center justify-between ${
              navigationOpen
                ? "!visible bg-white shadow-lg border border-gray-3 !h-auto max-h-[400px] overflow-y-scroll rounded-md p-5"
                : ""
            }`}
          >
            <ul className="flex xl:items-center flex-col xl:flex-row gap-5 xl:gap-6">
              {menuData.map((menuItem) => (
                <li
                  key={menuItem.id}
                  className="group relative before:w-0 before:h-[3px] before:bg-blue before:absolute before:left-0 before:top-0 before:rounded-b-[3px] before:ease-out before:duration-200 hover:before:w-full"
                >
                  <Link
                    href={menuItem.path || "/"}
                    className={`hover:text-blue text-custom-sm font-medium text-dark flex ${
                      stickyMenu ? "xl:py-4" : "xl:py-6"
                    }`}
                    onClick={() => setNavigationOpen(false)}
                  >
                    {menuItem.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
