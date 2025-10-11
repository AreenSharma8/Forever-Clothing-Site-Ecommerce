import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { backendUrl, currency } from '../App.jsx';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Dashboard = () => {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [salesData, setSalesData] = useState([]);
  const [totalSales, setTotalSales] = useState(0);
  const [mostSold, setMostSold] = useState('');
  const [leastSold, setLeastSold] = useState('');

  const token = localStorage.getItem('token');

  const fetchAllOrders = async () => {
    if (!token) return;

    try {
      const response = await axios.post(backendUrl + '/api/order/list', {}, { headers: { token } });
      if (response.data.success) {
        setOrders(response.data.orders);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await axios.get(backendUrl + '/api/product/list');
      if (response.data.products) {
        setProducts(response.data.products);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const computeCategorySales = () => {
    const categorySales = {
      'Menswear': 0,
      'Womenswear': 0,
      'Kidswear': 0,
      'Winterwear': 0,
      'Other': 0
    };

    orders.forEach(order => {
      order.items.forEach(item => {
        const product = products.find(p => p.name === item.name);
        if (product) {
          let displayCategory;
          if (product.subCategory === 'Winterwear') {
            displayCategory = 'Winterwear';
          } else {
            switch (product.category) {
              case 'Men':
                displayCategory = 'Menswear';
                break;
              case 'Women':
                displayCategory = 'Womenswear';
                break;
              case 'Kids':
                displayCategory = 'Kidswear';
                break;
              default:
                displayCategory = 'Other';
            }
          }
          const itemSubtotal = (item.price || product.price) * item.quantity;
          categorySales[displayCategory] += itemSubtotal;
        }
      });
    });

    const salesArray = Object.entries(categorySales).map(([category, sales]) => ({
      category,
      sales
    }));

    setSalesData(salesArray);
  };

  const computeStats = () => {
    let total = 0;
    const productSales = {};

    orders.forEach(order => {
      total += order.amount;
      order.items.forEach(item => {
        if (!productSales[item.name]) productSales[item.name] = 0;
        productSales[item.name] += item.quantity;
      });
    });

    setTotalSales(total);

    if (Object.keys(productSales).length > 0) {
      const sorted = Object.entries(productSales).sort((a, b) => b[1] - a[1]);
      setMostSold(sorted[0][0]);
      setLeastSold(sorted[sorted.length - 1][0]);
    }
  };

  useEffect(() => {
    fetchAllOrders();
    fetchProducts();
  }, [token]);

  useEffect(() => {
    if (orders.length > 0 && products.length > 0) {
      computeCategorySales();
      computeStats();
    }
  }, [orders, products]);

  return (
    <div className='bg-primary min-h-screen p-6'>
      <h1 className='text-3xl font-bold text-textColor mb-6'>Welcome, Admin</h1>
      <div className='grid grid-cols-1 md:grid-cols-3 gap-6 mb-6'>
        <div className='bg-primary p-4 rounded shadow border border-secondary'>
          <h3 className='text-lg font-semibold text-textColor'>Total Sales</h3>
          <p className='text-2xl font-bold text-secondary'>{currency}{totalSales}</p>
        </div>
        <div className='bg-primary p-4 rounded shadow border border-secondary'>
          <h3 className='text-lg font-semibold text-textColor'>Most Purchased Product</h3>
          <p className='text-xl font-bold text-secondary'>{mostSold || 'N/A'}</p>
        </div>
        <div className='bg-primary p-4 rounded shadow border border-secondary'>
          <h3 className='text-lg font-semibold text-textColor'>Least Sold Product</h3>
          <p className='text-xl font-bold text-secondary'>{leastSold || 'N/A'}</p>
        </div>
      </div>
      <div className='mb-6'>
        <h2 className='text-xl font-semibold text-textColor mb-4'>Sales Graph</h2>
        <div className='bg-primary p-4 rounded shadow border border-secondary'>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={salesData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ccc" />
              <XAxis dataKey="category" stroke="#000" />
              <YAxis label={{ value: 'Sales', angle: -90, position: 'insideLeft' }} stroke="#000" />
              <Tooltip formatter={(value) => [`${currency}${value}`, 'Sales']} />
              <Line type="monotone" dataKey="sales" stroke="#B22222" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
