import React, { useContext, useEffect, useState } from 'react';
import { ShopContext } from '../context/ShopContext';
import Title from '../components/Title'; // Make sure to update the path as necessary
import ProductItem from './ProductItem';

const BestSeller = () => {

    const { products } = useContext(ShopContext);  // This is the way we can import the API using useContext
    const [bestSeller, setBestSeller] = useState([]); 
    
    useEffect(() => {
        const bestProduct = products.filter((item) => item.bestseller);
        setBestSeller(bestProduct.slice(0, 6)); // 6 = full rows at 2 and 3 columns; desktop (4 columns) hides the last 2
    }, [products]);

    return (
        <div className='my-10'>
            <div className='text-center py-8 text-3xl'>
                <Title text1={'Best'} text2={'Sellers'} />
                <p className='w-3/4 m-auto text-xs sm:text-sm md:text-base text-gray-600 text-center'>
                    Loved by Many, Chosen by You
                </p>
            </div>

            <div className='grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 gap-y-6 sm:gap-y-8'>
                {
                    bestSeller.map((item, index) =>(
                        <ProductItem key={index} id={item._id} image={item.image} name={item.name} price={item.price} rating={item.rating} reviewCount={item.reviewCount} bestseller={item.bestseller} description={item.description} mrp={item.mrp} colors={item.colors} className={index >= 4 ? 'lg:hidden' : ''} />
                    ))
                }
            </div>
        </div>
    );
}

export default BestSeller;
