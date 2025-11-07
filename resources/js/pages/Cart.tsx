import { Navbar } from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { usePage } from '@inertiajs/react';

const BOOK_IMAGE_STORAGE = '/storage';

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

interface Transaction {
    id: number;
    transaction_code: string;
    total_amount: number;
    status: string;
    created_at: string;
    cart: {
        items: CartItem[];
    };
}

export default function Cart() {
    const [cartItems, setCartItems] = useState<CartItem[]>([]);
    const [previousPurchases, setPreviousPurchases] = useState<Transaction[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    const { auth } = usePage().props as any;

    useEffect(() => {
        if (auth.user) {
            fetchCartItems();
            fetchPreviousPurchases();
        }
    }, [auth.user]);

    const fetchCartItems = async () => {
        try {
            const response = await fetch('/api/cart');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            setCartItems(data.items);
        } catch (err: any) {
            console.error('Failed to fetch cart items:', err);
            setError('Failed to fetch cart items.');
        }
    };

    const handleUpdateQuantity = async (cartItemId: number, quantity: number) => {
        if (quantity < 1) return; // Prevent quantity from being less than 1

        try {
            const response = await fetch(`/api/cart/items/${cartItemId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || '',
                },
                body: JSON.stringify({ quantity }),
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            fetchCartItems(); // Refresh cart items
        } catch (err: any) {
            console.error('Failed to update quantity:', err);
            alert('Failed to update quantity.');
        }
    };

    const handleDeleteItem = async (cartItemId: number) => {
        if (!confirm('Are you sure you want to remove this item from your cart?')) {
            return;
        }

        try {
            const response = await fetch(`/api/cart/items/${cartItemId}`, {
                method: 'DELETE',
                headers: {
                    'X-CSRF-TOKEN': (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || '',
                },
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            fetchCartItems(); // Refresh cart items
        } catch (err: any) {
            console.error('Failed to delete item:', err);
            alert('Failed to delete item.');
        }
    };

    const fetchPreviousPurchases = async () => {
        try {
            const response = await fetch('/api/transactions');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            setPreviousPurchases(data);
        } catch (err: any) {
            console.error('Failed to fetch previous purchases:', err);
            setError('Failed to fetch previous purchases.');
        }
    };

    const handleCheckout = async () => {
        try {
            const response = await fetch('/api/checkout', {
                method: 'POST',
                headers: {
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': (document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement)?.content || '',
                },
                credentials: 'include',
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
            }

            setSuccess('Checkout successful! Your order is pending.');
            fetchCartItems(); // Clear the cart
            fetchPreviousPurchases(); // Update previous purchases
        } catch (err: any) {
            console.error('Failed to checkout:', err);
            setError(`Failed to checkout: ${err.message || 'Unknown error'}`);
        }
    };

    const calculateSubtotal = () => {
        return cartItems.reduce((total, item) => total + item.book.price * item.quantity, 0).toFixed(2);
    };

    if (error) {
        return <div className="mt-4 text-center text-red-500">{error}</div>;
    }

    return (
        <>
            <Navbar />
            <div className="container mx-auto px-4 py-8">
                <h1 className="mb-8 text-center text-3xl font-bold">Your Shopping Cart</h1>
                {cartItems.length === 0 ? (
                    <p className="text-center">Your cart is empty.</p>
                ) : (
                    <div>
                        <div className="grid gap-4">
                            {cartItems.map((item) => (
                                <div key={item.id} className="flex items-center justify-between rounded-lg border p-4">
                                    <div className="flex items-center gap-4">
                                        <img
                                            src={`${BOOK_IMAGE_STORAGE}/${item.book.cover_photo}`}
                                            alt={item.book.title}
                                            className="h-20 w-12 object-cover"
                                        />
                                        <div>
                                            <h2 className="font-semibold">{item.book.title}</h2>
                                            <p className="text-gray-500">Rp. {item.book.price}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <input
                                            type="number"
                                            value={item.quantity}
                                            onChange={(e) => handleUpdateQuantity(item.id, parseInt(e.target.value))}
                                            className="w-20 rounded-md border-gray-300 text-center"
                                            min="1"
                                        />
                                        <Button variant="destructive" onClick={() => handleDeleteItem(item.id)}>
                                            <Trash2 />
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="mt-8 text-right">
                            <h2 className="text-2xl font-bold">Subtotal: Rp. {calculateSubtotal()}</h2>
                            <Button className="mt-4" onClick={handleCheckout}>Proceed to Checkout</Button>
                        </div>
                    </div>
                )}

                {success && <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative mt-4" role="alert">{success}</div>}
                {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mt-4" role="alert">{error}</div>}


                <h2 className="text-2xl font-bold mt-12 mb-4">Previous Purchases</h2>
                {previousPurchases.length === 0 ? (
                    <p className="text-center">No previous purchases.</p>
                ) : (
                    <div className="grid gap-4">
                        {previousPurchases.map((transaction) => (
                            <div key={transaction.id} className="border p-4 rounded-lg shadow-sm">
                                <p className="font-semibold">Transaction Code: {transaction.transaction_code}</p>
                                <p>Total Amount: Rp. {transaction.total_amount}</p>
                                <p>Status: {transaction.status}</p>
                                <p className="text-sm text-gray-500">Date: {new Date(transaction.created_at).toLocaleDateString()}</p>
                                <div className="mt-2">
                                    <h4 className="font-medium">Items:</h4>
                                    {transaction.cart.items.map((item) => (
                                        <div key={item.id} className="flex items-center gap-2 text-sm ml-4">
                                            <img src={`${BOOK_IMAGE_STORAGE}/${item.book.cover_photo}`} alt={item.book.title} className="h-10 w-10 object-cover rounded" />
                                            <span>{item.book.title} x {item.quantity}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}
