import React from "react";
import HeroCarousel from "./HeroCarousel";
import HeroFeature from "./HeroFeature";
import Image from "next/image";
import Link from "next/link";
import { HomepageBanner } from "@/types/banner";
import { formatPrice } from "@/utils/price";

const fallbackBanners: HomepageBanner[] = [
  {
    id: "fallback-primary",
    title: "True Wireless Noise Cancelling Headphone",
    subtitle: "Sale Off",
    eyebrow: "30%",
    description: "Premium wireless sound with quick WhatsApp ordering.",
    buttonLabel: "Shop Now",
    buttonUrl: "/shop",
    imageUrl: "/images/hero/hero-01.png",
    variant: "primary",
    sortOrder: 1,
  },
  {
    id: "fallback-secondary-1",
    title: "iPhone 14 Plus & 14 Pro Max",
    eyebrow: "limited time offer",
    imageUrl: "/images/hero/hero-02.png",
    price: 699,
    compareAtPrice: 999,
    variant: "secondary",
    sortOrder: 2,
  },
  {
    id: "fallback-secondary-2",
    title: "Wireless Headphone",
    eyebrow: "limited time offer",
    imageUrl: "/images/hero/hero-01.png",
    price: 699,
    compareAtPrice: 999,
    variant: "secondary",
    sortOrder: 3,
  },
];

const Hero = ({ banners }: { banners: HomepageBanner[] }) => {
  const visibleBanners = banners.length ? banners : fallbackBanners;
  const primaryBanners = visibleBanners.filter((banner) => banner.variant === "primary");
  const carouselBanners = primaryBanners.length ? primaryBanners : [visibleBanners[0]];
  const carouselBannerIds = new Set(carouselBanners.map((banner) => banner.id));
  const secondaryBanners = visibleBanners
    .filter(
      (banner) => banner.variant === "secondary" && !carouselBannerIds.has(banner.id)
    )
    .slice(0, 2);

  return (
    <section className="overflow-hidden pb-10 lg:pb-12.5 xl:pb-15 pt-57.5 sm:pt-45 lg:pt-30 xl:pt-51.5 bg-[#E5EAF4]">
      <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
        <div className="flex flex-wrap gap-5 xl:grid xl:grid-cols-[minmax(0,757px)_minmax(0,393px)] xl:items-stretch">
          <div
            className={
              secondaryBanners.length
                ? "w-full"
                : "w-full"
            }
          >
            <div className="relative z-1 h-full rounded-[10px] bg-white overflow-hidden">
              {/* <!-- bg shapes --> */}
              <Image
                src="/images/hero/hero-bg.png"
                alt="hero bg shapes"
                className="absolute right-0 bottom-0 -z-1"
                width={534}
                height={520}
              />

              <HeroCarousel banners={carouselBanners} />
            </div>
          </div>

          {secondaryBanners.length > 0 && (
            <div className="w-full">
              <div
                className={`grid h-full gap-5 sm:grid-cols-2 xl:grid-cols-1 xl:overflow-y-auto xl:pr-1 ${
                  secondaryBanners.length === 1 ? "xl:grid-rows-1" : "xl:grid-rows-2"
                }`}
              >
                {secondaryBanners.map((banner) => (
                  <PromoCard key={banner.id} banner={banner} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* <!-- Hero features --> */}
      <HeroFeature />
    </section>
  );
};

function PromoCard({ banner }: { banner: HomepageBanner }) {
  const href = banner.buttonUrl || "/shop";

  return (
    <Link
      href={href}
      className="w-full relative rounded-[10px] bg-white p-4 sm:p-7.5 duration-200 hover:shadow-2"
    >
      <div className="flex h-full min-h-[205px] items-center justify-between gap-6">
        <div className="flex min-h-[160px] flex-col justify-between">
          <div>
            <h2 className="max-w-[170px] font-semibold text-dark text-xl">
              {banner.title}
            </h2>
            {banner.subtitle && (
              <p className="mt-2 text-sm text-dark-4">{banner.subtitle}</p>
            )}
          </div>

          <div>
            {banner.eyebrow && (
              <p className="font-medium text-dark-4 text-custom-sm mb-1.5">
                {banner.eyebrow}
              </p>
            )}
            {typeof banner.price === "number" && (
              <span className="flex flex-wrap items-center gap-3">
                <span className="font-medium text-heading-5 text-red">
                  ${formatPrice(banner.price)}
                </span>
                {typeof banner.compareAtPrice === "number" &&
                  banner.compareAtPrice > banner.price && (
                    <span className="font-medium text-2xl text-dark-4 line-through">
                      ${formatPrice(banner.compareAtPrice)}
                    </span>
                  )}
              </span>
            )}
          </div>
        </div>

        {banner.imageUrl && (
          <div className="relative h-[161px] w-[123px] shrink-0">
            <Image
              src={banner.imageUrl}
              alt={banner.title}
              fill
              sizes="123px"
              className="object-contain"
            />
          </div>
        )}
      </div>
    </Link>
  );
}

export default Hero;
