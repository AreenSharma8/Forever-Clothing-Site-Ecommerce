import React, { useState, useEffect, useCallback } from 'react';
import { assets } from '../assets/assets';

const Hero = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  const slides = [
    {
      title: "GOAT SALE IS LIVE",
      subtitle: "Biggest Deals on Top Brands",
      image: assets.hero_img,
      discount: "10% Instant Discount*",
      bgColor: "bg-purple-600"
    },
    {
      title: "NEW ARRIVALS",
      subtitle: "Premium Collection",
      image: assets.hero_img,
      discount: "15% Off on First Purchase",
      bgColor: "bg-secondary"
    },
    {
      title: "SPECIAL OFFER",
      subtitle: "Limited Time Deal",
      image: assets.hero_img,
      discount: "Free Shipping on Orders Above ₹299",
      bgColor: "bg-blue-600"
    }
  ];

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const prevSlide = () => {
    setIsAutoPlaying(false);
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  useEffect(() => {
    let intervalId;
    if (isAutoPlaying) {
      intervalId = setInterval(nextSlide, 2500);
    }
    return () => clearInterval(intervalId);
  }, [isAutoPlaying, nextSlide]);

  const handleManualNavigation = (index) => {
    setIsAutoPlaying(false);
    setCurrentSlide(index);
  };

  return (
    <div 
      className="relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen overflow-hidden"
      style={{ marginTop: 0, marginBottom: 0 }}
    >
      <div className={`flex flex-col md:flex-row ${slides[currentSlide].bgColor} transition-all duration-700`}>
        
        {/* Left Image */}
        <div className="w-full md:w-1/2 h-[50vh] md:h-[80vh]">
          <img
            src={slides[currentSlide].image}
            alt="Hero"
            className="w-full h-full object-cover"
          />
        </div>

        {/* Right Content */}
        <div className="w-full md:w-1/2 flex flex-col justify-center items-center md:items-start p-6 md:p-12 text-white text-center md:text-left">
          <h1 className="text-3xl md:text-5xl font-bold leading-tight">{slides[currentSlide].title}</h1>
          <p className="text-lg md:text-2xl mt-2">{slides[currentSlide].subtitle}</p>
          <div className="bg-white text-secondary px-4 py-2 rounded-lg mt-4 font-semibold">
            {slides[currentSlide].discount}
          </div>
        </div>

        {/* Arrows & Dots */}
        <button 
          onClick={prevSlide} 
          className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/30 hover:bg-white/50 rounded-full p-2"
        >
          ❮
        </button>
        <button 
          onClick={nextSlide} 
          className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/30 hover:bg-white/50 rounded-full p-2"
        >
          ❯
        </button>

        {/* Navigation Dots */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => handleManualNavigation(index)}
              className={`w-2 h-2 rounded-full ${index === currentSlide ? 'bg-white w-4' : 'bg-white/50'}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Hero;
