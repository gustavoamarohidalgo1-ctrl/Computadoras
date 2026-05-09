export interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  description: string;
}

export const products: Product[] = [
  {
    id: '1',
    name: 'MacBook Pro 16"',
    price: 2499,
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&q=80&w=600&h=400',
    description: 'Chip M3 Max, 32GB RAM, 1TB SSD. Potencia extrema para profesionales.'
  },
  {
    id: '2',
    name: 'Dell XPS 15',
    price: 1899,
    image: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&q=80&w=600&h=400',
    description: 'Intel Core i9, 16GB RAM, RTX 4070. Diseño elegante y rendimiento superior.'
  },
  {
    id: '3',
    name: 'Lenovo ThinkPad X1 Carbon',
    price: 1599,
    image: 'https://images.unsplash.com/photo-1629131726692-1accd0c53ce0?auto=format&fit=crop&q=80&w=600&h=400',
    description: 'Ultraligera, batería de larga duración. Perfecta para el trabajo corporativo.'
  },
  {
    id: '4',
    name: 'ASUS ROG Zephyrus G14',
    price: 1699,
    image: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&q=80&w=600&h=400',
    description: 'Laptop gaming compacta. Ryzen 9, 16GB RAM, RTX 4060.'
  },
  {
    id: '5',
    name: 'HP Spectre x360',
    price: 1499,
    image: 'https://images.unsplash.com/photo-1544731612-de7f96afe55f?auto=format&fit=crop&q=80&w=600&h=400',
    description: 'Diseño 2 en 1, pantalla OLED táctil y acabados premium.'
  }
];
