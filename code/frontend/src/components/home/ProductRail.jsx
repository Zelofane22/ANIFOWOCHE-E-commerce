import { Swiper, SwiperSlide } from "swiper/react";
import { A11y, FreeMode, Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/free-mode";
import "swiper/css/navigation";
import ProductCard from "../ProductCard.jsx";

// Rangée de produits défilante (glisser sur mobile, flèches sur desktop).
export default function ProductRail({ products }) {
  return (
    <div className="rail-swiper">
      <Swiper
        modules={[FreeMode, Navigation, A11y]}
        freeMode
        navigation
        spaceBetween={12}
        slidesPerView={2.2}
        breakpoints={{
          640: { slidesPerView: 3.2, spaceBetween: 16 },
          1024: { slidesPerView: 5, spaceBetween: 16 },
        }}
        a11y={{ prevSlideMessage: "Produits précédents", nextSlideMessage: "Produits suivants" }}
      >
        {products.map((product) => (
          <SwiperSlide key={product.id} className="!h-auto">
            <ProductCard product={product} />
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}
