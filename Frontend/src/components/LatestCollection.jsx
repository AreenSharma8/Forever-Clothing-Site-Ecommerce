import React, { useContext, useEffect, useState } from 'react';
import { ShopContext } from '../context/ShopContext';
import Title from './Title';
import ProductItem from './ProductItem';

const LatestCollection = () => {
    const { products } = useContext(ShopContext);
    const [latestProducts, setLatestProducts] = useState([]);

    // ✅ Fix: update latestProducts when products update
    useEffect(() => {
        if (products.length > 0) {
            setLatestProducts(products.slice(0, 24)); // 24 fills rows evenly at 2, 3 and 4 columns
        }
    }, [products]);

    return (
        <div className='my-10'>
            <div className='text-center py-8 text-3xl'>
                <Title text1={'Latest'} text2={' Collections'}></Title>
                <p className='w-3/4 m-auto text-xs sm:text-sm md:text-base text-gray-600'>
                    Fresh Drops. Hot Picks. Shop Now!
                </p>
            </div>

            {/* Rendering Products */}
            <div className='grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 gap-y-6 sm:gap-y-8'>
                {
                    latestProducts.map((item, index) => (
                        <ProductItem key={index} id={item._id} image={item.image} name={item.name} price={item.price} rating={item.rating} reviewCount={item.reviewCount} bestseller={item.bestseller} description={item.description} mrp={item.mrp} colors={item.colors} />
                    ))
                }
            </div>
        </div>
    );
};

export default LatestCollection;
