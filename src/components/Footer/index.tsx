import Link from "next/link";
import React from "react";

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="overflow-hidden">
      <div className="max-w-[1170px] mx-auto px-4 sm:px-8 xl:px-0">
        <div className="flex flex-wrap gap-10 xl:gap-19 xl:justify-between pt-17.5 xl:pt-22.5 pb-10 xl:pb-15">
          <div className="max-w-[330px] w-full">
            <h2 className="mb-7.5 text-custom-1 font-medium text-dark">
              Help & Support
            </h2>

            <ul className="flex flex-col gap-3">
              <li>snapGo tech catalog orders are handled directly on WhatsApp.</li>
              <li>
                <a
                  href="https://wa.me/96171255749"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-dark hover:text-blue ease-out duration-200"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue/10 text-blue">
                    <svg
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
                    </svg>
                  </span>
                  (+961) 71 255 749
                </a>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="ease-out duration-200 hover:text-blue"
                >
                  Contact us
                </Link>
              </li>
            </ul>
          </div>

          <div className="w-full sm:w-auto">
            <h2 className="mb-7.5 text-custom-1 font-medium text-dark">
              Catalog
            </h2>

            <ul className="flex flex-col gap-3.5">
              <li>
                <Link
                  className="ease-out duration-200 hover:text-blue"
                  href="/shop"
                >
                  Shop
                </Link>
              </li>
              <li>
                <Link
                  className="ease-out duration-200 hover:text-blue"
                  href="/cart"
                >
                  Cart
                </Link>
              </li>
              <li>
                <Link className="ease-out duration-200 hover:text-blue" href="/">
                  Featured products
                </Link>
              </li>
            </ul>
          </div>

          <div className="w-full sm:w-auto">
            <h2 className="mb-7.5 text-custom-1 font-medium text-dark">
              Quick Links
            </h2>

            <ul className="flex flex-col gap-3">
              <li>
                <Link
                  className="ease-out duration-200 hover:text-blue"
                  href="/contact"
                >
                  Contact
                </Link>
              </li>
              <li>
                <Link
                  className="ease-out duration-200 hover:text-blue"
                  href="/shop"
                >
                  Browse categories
                </Link>
              </li>
              <li>
                <a
                  className="ease-out duration-200 hover:text-blue"
                  href="https://wa.me/96171255749"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  WhatsApp support
                </a>
              </li>
            </ul>
          </div>

          <div className="max-w-[270px] w-full sm:w-auto">
            <h2 className="mb-7.5 text-custom-1 font-medium text-dark">
              How Orders Work
            </h2>

            <p className="text-custom-sm">
              Add products to the cart, adjust quantities, then send the order
              list to WhatsApp in one tap.
            </p>
          </div>
        </div>
      </div>

      <div className="py-5 xl:py-7.5 bg-gray-1">
        <div className="max-w-[1170px] mx-auto px-4 sm:px-8 xl:px-0">
          <div className="flex gap-5 flex-wrap items-center justify-between">
            <p className="text-dark font-medium">
              &copy; {year}. All rights reserved by snapGo tech.
            </p>
            <a
              href="https://wa.me/96171255749"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-blue hover:text-blue-dark ease-out duration-200"
            >
              Order on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
