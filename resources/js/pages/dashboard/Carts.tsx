import AppLayout from '@/layouts/app-layout';
import { BreadcrumbItem } from '@/types';
import { useEffect, useState } from 'react';

const BOOK_IMAGE_STORAGE = '/storage';

interface User {
    id: number;
    name: string;
    email: string;
}

interface CartItem {
    id: number;
    book: {
        id: number;
        title: string;
        price: number;
        cover_photo: string;
    };
    quantity: number;
}

interface Cart {
    items: CartItem[];
    message?: string;
}

export default function AdminCarts() {
    const [users, setUsers] = useState<User[]>([]);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [cart, setCart] = useState<Cart | null>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const response = await fetch('/api/admin/carts/users');
            const data = await response.json();
            setUsers(data);
        } catch (error) {
            console.error('Failed to fetch users:', error);
        }
    };

    const handleSelectUser = async (user: User) => {
        setSelectedUser(user);
        setLoading(true);
        setCart(null);
        try {
            const response = await fetch(`/api/admin/carts/${user.id}`);
            const data = await response.json();
            setCart(data);
        } catch (error) {
            console.error(`Failed to fetch cart for user ${user.id}:`, error);
        } finally {
            setLoading(false);
        }
    };

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: "User's Cart",
            href: '/dashboard/carts',
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <div className="flex h-full">
                {/* User List */}
                <div className="w-1/4 border-r overflow-y-auto ">
                    <h2 className="p-4 text-lg font-semibold border-b">User's Cart</h2>
                    <ul>
                        {users.map((user) => (
                            <li
                                key={user.id}
                                className={`p-4 cursor-pointer hover:bg-gray-900 ${selectedUser?.id === user.id ? 'bg-neutral-900' : ''}`}
                                onClick={() => handleSelectUser(user)}
                            >
                                <p className="font-semibold">{user.name}</p>
                                <p className="text-sm text-gray-600">{user.email}</p>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Cart Display */}
                <div className="w-3/4 p-6 overflow-y-auto">
                    {loading && <p className="text-center">Loading cart...</p>}
                    {!loading && selectedUser && cart && (
                        <div>
                            <h2 className="text-2xl font-bold mb-4">Cart for {selectedUser.name}</h2>
                            {cart.items && cart.items.length > 0 ? (
                                <div className="space-y-4">
                                    {cart.items.map((item) => (
                                        <div key={item.id} className="flex items-center gap-4 rounded-lg border p-4 shadow-sm">
                                            <img
                                                src={`${BOOK_IMAGE_STORAGE}/${item.book.cover_photo}`}
                                                alt={item.book.title}
                                                className="h-24 w-24 object-cover rounded-md"
                                            />
                                            <div>
                                                <h3 className="text-lg font-semibold">{item.book.title}</h3>
                                                <p className="text-gray-600">Price: Rp. {item.book.price}</p>
                                                <p className="text-gray-600">Quantity: {item.quantity}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-center text-gray-500">{cart.message || 'User cart is empty.'}</p>
                            )}
                        </div>
                    )}
                    {!loading && !selectedUser && (
                        <div className="flex items-center justify-center h-full">
                            <p className="text-xl text-gray-500">Select a user to see their cart.</p>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
