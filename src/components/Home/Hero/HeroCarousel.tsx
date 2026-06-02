"use client";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";

// Import Swiper styles
import "swiper/css/pagination";
import "swiper/css";

import Image from "next/image";
import Link from "next/link";
import { HomepageBanner } from "@/types/banner";

const HeroCarousal = ({ banners }: { banners: HomepageBanner[] }) => {
  return (
    <Swiper
      spaceBetween={30}
      centeredSlides={true}
      autoplay={{
        delay: 2500,
        disableOnInteraction: false,
      }}
      pagination={{
        clickable: true,
      }}
      modules={[Autoplay, Pagination]}
      className="hero-carousel"
    >
      {banners.map((banner) => (
        <SwiperSlide key={banner.id}>
          <div className="flex items-center pt-6 sm:pt-0 flex-col-reverse sm:flex-row">
            <div className="max-w-[394px] py-10 sm:py-15 lg:py-24.5 pl-4 sm:pl-7.5 lg:pl-12.5">
              {(banner.eyebrow || banner.subtitle) && (
                <div className="flex items-center gap-4 mb-7.5 sm:mb-10">
                  {banner.eyebrow && (
                    <span className="block font-semibold text-heading-3 sm:text-heading-1 text-blue">
                      {banner.eyebrow}
                    </span>
                  )}
                  {banner.subtitle && (
                    <span className="block text-dark text-sm sm:text-custom-1 sm:leading-[24px]">
                      {banner.subtitle}
                    </span>
                  )}
                </div>
              )}

              <h1 className="font-semibold text-dark text-xl sm:text-3xl mb-3">
                <Link href={banner.buttonUrl || "/shop"}>
                  {banner.title}
                </Link>
              </h1>

              {banner.description && <p>{banner.description}</p>}

              {banner.buttonLabel && (
                <Link
                  href={banner.buttonUrl || "/shop"}
                  className="inline-flex font-medium text-white text-custom-sm rounded-md bg-dark py-3 px-9 ease-out duration-200 hover:bg-blue mt-10"
                >
                  {banner.buttonLabel}
                </Link>
              )}
            </div>

            {banner.imageUrl && (
              <div className="relative h-[260px] w-[300px] sm:h-[358px] sm:w-[351px]">
                <Image
                  src={banner.imageUrl}
                  alt={banner.title}
                  fill
                  sizes="(max-width: 640px) 300px, 351px"
                  className="object-contain"
                  priority
                />
              </div>
            )}
          </div>
        </SwiperSlide>
      ))}
    </Swiper>
  );
};

export default HeroCarousal;
